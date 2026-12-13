import fs from 'node:fs'
import path from 'node:path'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import musicLessonsRaw from '../data/music-lessons.json'
import type { MusicLesson } from '../types'
import { MusicClipsView } from '../components/music/MusicClipsView'
import { soundService } from '../services/sound'

const MUSIC_LESSONS = musicLessonsRaw as MusicLesson[]

const MIN_EXPECTED_LAST_END: Record<string, number> = {
  'queen-champions': 165,
  'coldplay-scientist': 180,
  'beatles-yesterday': 110,
  'steve-lacy-the-feeling': 250,
  'wham-last-christmas': 255,
  'harry-styles-coming-up-roses': 230,
  'frank-ocean-ivy': 220,
  'sting-shape-of-my-heart': 250,
  'eagles-hotel-california': 255,
  'hozier-take-me-to-church': 220,
  'kendrick-count-me-out': 270,
  'kendrick-prayer': 260,
  'kendrick-samidot': 710,
  'j-cole-4-your-eyez-only': 485
}

describe('Full-Song Audio-Aligned Music Dataset Integrity', () => {
  it('contains all 14 tracks with complete full-song lyrics (no truncated fragments)', () => {
    expect(MUSIC_LESSONS.length).toBe(14)

    let totalLines = 0
    for (const song of MUSIC_LESSONS) {
      expect(song.subtitles.length).toBeGreaterThanOrEqual(24)
      const lastSub = song.subtitles[song.subtitles.length - 1]
      const minEnd = MIN_EXPECTED_LAST_END[song.id]
      expect(minEnd).toBeDefined()
      expect(lastSub.endSeconds).toBeGreaterThanOrEqual(minEnd)
      totalLines += song.subtitles.length
    }

    expect(totalLines).toBeGreaterThanOrEqual(950)
  })

  it('enforces strict monotonic line/word timing, clean touch-typing English, and Russian translation on every line', () => {
    for (const song of MUSIC_LESSONS) {
      let prevEnd = -1
      song.subtitles.forEach((sub, idx) => {
        expect(sub.id).toBe(idx + 1)
        expect(sub.textEn).toMatch(/^[a-z0-9 ]+$/)
        expect(sub.textRu.trim().length).toBeGreaterThan(0)
        expect(sub.textRu).toMatch(/[а-яА-ЯёЁ]/)

        expect(sub.startSeconds).toBeGreaterThanOrEqual(0)
        expect(sub.endSeconds).toBeGreaterThan(sub.startSeconds)
        expect(sub.startSeconds).toBeGreaterThanOrEqual(prevEnd)
        prevEnd = sub.endSeconds

        const tokens = sub.textEn.split(' ')
        expect(sub.words).toBeDefined()
        expect(sub.words!.length).toBe(tokens.length)
        expect(sub.words![0].start).toBeCloseTo(sub.startSeconds, 2)
        expect(sub.words![sub.words!.length - 1].end).toBeCloseTo(sub.endSeconds, 2)

        let prevWordEnd = sub.startSeconds
        sub.words!.forEach((w, wIdx) => {
          expect(w.word).toBe(tokens[wIdx])
          expect(w.end).toBeGreaterThan(w.start)
          expect(w.start).toBeGreaterThanOrEqual(prevWordEnd - 0.001)
          prevWordEnd = w.end
        })
      })
    }
  })

  it('keeps frontend and backend canonical music-lessons.json byte-for-byte identical when monorepo is present', () => {
    const backendJsonPath = path.resolve(process.cwd(), '../backend/Data/music-lessons.json')
    const frontendJsonPath = path.resolve(process.cwd(), 'src/data/music-lessons.json')
    if (!fs.existsSync(backendJsonPath)) {
      // Isolated frontend-only Docker test container has no sibling ../backend folder
      return
    }
    const backendContent = fs.readFileSync(backendJsonPath, 'utf-8')
    const frontendContent = fs.readFileSync(frontendJsonPath, 'utf-8')
    expect(frontendContent).toBe(backendContent)
  })
})

describe('MusicClipsView Custom Karaoke Engine Integration', () => {
  const originalYT = window.YT

  beforeEach(() => {
    window.localStorage.clear()
  })

  afterEach(() => {
    window.YT = originalYT
    vi.restoreAllMocks()
  })

  it('seeks YouTube without firing robotic TTS over the music and handles rapid song switching before YT onReady', async () => {
    const speakSpy = vi.spyOn(soundService, 'speakText')
    const seekToMock = vi.fn()
    const playVideoMock = vi.fn()
    const pauseVideoMock = vi.fn()
    const cueVideoByIdMock = vi.fn()

    let capturedOnReady: (() => void) | undefined
    let capturedOnStateChange: ((e: { data: number }) => void) | undefined
    let mockCurrentTime = 0
    let mockPlayerState = 5

    class MockYTPlayer {
      constructor(
        _el: HTMLElement | string,
        opts: {
          events?: {
            onReady?: () => void
            onStateChange?: (e: { data: number }) => void
          }
        }
      ) {
        capturedOnReady = opts.events?.onReady
        capturedOnStateChange = opts.events?.onStateChange
      }
      playVideo = playVideoMock
      pauseVideo = pauseVideoMock
      seekTo = seekToMock
      cueVideoById = cueVideoByIdMock
      getCurrentTime = () => mockCurrentTime
      getPlayerState = () => mockPlayerState
      getPlaybackRate = () => 1
      destroy = vi.fn()
    }

    window.YT = { Player: MockYTPlayer as unknown as NonNullable<Window['YT']>['Player'] }

    render(<MusicClipsView onStartTyping={vi.fn()} />)

    // Wait for default song (Queen - 25 full lines) to load
    const counter = await screen.findByTestId('subtitles-line-counter')
    expect(counter).toHaveTextContent(/25 • Полный текст/i)

    // Switch to Sting BEFORE YT.Player onReady fires -> onReady must cue Sting's video ID (NlwIDxCjL-8)
    fireEvent.click(screen.getByTestId('song-tab-sting-shape-of-my-heart'))
    await waitFor(() => {
      expect(screen.getByTestId('subtitles-line-counter')).toHaveTextContent(/35 • Полный текст/i)
    })

    act(() => {
      capturedOnReady?.()
    })
    expect(cueVideoByIdMock).toHaveBeenCalledWith('NlwIDxCjL-8')

    // Simulate intro playback (t = 5.0s < 33.72s vocal start) -> intro banner appears
    mockCurrentTime = 5.0
    mockPlayerState = 1
    act(() => {
      capturedOnStateChange?.({ data: 1 })
    })
    expect(await screen.findByTestId('karaoke-intro-banner')).toBeInTheDocument()

    // Click word "meditation" in line 1 -> must seek YouTube directly without firing TTS over the song
    const wordEl = await screen.findByTestId('lyric-word-1-meditation')
    fireEvent.click(wordEl)
    expect(seekToMock).toHaveBeenCalled()
    expect(playVideoMock).toHaveBeenCalled()
    expect(speakSpy).not.toHaveBeenCalled()
    expect(screen.queryByTestId('karaoke-intro-banner')).not.toBeInTheDocument()
  })
})
