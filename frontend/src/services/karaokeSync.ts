import type { MusicSubtitleLine } from '../types'

export type KaraokePhase = 'intro' | 'line' | 'interlude' | 'outro'

export interface KaraokePosition {
  phase: KaraokePhase
  activeSubIndex: number
  activeSubId: number
  activeWordIdx: number
  lineProgress: number
  countdownSeconds: number
  gapDurationSeconds: number
  showInterludeBanner: boolean
}

export interface ClockSampleInput {
  ytTime: number
  playerState: number
  playbackRate: number
  nowMs: number
}

const SYNC_OFFSETS_STORAGE_KEY = 'linguatype_song_sync_offsets_v1'
const INTERLUDE_BANNER_THRESHOLD_SEC = 2.2
const MICRO_GAP_HOLD_SEC = 0.55
const MAX_INTERPOLATION_SEC = 0.28
const SEEK_CONVERGENCE_TOLERANCE_SEC = 1.25
const SEEK_MAX_WAIT_MS = 750

/**
 * Resolves the exact karaoke display state (phase, active subtitle line,
 * active word index, progress bar fraction, and intro/interlude countdown)
 * for a given effective playback timestamp in O(log N) time.
 */
export function resolveKaraokePosition(
  subtitles: MusicSubtitleLine[],
  effTime: number
): KaraokePosition {
  if (subtitles.length === 0) {
    return {
      phase: 'intro',
      activeSubIndex: 0,
      activeSubId: 1,
      activeWordIdx: -1,
      lineProgress: 0,
      countdownSeconds: 0,
      gapDurationSeconds: 0,
      showInterludeBanner: false
    }
  }

  const t = Math.max(0, Number.isFinite(effTime) ? effTime : 0)
  const first = subtitles[0]

  // 1. Before first vocal line -> Instrumental Intro
  if (t < first.startSeconds) {
    return {
      phase: 'intro',
      activeSubIndex: 0,
      activeSubId: first.id,
      activeWordIdx: -1,
      lineProgress: 0,
      countdownSeconds: Math.max(0, first.startSeconds - t),
      gapDurationSeconds: first.startSeconds,
      showInterludeBanner: false
    }
  }

  // 2. Binary search for the latest subtitle with startSeconds <= t
  let lo = 0
  let hi = subtitles.length - 1
  let idx = 0
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (subtitles[mid].startSeconds <= t) {
      idx = mid
      lo = mid + 1
    } else {
      hi = mid - 1
    }
  }

  const sub = subtitles[idx]
  const nextSub = subtitles[idx + 1]

  // 3. Inside an active vocal line
  if (t <= sub.endSeconds) {
    const activeWordIdx = resolveWordIndex(sub, t)
    const dur = Math.max(0.08, sub.endSeconds - sub.startSeconds)
    const lineProgress = Math.max(0, Math.min(1, (t - sub.startSeconds) / dur))

    return {
      phase: 'line',
      activeSubIndex: idx,
      activeSubId: sub.id,
      activeWordIdx,
      lineProgress,
      countdownSeconds: 0,
      gapDurationSeconds: 0,
      showInterludeBanner: false
    }
  }

  // 4. Between sub[idx].endSeconds and sub[idx + 1].startSeconds
  if (nextSub) {
    const gap = Math.max(0, nextSub.startSeconds - sub.endSeconds)
    const remaining = Math.max(0, nextSub.startSeconds - t)

    // Tiny natural breath between consecutive lines -> hold previous line cleanly with zero flicker
    if (gap < MICRO_GAP_HOLD_SEC) {
      const tokenCount = sub.words?.length ?? sub.textEn.split(' ').filter(Boolean).length
      return {
        phase: 'line',
        activeSubIndex: idx,
        activeSubId: sub.id,
        activeWordIdx: Math.max(0, tokenCount - 1),
        lineProgress: 1,
        countdownSeconds: 0,
        gapDurationSeconds: 0,
        showInterludeBanner: false
      }
    }

    // Noticeable musical pause or instrumental break -> cue upcoming line cleanly
    return {
      phase: 'interlude',
      activeSubIndex: idx + 1,
      activeSubId: nextSub.id,
      activeWordIdx: -1,
      lineProgress: 0,
      countdownSeconds: remaining,
      gapDurationSeconds: gap,
      showInterludeBanner: gap >= INTERLUDE_BANNER_THRESHOLD_SEC
    }
  }

  // 5. After the final vocal line -> Outro
  return {
    phase: 'outro',
    activeSubIndex: subtitles.length - 1,
    activeSubId: sub.id,
    activeWordIdx: -1,
    lineProgress: 1,
    countdownSeconds: 0,
    gapDurationSeconds: 0,
    showInterludeBanner: false
  }
}

/**
 * Resolves the active word index within a subtitle line using audio-aligned
 * word timestamps when available, falling back to proportional pacing.
 */
