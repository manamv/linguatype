import type {
  GrammarTopic,
  LeaderboardEntry,
  LessonData,
  SessionStats,
  UserStatsSummary,
  VocabularyWord,
  MusicLesson,
  StudyCatalog,
  TopicStudy
} from '../types'
import studyCatalogRaw from '../data/study-catalog.json'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

// Canonical study catalog (byte-for-byte synced with backend/Data/study-catalog.json)
export const CANONICAL_STUDY_CATALOG: StudyCatalog = studyCatalogRaw as StudyCatalog

const FALLBACK_LEADERBOARD: LeaderboardEntry[] = [
  { id: 'lb-1', userName: 'alex_speed', wpm: 104, accuracy: 99.4, topicTitle: 'present perfect vs past simple', level: 'B1', timestamp: new Date().toISOString() },
  { id: 'lb-2', userName: 'elena_code', wpm: 96, accuracy: 98.8, topicTitle: 'second and third conditionals', level: 'B2', timestamp: new Date().toISOString() },
  { id: 'lb-3', userName: 'cyber_typer', wpm: 88, accuracy: 97.5, topicTitle: 'passive voice in tech contexts', level: 'B1', timestamp: new Date().toISOString() },
  { id: 'lb-4', userName: 'dev_master', wpm: 82, accuracy: 99.0, topicTitle: 'present simple and daily routines', level: 'A1', timestamp: new Date().toISOString() },
  { id: 'lb-5', userName: 'ninja_keys', wpm: 78, accuracy: 96.2, topicTitle: 'defining and non defining relative clauses', level: 'B2', timestamp: new Date().toISOString() }
]

// Derived directly from canonical study-catalog.json (all 22 topics A1-C1, including rel-clauses & 6 lexical topics)
const FALLBACK_TOPICS: GrammarTopic[] = CANONICAL_STUDY_CATALOG.topics.map(t => ({
  id: t.id,
  code: t.code,
  category: t.category,
  title: t.title,
  level: t.level,
  description: t.description,
  sentenceCount: t.sentences.length
}))

const FALLBACK_LESSONS: Record<string, LessonData> = Object.fromEntries(
  CANONICAL_STUDY_CATALOG.topics.map(t => [
    t.id,
    {
      id: t.id,
      code: t.code,
      category: t.category,
      title: t.title,
      level: t.level,
      description: t.description,
      sentences: t.sentences
    }
  ])
)

// Lazy-loaded canonical full-song fallback dataset (byte-for-byte synced with backend/Data/music-lessons.json)
let fallbackMusicLessonsCache: MusicLesson[] | null = null

async function loadFallbackMusicLessons(): Promise<MusicLesson[]> {
  if (!fallbackMusicLessonsCache) {
    const mod = await import('../data/music-lessons.json')
    fallbackMusicLessonsCache = mod.default as MusicLesson[]
  }
  return fallbackMusicLessonsCache
}

