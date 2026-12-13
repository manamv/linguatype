import { describe, it, expect, beforeEach } from 'vitest'
import {
  resolveKaraokePosition,
  resolveWordIndex,
  KaraokeClock,
  isTrustedYouTubeOrigin,
  getSavedSongOffset,
  saveSongOffset
} from '../services/karaokeSync'
import type { MusicSubtitleLine } from '../types'

const SAMPLE_SUBS: MusicSubtitleLine[] = [
  {
    id: 1,
    startSeconds: 5.0,
    endSeconds: 8.0,
    textEn: 'i have paid my dues',
    textRu: 'я платил по счетам',
    words: [
      { word: 'i', start: 5.0, end: 5.4 },
      { word: 'have', start: 5.4, end: 5.8 },
      { word: 'paid', start: 5.8, end: 6.6 },
      { word: 'my', start: 6.6, end: 7.1 },
      { word: 'dues', start: 7.1, end: 8.0 }
    ]
  },
  {
    id: 2,
    startSeconds: 8.3,
    endSeconds: 10.5,
    textEn: 'time after time',
    textRu: 'снова и снова',
    words: [
      { word: 'time', start: 8.3, end: 9.0 },
      { word: 'after', start: 9.0, end: 9.7 },
      { word: 'time', start: 9.7, end: 10.5 }
    ]
  },
  {
    id: 3,
    startSeconds: 16.0,
    endSeconds: 20.0,
    textEn: 'we are the champions',
    textRu: 'мы чемпионы',
    words: [
      { word: 'we', start: 16.0, end: 16.7 },
      { word: 'are', start: 16.7, end: 17.4 },
      { word: 'the', start: 17.4, end: 18.0 },
      { word: 'champions', start: 18.0, end: 20.0 }
    ]
  }
]