export function resolveWordIndex(sub: MusicSubtitleLine, effTime: number): number {
  if (sub.words && sub.words.length > 0) {
    const words = sub.words
    if (effTime <= words[0].start) return 0

    // Binary search for last word with start <= effTime
    let lo = 0
    let hi = words.length - 1
    let found = 0
    while (lo <= hi) {
      const mid = (lo + hi) >> 1
      if (words[mid].start <= effTime) {
        found = mid
        lo = mid + 1
      } else {
        hi = mid - 1
      }
    }
    return found
  }

  const tokens = sub.textEn.split(' ').filter(Boolean)
  if (tokens.length === 0) return -1
  const dur = Math.max(0.08, sub.endSeconds - sub.startSeconds)
  const progress = Math.max(0, Math.min(1, (effTime - sub.startSeconds) / dur))
  return Math.min(tokens.length - 1, Math.floor(progress * tokens.length))
}

/**
 * Drift-resistant playback clock that smooths YouTube's ~250ms getCurrentTime()
 * ticks to 60 FPS while respecting buffering, pause, playbackRate, song switches,
 * and immediate seek convergence.
 */
export class KaraokeClock {
  private lastYtTime = -1
  private anchorYtTime = 0
  private anchorPerfMs = 0
  private lastLiveTime = 0
  private pendingSeekTarget: number | null = null
  private pendingSeekDeadlineMs = 0
  private ignorePostMessageUntilMs = 0

  reset(nowMs = 0): void {
    this.lastYtTime = -1
    this.anchorYtTime = 0
    this.anchorPerfMs = nowMs
    this.lastLiveTime = 0
    this.pendingSeekTarget = null
    this.pendingSeekDeadlineMs = 0
    this.ignorePostMessageUntilMs = nowMs + 500
  }

  shouldAcceptPostMessage(nowMs: number): boolean {
    return nowMs >= this.ignorePostMessageUntilMs
  }

  beginSeek(targetTime: number, nowMs: number): number {
    const clamped = Math.max(0, targetTime)
    this.pendingSeekTarget = clamped
    this.pendingSeekDeadlineMs = nowMs + SEEK_MAX_WAIT_MS
    this.lastYtTime = clamped
    this.anchorYtTime = clamped
    this.anchorPerfMs = nowMs
    this.lastLiveTime = clamped
    return clamped
  }

  getLastLiveTime(): number {
    return this.lastLiveTime
  }

  sample({ ytTime, playerState, playbackRate, nowMs }: ClockSampleInput): number {
    const safeRate =
      Number.isFinite(playbackRate) && playbackRate > 0 && playbackRate <= 4
        ? playbackRate
        : 1

    // Wait smoothly for YouTube to finish seeking without jumping back to stale pre-seek time
    if (this.pendingSeekTarget !== null) {
      if (nowMs < this.pendingSeekDeadlineMs) {
        if (ytTime >= 0 && Math.abs(ytTime - this.pendingSeekTarget) <= SEEK_CONVERGENCE_TOLERANCE_SEC) {
          this.pendingSeekTarget = null
        } else {
          return this.pendingSeekTarget
        }
      } else {
        this.pendingSeekTarget = null
      }
    }

    if (ytTime >= 0 && Number.isFinite(ytTime)) {
      const isActivelyPlaying = playerState === 1

      if (!isActivelyPlaying) {
        // Never extrapolate forward while buffering (3), paused (2), cued (5), or ended (0)
        this.lastYtTime = ytTime
        this.anchorYtTime = ytTime
        this.anchorPerfMs = nowMs
        this.lastLiveTime = ytTime
        return ytTime
      }

      if (Math.abs(ytTime - this.lastYtTime) > 0.004) {
        this.lastYtTime = ytTime
        this.anchorYtTime = ytTime
        this.anchorPerfMs = nowMs
        this.lastLiveTime = ytTime
        return ytTime
      }

      const elapsedSec = Math.max(0, (nowMs - this.anchorPerfMs) / 1000)
      const interpolated = this.anchorYtTime + Math.min(MAX_INTERPOLATION_SEC, elapsedSec * safeRate)
      this.lastLiveTime = interpolated
      return interpolated
    }

    return this.lastLiveTime
  }
}

export function isTrustedYouTubeOrigin(origin: string): boolean {
  if (!origin) return false
  return (
    origin === 'https://www.youtube.com' ||
    origin === 'https://www.youtube-nocookie.com' ||
    origin === 'https://youtube.com'
  )
}

export function getSavedSongOffset(songId: string): number {
  if (typeof window === 'undefined') return 0
  try {
    const raw = window.localStorage.getItem(SYNC_OFFSETS_STORAGE_KEY)
    if (!raw) return 0
    const map = JSON.parse(raw) as Record<string, number>
    const val = map?.[songId]
    return typeof val === 'number' && Number.isFinite(val) ? Math.round(val * 10) / 10 : 0
  } catch {
    return 0
  }
}

export function saveSongOffset(songId: string, offset: number): void {
  if (typeof window === 'undefined') return
  try {
    const raw = window.localStorage.getItem(SYNC_OFFSETS_STORAGE_KEY)
    const map: Record<string, number> = raw ? JSON.parse(raw) : {}
    const rounded = Math.round(offset * 10) / 10
    if (rounded === 0) {
      delete map[songId]
    } else {
      map[songId] = rounded
    }
    window.localStorage.setItem(SYNC_OFFSETS_STORAGE_KEY, JSON.stringify(map))
  } catch {
    // ignore storage quota errors
  }
}