export const api = {
  async getTopics(level?: string, category?: string): Promise<GrammarTopic[]> {
    try {
      const params = new URLSearchParams()
      if (level) params.set('level', level)
      if (category) params.set('category', category)
      const query = params.toString()
      const url = query ? `${API_BASE}/topics?${query}` : `${API_BASE}/topics`
      const res = await fetch(url)
      if (!res.ok) throw new Error(`HTTP error ${res.status}`)
      return await res.json()
    } catch {
      let result = FALLBACK_TOPICS
      if (level) {
        result = result.filter(t => t.level.toLowerCase() === level.toLowerCase())
      }
      if (category) {
        result = result.filter(t => (t.category || 'grammar').toLowerCase() === category.toLowerCase())
      }
      return result
    }
  },

  async getLesson(topicId: string): Promise<LessonData> {
    try {
      const res = await fetch(`${API_BASE}/lessons/${topicId}`)
      if (!res.ok) throw new Error(`Failed to load lesson: ${res.status}`)
      return await res.json()
    } catch {
      if (FALLBACK_LESSONS[topicId]) {
        return FALLBACK_LESSONS[topicId]
      }
      return {
        id: topicId,
        title: 'Present Perfect Practice',
        level: 'B1',
        description: 'Отработка грамматики и скорости печати.',
        sentences: FALLBACK_LESSONS['pres-perf'].sentences
      }
    }
  },

  async getStudyCatalog(): Promise<StudyCatalog> {
    try {
      const res = await fetch(`${API_BASE}/study-catalog`)
      if (!res.ok) throw new Error(`Failed to load study catalog: ${res.status}`)
      return await res.json()
    } catch {
      return CANONICAL_STUDY_CATALOG
    }
  },

  async getTopicStudy(topicId: string): Promise<TopicStudy | null> {
    try {
      const res = await fetch(`${API_BASE}/topics/${encodeURIComponent(topicId)}/study`)
      if (!res.ok) throw new Error(`Failed to load topic study: ${res.status}`)
      return await res.json()
    } catch {
      return CANONICAL_STUDY_CATALOG.topicStudies[topicId] || null
    }
  },

  async getAdaptiveLesson(keys: string[]): Promise<LessonData> {
    const keysParam = keys.join(',')
    try {
      const res = await fetch(`${API_BASE}/adaptive/weak-keys?keys=${encodeURIComponent(keysParam)}`)
      if (!res.ok) throw new Error(`Failed to load adaptive lesson`)
      return await res.json()
    } catch {
      return {
        id: 'adaptive-weak-keys',
        title: `тренировка слабых клавиш: [${keys.map(k => k.toLowerCase()).join(', ')}]`,
        level: 'Adaptive',
        description: 'предложения с высокой концентрацией проблемных букв без знаков препинания',
        sentences: [
          {
            id: 'ad-1',
            english: 'rapid prototyping requires proper practice and continuous testing to ensure that all critical software components perform reliably under heavy network load',
            russian: 'быстрое прототипирование требует правильной практики и непрерывного тестирования чтобы гарантировать надежную работу всех компонентов под нагрузкой',
            grammarTip: 'повышенная концентрация букв r p t'
          },
          {
            id: 'ad-2',
            english: 'senior programmers write clean structured code and optimize database queries to achieve the lowest possible response latency across all backend services',
            russian: 'сеньор программисты пишут чистый структурированный код и оптимизируют запросы к базе данных для минимальной задержки ответа сервисов',
            grammarTip: 'тренировка пальцев правой и левой руки'
          }
        ]
      }
    }
  },

  async saveStats(stats: SessionStats): Promise<{ success: boolean; recordId: string }> {
    const res = await fetch(`${API_BASE}/stats`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(stats)
    })
    if (!res.ok) throw new Error('Не удалось сохранить статистику')
    return await res.json()
  },

  async getStatsSummary(): Promise<UserStatsSummary> {
    try {
      const res = await fetch(`${API_BASE}/stats`)
      if (!res.ok) throw new Error('Failed to fetch stats')
      return await res.json()
    } catch {
      return {
        totalSessions: 12,
        avgWpm: 71.4,
        avgAccuracy: 98.1,
        totalErrors: 14,
        weakKeysFrequency: { p: 5, r: 4, t: 3 }
      }
    }
  },

  async getVocabulary(): Promise<VocabularyWord[]> {
    try {
      const res = await fetch(`${API_BASE}/vocabulary`)
      if (!res.ok) throw new Error('Failed to fetch vocabulary')
      return await res.json()
    } catch {
      return [
        {
          id: 'v1',
          word: 'thoroughly',
          translation: 'тщательно, основательно',
          phonetic: '/ˈθʌr.ə.li/',
          partOfSpeech: 'adverb',
          mistakeCount: 3,
          audioUrl: 'https://api.dictionaryapi.dev/media/pronunciations/en/thoroughly-uk.mp3'
        },
        {
          id: 'v2',
          word: 'occurrence',
          translation: 'случай, происшествие',
          phonetic: '/əˈkʌr.əns/',
          partOfSpeech: 'noun',
          mistakeCount: 2,
          audioUrl: 'https://api.dictionaryapi.dev/media/pronunciations/en/occurrence-uk.mp3'
        }
      ]
    }
  },

  async addVocabularyWord(word: { word: string; translation: string; phonetic?: string; partOfSpeech?: string; audioUrl?: string }): Promise<VocabularyWord> {
    try {
      const res = await fetch(`${API_BASE}/vocabulary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(word)
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || 'Ошибка при добавлении слова')
      }
      return await res.json()
    } catch (err) {
      if (err instanceof Error && err.message !== 'Failed to fetch') {
        throw err
      }
      return {
        id: `local-${Date.now().toString(36)}`,
        word: word.word.trim().toLowerCase(),
        translation: word.translation.trim(),
        phonetic: word.phonetic || '/.../',
        partOfSpeech: word.partOfSpeech || 'word',
        mistakeCount: 1,
        audioUrl: word.audioUrl
      }
    }
  },

  async deleteVocabularyWord(id: string): Promise<void> {
    await fetch(`${API_BASE}/vocabulary/${id}`, { method: 'DELETE' }).catch(() => undefined)
  },

  async getLeaderboard(level?: string): Promise<LeaderboardEntry[]> {
    try {
      const url = level && level !== 'all' ? `${API_BASE}/leaderboard?level=${encodeURIComponent(level)}` : `${API_BASE}/leaderboard`
      const res = await fetch(url)
      if (!res.ok) throw new Error(`Failed to load leaderboard: ${res.status}`)
      return await res.json()
    } catch {
      if (level && level !== 'all') {
        return FALLBACK_LEADERBOARD.filter(e => e.level.toLowerCase() === level.toLowerCase())
      }
      return FALLBACK_LEADERBOARD
    }
  },

  async submitToLeaderboard(entry: { userName: string; wpm: number; accuracy: number; topicTitle: string; level: string }): Promise<LeaderboardEntry> {
    const res = await fetch(`${API_BASE}/leaderboard`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry)
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Ошибка при отправке в лидерборд')
    }
    return await res.json()
  },

  async getMusicLessons(): Promise<Array<{ id: string; title: string; artist: string; level: string; videoUrl?: string; thumbnailUrl: string; grammarFocus: string; sentenceCount: number; subtitleCount?: number }>> {
    try {
      const res = await fetch(`${API_BASE}/music-lessons`)
      if (!res.ok) throw new Error(`Failed to load music lessons: ${res.status}`)
      return await res.json()
    } catch {
      const fallback = await loadFallbackMusicLessons()
      return fallback.map(m => ({
        id: m.id,
        title: m.title,
        artist: m.artist,
        level: m.level,
        videoUrl: m.videoUrl,
        thumbnailUrl: m.thumbnailUrl,
        grammarFocus: m.grammarFocus,
        sentenceCount: m.typingSentences.length,
        subtitleCount: m.subtitles.length
      }))
    }
  },

  async getMusicLesson(id: string): Promise<MusicLesson> {
    try {
      const res = await fetch(`${API_BASE}/music-lessons/${id}`)
      if (!res.ok) throw new Error(`Failed to load music lesson ${id}: ${res.status}`)
      return await res.json()
    } catch {
      const fallback = await loadFallbackMusicLessons()
      const found = fallback.find(m => m.id === id)
      if (found) return found
      return fallback[0]
    }
  }
}