describe('Karaoke Sync Engine (karaokeSync.ts)', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('resolves intro phase with countdown before first vocal line', () => {
    const pos = resolveKaraokePosition(SAMPLE_SUBS, 2.2)
    expect(pos.phase).toBe('intro')
    expect(pos.activeSubId).toBe(1)
    expect(pos.activeWordIdx).toBe(-1)
    expect(pos.countdownSeconds).toBeCloseTo(2.8, 2)
    expect(pos.lineProgress).toBe(0)
  })

  it('resolves exact word-level highlight inside an active subtitle line', () => {
    const posStart = resolveKaraokePosition(SAMPLE_SUBS, 5.0)
    expect(posStart.phase).toBe('line')
    expect(posStart.activeSubId).toBe(1)
    expect(posStart.activeWordIdx).toBe(0)

    const posMid = resolveKaraokePosition(SAMPLE_SUBS, 6.1)
    expect(posMid.activeWordIdx).toBe(2) // 'paid'
    expect(posMid.lineProgress).toBeCloseTo((6.1 - 5.0) / 3.0, 2)

    const posEnd = resolveKaraokePosition(SAMPLE_SUBS, 7.95)
    expect(posEnd.activeWordIdx).toBe(4) // 'dues'
  })

  it('holds previous line smoothly across tiny micro-gaps (< 0.55s) with zero flicker', () => {
    // Gap between line 1 (ends 8.0) and line 2 (starts 8.3) is 0.3s
    const pos = resolveKaraokePosition(SAMPLE_SUBS, 8.15)
    expect(pos.phase).toBe('line')
    expect(pos.activeSubId).toBe(1)
    expect(pos.activeWordIdx).toBe(4)
    expect(pos.lineProgress).toBe(1)
    expect(pos.showInterludeBanner).toBe(false)
  })

  it('detects instrumental interludes (>= 2.2s gap) and previews upcoming line with countdown', () => {
    // Gap between line 2 (ends 10.5) and line 3 (starts 16.0) is 5.5s
    const pos = resolveKaraokePosition(SAMPLE_SUBS, 12.5)
    expect(pos.phase).toBe('interlude')
    expect(pos.activeSubId).toBe(3)
    expect(pos.activeWordIdx).toBe(-1)
    expect(pos.showInterludeBanner).toBe(true)
    expect(pos.countdownSeconds).toBeCloseTo(3.5, 2)
  })

  it('resolves outro phase after the final line finishes', () => {
    const pos = resolveKaraokePosition(SAMPLE_SUBS, 24.0)
    expect(pos.phase).toBe('outro')
    expect(pos.activeSubId).toBe(3)
    expect(pos.activeWordIdx).toBe(-1)
    expect(pos.lineProgress).toBe(1)
  })

  it('falls back to proportional word index when words array is omitted', () => {
    const lineNoWords: MusicSubtitleLine = {
      id: 9,
      startSeconds: 10,
      endSeconds: 14,
      textEn: 'one two three four',
      textRu: 'один два три четыре'
    }
    expect(resolveWordIndex(lineNoWords, 10.1)).toBe(0)
    expect(resolveWordIndex(lineNoWords, 12.1)).toBe(2)
    expect(resolveWordIndex(lineNoWords, 13.9)).toBe(3)
  })

  it('KaraokeClock: interpolates smoothly at playbackRate while playing, freezes during buffering/pause, and converges cleanly after seek', () => {
    const clock = new KaraokeClock()
    clock.reset(1000)

    // Playing at 1.0x: initial anchor 10.00s at t=1000ms
    expect(clock.sample({ ytTime: 10.0, playerState: 1, playbackRate: 1.0, nowMs: 1000 })).toBeCloseTo(10.0, 3)
    // 100ms later, YouTube still reports 10.00s -> smooth interpolation to 10.10s
    expect(clock.sample({ ytTime: 10.0, playerState: 1, playbackRate: 1.0, nowMs: 1100 })).toBeCloseTo(10.1, 3)

    // Playback at 0.5x speed: anchor 10.50s at t=1200ms -> 200ms later should advance by 0.10s (not 0.20s!)
    expect(clock.sample({ ytTime: 10.5, playerState: 1, playbackRate: 0.5, nowMs: 1200 })).toBeCloseTo(10.5, 3)
    expect(clock.sample({ ytTime: 10.5, playerState: 1, playbackRate: 0.5, nowMs: 1400 })).toBeCloseTo(10.6, 3)

    // Buffering (playerState === 3): MUST NOT advance past real ytTime
    expect(clock.sample({ ytTime: 10.6, playerState: 3, playbackRate: 1.0, nowMs: 1600 })).toBeCloseTo(10.6, 3)
    expect(clock.sample({ ytTime: 10.6, playerState: 3, playbackRate: 1.0, nowMs: 2500 })).toBeCloseTo(10.6, 3)

    // Seek to 45.0s: stale YT reading (10.6s) is ignored until YT converges near 45.0s
    clock.beginSeek(45.0, 3000)
    expect(clock.sample({ ytTime: 10.6, playerState: 1, playbackRate: 1.0, nowMs: 3100 })).toBeCloseTo(45.0, 3)
    // Once YT converges to 45.12s, clock locks immediately onto 45.12s
    expect(clock.sample({ ytTime: 45.12, playerState: 1, playbackRate: 1.0, nowMs: 3200 })).toBeCloseTo(45.12, 3)
  })

  it('validates YouTube postMessage origins and persists per-song offsets', () => {
    expect(isTrustedYouTubeOrigin('https://www.youtube.com')).toBe(true)
    expect(isTrustedYouTubeOrigin('https://www.youtube-nocookie.com')).toBe(true)
    expect(isTrustedYouTubeOrigin('https://evil.example.com')).toBe(false)

    expect(getSavedSongOffset('queen-champions')).toBe(0)
    saveSongOffset('queen-champions', 0.4)
    expect(getSavedSongOffset('queen-champions')).toBe(0.4)
    saveSongOffset('queen-champions', 0)
    expect(getSavedSongOffset('queen-champions')).toBe(0)
  })
})
