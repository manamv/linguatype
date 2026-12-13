import type { WordMasteryStatus } from '../types'

const STORAGE_KEY = 'linguatype_study_progress_v1'

export interface StudyProgressState {
  wordStatus: Record<string, WordMasteryStatus>
  favoriteCheatSheets: string[]
  drawerPinned: boolean
}

const DEFAULT_STATE: StudyProgressState = {
  wordStatus: {},
  favoriteCheatSheets: [],
  drawerPinned: false
}

type Listener = () => void

class StudyProgressService {
  private listeners = new Set<Listener>()
  private cache: StudyProgressState | null = null

  private load(): StudyProgressState {
    if (this.cache) return this.cache
    if (typeof window === 'undefined') {
      this.cache = { ...DEFAULT_STATE, wordStatus: {}, favoriteCheatSheets: [] }
      return this.cache
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (!raw) {
        this.cache = { ...DEFAULT_STATE, wordStatus: {}, favoriteCheatSheets: [] }
        return this.cache
      }
      const parsed = JSON.parse(raw) as Partial<StudyProgressState>
      this.cache = {
        wordStatus: parsed.wordStatus && typeof parsed.wordStatus === 'object' ? { ...parsed.wordStatus } : {},
        favoriteCheatSheets: Array.isArray(parsed.favoriteCheatSheets) ? [...parsed.favoriteCheatSheets] : [],
        drawerPinned: Boolean(parsed.drawerPinned)
      }
      return this.cache
    } catch {
      this.cache = { ...DEFAULT_STATE, wordStatus: {}, favoriteCheatSheets: [] }
      return this.cache
    }
  }

  private save(next: StudyProgressState) {
    this.cache = next
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      }
    } catch {
      // Ignore storage quota errors
    }
    this.listeners.forEach(fn => fn())
  }

  resetCache() {
    this.cache = null
    this.listeners.forEach(fn => fn())
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getState(): StudyProgressState {
    return this.load()
  }

  getWordStatus(itemId: string): WordMasteryStatus | undefined {
    return this.load().wordStatus[itemId]
  }

  setWordStatus(itemId: string, status: WordMasteryStatus) {
    const current = this.load()
    const next: StudyProgressState = {
      ...current,
      wordStatus: {
        ...current.wordStatus,
        [itemId]: status
      }
    }
    this.save(next)
  }

  getMasteredCount(itemIds: string[]): number {
    const statuses = this.load().wordStatus
    return itemIds.filter(id => statuses[id] === 'known').length
  }

  getLearningIds(): string[] {
    const statuses = this.load().wordStatus
    return Object.entries(statuses)
      .filter(([, st]) => st === 'learning')
      .map(([id]) => id)
  }

  getAlmostIds(): string[] {
    const statuses = this.load().wordStatus
    return Object.entries(statuses)
      .filter(([, st]) => st === 'almost')
      .map(([id]) => id)
  }

  isFavoriteCheatSheet(topicId: string): boolean {
    return this.load().favoriteCheatSheets.includes(topicId)
  }

  toggleFavoriteCheatSheet(topicId: string): boolean {
    const current = this.load()
    const exists = current.favoriteCheatSheets.includes(topicId)
    const nextFavs = exists
      ? current.favoriteCheatSheets.filter(id => id !== topicId)
      : [...current.favoriteCheatSheets, topicId]
    this.save({
      ...current,
      favoriteCheatSheets: nextFavs
    })
    return !exists
  }

  getFavoriteCheatSheets(): string[] {
    return this.load().favoriteCheatSheets
  }

  isDrawerPinned(): boolean {
    return this.load().drawerPinned
  }

  setDrawerPinned(pinned: boolean) {
    const current = this.load()
    this.save({
      ...current,
      drawerPinned: pinned
    })
  }
}

export const studyProgressService = new StudyProgressService()
