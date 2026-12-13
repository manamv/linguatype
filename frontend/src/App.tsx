import { useState, useEffect, useCallback, useMemo } from 'react'
import { Keyboard, BookOpen, BarChart3, Sparkles, Trophy, Music, Palette, FileText } from 'lucide-react'
import type { GrammarTopic, LessonData, SessionStats, StudyCatalog, UserStatsSummary, VocabularyWord } from './types'
import { api, CANONICAL_STUDY_CATALOG } from './services/api'
import { THEME_PRESETS, themeService, type ThemeId } from './services/theme'
import { TopicSelector } from './components/grammar/TopicSelector'
import { TopicQuizView } from './components/grammar/TopicQuizView'
import { TypingEngine } from './components/typing/TypingEngine'
import { VocabularyView, type VocabSubTab } from './components/vocabulary/VocabularyView'
import { VocabStudyModal } from './components/vocabulary/VocabStudyModal'
import { StatsView } from './components/stats/StatsView'
import { LeaderboardView } from './components/leaderboard/LeaderboardView'
import { MusicClipsView } from './components/music/MusicClipsView'
import { AchievementsModal } from './components/achievements/AchievementsModal'
import { TopicGuideModal } from './components/study/TopicGuideModal'
import { CheatSheetDrawer } from './components/study/CheatSheetDrawer'
import { CheatSheetsView } from './components/study/CheatSheetsView'
import { achievementsService } from './services/achievements'
import { weakKeysService } from './services/weakKeys'
import { songProgressService } from './services/songProgress'
import { studyProgressService } from './services/studyProgress'
import { LoadingState } from './components/states/LoadingState'
import { EmptyState } from './components/states/EmptyState'
import { ErrorState } from './components/states/ErrorState'
import { SuccessResult } from './components/states/SuccessResult'
import { Logo } from './components/ui/Logo'

type ActiveTab = 'PRACTICE' | 'CHEATSHEETS' | 'VOCABULARY' | 'STATS' | 'LEADERBOARD' | 'MUSIC'
type PracticeMode = 'TOPICS' | 'TYPING' | 'QUIZ' | 'RESULT'

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('PRACTICE')
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('TOPICS')

  // Data states
  const [topics, setTopics] = useState<GrammarTopic[]>([])
  const [studyCatalog, setStudyCatalog] = useState<StudyCatalog>(CANONICAL_STUDY_CATALOG)
  const [currentLesson, setCurrentLesson] = useState<LessonData | null>(null)
  const [lastStats, setLastStats] = useState<SessionStats | null>(null)
  const [isNewSpeedRecord, setIsNewSpeedRecord] = useState<boolean>(false)
  const [previousBestWpm, setPreviousBestWpm] = useState<number>(0)
  const [vocabulary, setVocabulary] = useState<VocabularyWord[]>([])
  const [statsSummary, setStatsSummary] = useState<UserStatsSummary>({
    totalSessions: 0,
    avgWpm: 0,
    avgAccuracy: 0,
    totalErrors: 0,
    weakKeysFrequency: {}
  })

  // Study Modals & Slide-Over Cheat Sheet Drawer
  const [guideTopicId, setGuideTopicId] = useState<string | null>(null)
  const [cheatSheetTopicId, setCheatSheetTopicId] = useState<string | null>(null)
  const [isCheatSheetPinned, setIsCheatSheetPinned] = useState<boolean>(() =>
    studyProgressService.isDrawerPinned()
  )
  const [vocabStudyTopicId, setVocabStudyTopicId] = useState<string | null>(null)
  const [vocabSubTab, setVocabSubTab] = useState<VocabSubTab>('personal')
  const [vocabExpressionPackId, setVocabExpressionPackId] = useState<string | null>(null)

  // Loading & Error states
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Achievements states
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false)
  const [unlockedToast, setUnlockedToast] = useState<string | null>(null)

  // Theme Studio & Zen Focus Mode
  const [themeId, setThemeId] = useState<ThemeId>(() => themeService.getTheme())
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false)
  const [zenMode, setZenMode] = useState(false)

  useEffect(() => {
    themeService.setTheme(themeId)
  }, [themeId])

  const activeThemePreset = themeService.getPreset(themeId)
  const isZenActive = zenMode && activeTab === 'PRACTICE' && practiceMode === 'TYPING'

  // Resolve topic metadata by id (checks loaded topics first, falls back to catalog)
  const resolveTopicById = useCallback(
    (id: string | null): GrammarTopic | null => {
      if (!id) return null
      const found = topics.find(t => t.id === id)
      if (found) return found
      const fromCatalog = studyCatalog.topics.find(t => t.id === id)
      if (!fromCatalog) return null
      return {
        id: fromCatalog.id,
        code: fromCatalog.code,
        category: fromCatalog.category,
        title: fromCatalog.title,
        level: fromCatalog.level,
        description: fromCatalog.description,
        sentenceCount: fromCatalog.sentences.length
      }
    },
    [topics, studyCatalog.topics]
  )

  const savedWordStrings = useMemo(() => vocabulary.map(w => w.word.toLowerCase()), [vocabulary])

  // Initial load (used for Retry button)
  const loadInitialData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [topicsData, vocabData, summaryData] = await Promise.all([
        api.getTopics(),
        api.getVocabulary(),
        api.getStatsSummary()
      ])
      setTopics(topicsData)
      setVocabulary(vocabData)
      setStatsSummary(summaryData)
      api
        .getStudyCatalog()
        .then(cat => {
          if (cat && cat.topics?.length > 0) setStudyCatalog(cat)
        })
        .catch(() => undefined)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Не удалось связаться с сервером'
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([api.getTopics(), api.getVocabulary(), api.getStatsSummary()])
      .then(([topicsData, vocabData, summaryData]) => {
        if (!active) return
        setTopics(topicsData)
        setVocabulary(vocabData)
        setStatsSummary(summaryData)
        setError(null)
        api
          .getStudyCatalog()
          .then(cat => {
            if (active && cat && cat.topics?.length > 0) setStudyCatalog(cat)
          })
          .catch(() => undefined)
      })
      .catch((err: unknown) => {
        if (!active) return
        const msg = err instanceof Error ? err.message : 'Не удалось связаться с сервером'
        setError(msg)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Select standard topic
  const handleSelectTopic = async (topicId: string) => {
    setGuideTopicId(null)
    setVocabStudyTopicId(null)
    setActiveTab('PRACTICE')
    setIsLoading(true)
    setError(null)
    try {
      const lesson = await api.getLesson(topicId)
      setCurrentLesson(lesson)
      setPracticeMode('TYPING')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Не удалось загрузить урок'
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }

  // Select adaptive weak keys sprint
  const handleSelectAdaptive = async (weakKeys: string[]) => {
    setIsLoading(true)
    setError(null)
    try {
      const lesson = await api.getAdaptiveLesson(weakKeys)
      setCurrentLesson(lesson)
      setPracticeMode('TYPING')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Не удалось загрузить адаптивный урок'
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }

  // Back to topics or previous view
  const handleBackFromTyping = () => {
    setZenMode(false)
    setCheatSheetTopicId(null)
    if (currentLesson?.id.startsWith('music-')) {
      setActiveTab('MUSIC')
    }
    setPracticeMode('TOPICS')
  }

  // Finish typing session
  const handleFinishTyping = async (stats: SessionStats) => {
    const prevBest = weakKeysService.getBestWpm()
    setPreviousBestWpm(prevBest)
    setIsNewSpeedRecord(stats.wpm > prevBest)
    setLastStats(stats)
    weakKeysService.recordSession({
      wpm: stats.wpm,
      accuracy: stats.accuracy,
      errors: stats.errors,
      topicTitle: currentLesson?.title || stats.topicId
    })
    if (stats.topicId.startsWith('music-')) {
      songProgressService.recordTypingResult(stats.topicId.replace(/^music-/, ''), stats.wpm, stats.accuracy)
    }
    try {
      await api.saveStats(stats)
      const updated = await api.getStatsSummary()
      setStatsSummary(updated)
    } catch {
      // Offline fallback
    }

    const newlyUnlocked = achievementsService.checkAndUnlock({
      wpm: stats.wpm,
      accuracy: stats.accuracy,
      errors: stats.errors,
      topicId: stats.topicId,
      level: currentLesson?.level,
      isMusic: stats.topicId.startsWith('music-'),
      vocabCount: vocabulary.length
    })
    if (newlyUnlocked.length > 0) {
      setUnlockedToast(newlyUnlocked.map(a => a.title).join(', '))
      setTimeout(() => setUnlockedToast(null), 5000)
    }

    setZenMode(false)
    setCheatSheetTopicId(null)
    setPracticeMode('RESULT')
  }

  // Add word to vocabulary
  const handleAddWord = async (word: { word: string; translation: string; phonetic?: string; partOfSpeech?: string }) => {
    const added = await api.addVocabularyWord(word)
    setVocabulary(prev => {
      if (prev.some(w => w.word.toLowerCase() === added.word.toLowerCase())) {
        return prev
      }
      return [...prev, added]
    })

    const newly = achievementsService.checkAndUnlock({ vocabCount: vocabulary.length + 1 })
    if (newly.length > 0) {
      setUnlockedToast(newly.map(a => a.title).join(', '))
      setTimeout(() => setUnlockedToast(null), 5000)
    }
  }

  // Delete word from vocabulary
  const handleDeleteWord = async (id: string) => {
    await api.deleteVocabularyWord(id)
    setVocabulary(prev => prev.filter(w => w.id !== id))
  }

  // Start practice directly from vocabulary words
  const handleStartVocabularyPractice = (wordsList: string[]) => {
    const sentences = wordsList.slice(0, 5).map((w, idx) => ({
      id: `vocab-${idx}`,
      english: `Mastering the word ${w} requires steady practice.`,
      russian: `Освоение слова ${w} требует регулярной практики.`,
      grammarTip: `Отработка слова ${w}`
    }))

    setCurrentLesson({
      id: 'vocab-sprint',
      title: 'Спринт по трудным словам',
      level: 'Vocabulary',
      description: 'Тренировка слов из вашего личного словаря.',
      sentences
    })
    setActiveTab('PRACTICE')
    setPracticeMode('TYPING')
  }

  const handleTogglePinDrawer = () => {
    setIsCheatSheetPinned(prev => {
      const next = !prev
      studyProgressService.setDrawerPinned(next)
      return next
    })
  }

  const handleOpenCheatSheet = useCallback((topicId: string) => {
    setCheatSheetTopicId(topicId)
  }, [])

  const handleOpenGuide = useCallback((topicId: string) => {
    setCheatSheetTopicId(null)
    setVocabStudyTopicId(null)
    setGuideTopicId(topicId)
  }, [])

  const handleOpenVocabStudy = useCallback((topicId: string) => {
    setGuideTopicId(null)
    setCheatSheetTopicId(null)
    setVocabStudyTopicId(topicId)
  }, [])

  const currentLessonHasStudy = Boolean(currentLesson && studyCatalog.topicStudies[currentLesson.id])

  return (
    <div
      className="theme-app-shell min-h-screen flex flex-col text-slate-100 transition-colors duration-300"
      style={{ background: activeThemePreset.bgStyle }}
    >
      {/* Top Navbar (hidden in Zen Focus mode & print) */}
      {!isZenActive && (
        <header className="border-b border-white/[0.07] bg-[#060911]/92 backdrop-blur-sm sticky top-0 z-40 px-4 sm:px-6 py-2.5 shrink-0 shadow-2xl shadow-black/80 print:hidden">
          <div className="max-w-7xl mx-auto flex flex-wrap lg:flex-nowrap items-center justify-between gap-2">
            {/* Logo & Product Name */}
            <div
              className="shrink-0"
              onClick={() => {
                setActiveTab('PRACTICE')
                setPracticeMode('TOPICS')
              }}
            >
              <Logo size="md" />
            </div>

            {/* Navigation Tabs */}
            <nav
              className="flex flex-wrap lg:flex-nowrap items-center bg-white/[0.03] p-1 rounded-2xl border border-white/[0.06] text-xs font-medium backdrop-blur-md"
              aria-label="Основная навигация"
            >
              <button
                onClick={() => {
                  setActiveTab('PRACTICE')
                  if (practiceMode === 'RESULT') setPracticeMode('TOPICS')
                }}
                className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'PRACTICE'
                    ? 'bg-white/[0.1] text-white font-semibold shadow-sm border border-white/[0.12]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                }`}
              >
                {activeTab === 'PRACTICE' && <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />}
                <Keyboard className="w-3.5 h-3.5" />
                <span>Тренировка</span>
              </button>

              <button
                onClick={() => setActiveTab('CHEATSHEETS')}
                className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'CHEATSHEETS'
                    ? 'bg-white/[0.1] text-white font-semibold shadow-sm border border-white/[0.12]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                }`}
                data-testid="tab-cheatsheets"
              >
                {activeTab === 'CHEATSHEETS' && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24]" />}
                <FileText className="w-3.5 h-3.5" />
                <span>Шпоры</span>
              </button>

              <button
                onClick={() => {
                  setVocabSubTab('personal')
                  setActiveTab('VOCABULARY')
                }}
                className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'VOCABULARY'
                    ? 'bg-white/[0.1] text-white font-semibold shadow-sm border border-white/[0.12]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                }`}
                data-testid="tab-vocabulary"
              >
                {activeTab === 'VOCABULARY' && <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />}
                <BookOpen className="w-3.5 h-3.5" />
                <span>Словарь ({vocabulary.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('STATS')}
                className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'STATS'
                    ? 'bg-white/[0.1] text-white font-semibold shadow-sm border border-white/[0.12]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                }`}
              >
                {activeTab === 'STATS' && <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />}
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Статистика</span>
              </button>

              <button
                onClick={() => setActiveTab('LEADERBOARD')}
                className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'LEADERBOARD'
                    ? 'bg-white/[0.1] text-white font-semibold shadow-sm border border-white/[0.12]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                }`}
                data-testid="tab-leaderboard"
              >
                {activeTab === 'LEADERBOARD' && <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />}
                <Trophy className="w-3.5 h-3.5" />
                <span>Лидерборд</span>
              </button>

              <button
                onClick={() => setActiveTab('MUSIC')}
                className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'MUSIC'
                    ? 'bg-white/[0.1] text-white font-semibold shadow-sm border border-white/[0.12]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                }`}
                data-testid="tab-music"
              >
                {activeTab === 'MUSIC' && <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />}
                <Music className="w-3.5 h-3.5" />
                <span>Клипы & Песни</span>
              </button>
            </nav>

            {/* User Score Badge, Theme Studio & Achievements Button */}
            <div className="flex items-center space-x-2 text-xs font-mono shrink-0">
              <div className="relative">
                <button
                  onClick={() => setIsThemeMenuOpen(o => !o)}
                  className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] text-slate-300 hover:text-white border border-white/[0.08] transition cursor-pointer"
                  title="Сменить цветовую тему"
                  aria-label="Сменить цветовую тему"
                  data-testid="theme-switcher-btn"
                >
                  <Palette className="w-3.5 h-3.5 text-sky-400" />
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-white/30"
                    style={{ backgroundColor: activeThemePreset.swatch }}
                  />
                </button>

                {isThemeMenuOpen && (
                  <div
                    className="absolute left-0 lg:left-auto lg:right-0 mt-2 w-48 p-1.5 rounded-2xl bg-[#090d16] border border-white/[0.12] shadow-2xl shadow-black/90 z-50 space-y-1 animate-fade-in"
                    data-testid="theme-switcher-menu"
                  >
                    {THEME_PRESETS.map(preset => (
                      <button
                        key={preset.id}
                        onClick={() => {
                          setThemeId(preset.id)
                          setIsThemeMenuOpen(false)
                        }}
                        className={`w-full px-3 py-2 rounded-xl text-left text-xs font-mono flex items-center justify-between transition cursor-pointer ${
                          themeId === preset.id
                            ? 'bg-sky-500/20 text-white font-bold border border-sky-400/35'
                            : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                        }`}
                        data-testid={`theme-option-${preset.id}`}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full border border-white/30 shrink-0"
                            style={{ backgroundColor: preset.swatch }}
                          />
                          <span>{preset.name}</span>
                        </span>
                        {themeId === preset.id && <span className="text-sky-400">✓</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={() => setIsAchievementsOpen(true)}
                className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl bg-amber-500/[0.08] hover:bg-amber-500/[0.15] text-amber-300 border border-amber-500/25 transition cursor-pointer shadow-sm"
                title="Список достижений"
                data-testid="achievements-btn"
              >
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden lg:inline">
                  Награды ({achievementsService.getUnlockedCount()}/{achievementsService.getAchievements().length})
                </span>
              </button>

              <div className="hidden xl:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-sky-400 shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{statsSummary.avgWpm} WPM</span>
              </div>
            </div>
          </div>
        </header>
      )}

      {/* Main Content Area */}
      <main
        className={`w-full mx-auto flex flex-col ${
          activeTab === 'PRACTICE' && practiceMode === 'TYPING'
            ? 'flex-1 max-w-5xl px-3 py-2'
            : 'flex-1 max-w-6xl p-6 justify-center'
        }`}
      >
        {isLoading && <LoadingState message="Синхронизация с сервером..." />}

        {!isLoading && error && <ErrorState message={error} onRetry={loadInitialData} />}

        {!isLoading && !error && (
          <>
            {/* TAB 1: PRACTICE */}
            {activeTab === 'PRACTICE' && (
              <>
                {practiceMode === 'TOPICS' &&
                  (topics.length === 0 ? (
                    <EmptyState
                      title="Список тем пуст"
                      description="Не удалось найти доступные грамматические темы."
                      onAction={loadInitialData}
                    />
                  ) : (
                    <TopicSelector
                      topics={topics}
                      onSelectTopic={handleSelectTopic}
                      onSelectAdaptive={handleSelectAdaptive}
                      statsSummary={statsSummary}
                      onOpenMusic={() => setActiveTab('MUSIC')}
                      catalog={studyCatalog}
                      onOpenGuide={handleOpenGuide}
                      onOpenCheatSheet={handleOpenCheatSheet}
                      onOpenVocabStudy={handleOpenVocabStudy}
                    />
                  ))}

                {practiceMode === 'TYPING' && currentLesson && (
                  <TypingEngine
                    lesson={currentLesson}
                    onFinish={handleFinishTyping}
                    onBack={handleBackFromTyping}
                    zenMode={zenMode}
                    onToggleZenMode={() => setZenMode(z => !z)}
                    onOpenCheatSheet={
                      currentLessonHasStudy ? () => handleOpenCheatSheet(currentLesson.id) : undefined
                    }
                    isCheatSheetOpen={Boolean(cheatSheetTopicId)}
                    isCheatSheetPinned={isCheatSheetPinned}
                    onCloseCheatSheet={() => setCheatSheetTopicId(null)}
                  />
                )}

                {practiceMode === 'QUIZ' && currentLesson && (
                  <TopicQuizView
                    lesson={currentLesson}
                    onComplete={() => setPracticeMode('TOPICS')}
                    onSkip={() => setPracticeMode('TOPICS')}
                    onBack={() => setPracticeMode('RESULT')}
                    onOpenCheatSheet={
                      currentLessonHasStudy ? () => handleOpenCheatSheet(currentLesson.id) : undefined
                    }
                  />
                )}

                {practiceMode === 'RESULT' && lastStats && (
                  <SuccessResult
                    stats={lastStats}
                    onRepeat={() => setPracticeMode('TYPING')}
                    onNext={() => setPracticeMode('TOPICS')}
                    onStartQuiz={() => setPracticeMode('QUIZ')}
                    onOpenLeaderboard={() => setActiveTab('LEADERBOARD')}
                    isNewRecord={isNewSpeedRecord}
                    previousBestWpm={previousBestWpm}
                    onStartErrorSprint={(weakKeys, weakBigrams) => {
                      const sprintLesson = weakKeysService.buildErrorRecoverySprint(weakKeys, weakBigrams)
                      setCurrentLesson(sprintLesson)
                      setPracticeMode('TYPING')
                    }}
                  />
                )}
              </>
            )}

            {/* TAB 2: CHEAT SHEETS HUB */}
            {activeTab === 'CHEATSHEETS' && (
              <CheatSheetsView
                topics={topics.length > 0 ? topics : studyCatalog.topics.map(t => ({
                  id: t.id,
                  code: t.code,
                  category: t.category,
                  title: t.title,
                  level: t.level,
                  description: t.description,
                  sentenceCount: t.sentences.length
                }))}
                catalog={studyCatalog}
                onOpenGuide={handleOpenGuide}
                onOpenVocabStudy={handleOpenVocabStudy}
                onStartTyping={handleSelectTopic}
                onOpenExpressionPack={packId => {
                  setVocabSubTab('expressions')
                  setVocabExpressionPackId(packId)
                  setActiveTab('VOCABULARY')
                }}
              />
            )}

            {/* TAB 3: VOCABULARY */}
            {activeTab === 'VOCABULARY' && (
              <VocabularyView
                key={`${vocabSubTab}-${vocabExpressionPackId || ''}`}
                words={vocabulary}
                onAddWord={handleAddWord}
                onDeleteWord={handleDeleteWord}
                onStartVocabularyPractice={handleStartVocabularyPractice}
                topics={topics}
                catalog={studyCatalog}
                initialSubTab={vocabSubTab}
                initialExpressionPackId={vocabExpressionPackId}
                onOpenCheatSheet={handleOpenCheatSheet}
                onOpenGuide={handleOpenGuide}
              />
            )}

            {/* TAB 4: STATS & HEATMAP */}
            {activeTab === 'STATS' && (
              <StatsView
                summary={statsSummary}
                onResetStats={() => {
                  setStatsSummary({
                    totalSessions: 0,
                    avgWpm: 0,
                    avgAccuracy: 0,
                    totalErrors: 0,
                    weakKeysFrequency: {}
                  })
                }}
              />
            )}

            {/* TAB 5: LEADERBOARD */}
            {activeTab === 'LEADERBOARD' && (
              <LeaderboardView
                lastSessionStats={
                  lastStats
                    ? {
                        wpm: lastStats.wpm,
                        accuracy: lastStats.accuracy,
                        topicTitle: currentLesson?.title || 'тренировка',
                        level: currentLesson?.level || 'B1'
                      }
                    : null
                }
              />
            )}

            {/* TAB 6: MUSIC CLIPS & LYRICS LEARNING */}
            {activeTab === 'MUSIC' && (
              <MusicClipsView
                onStartTyping={songLesson => {
                  setCurrentLesson(songLesson)
                  setActiveTab('PRACTICE')
                  setPracticeMode('TYPING')
                }}
                onBack={() => setActiveTab('PRACTICE')}
              />
            )}
          </>
        )}
      </main>

      {/* Topic Guide Modal */}
      <TopicGuideModal
        isOpen={Boolean(guideTopicId)}
        topic={resolveTopicById(guideTopicId)}
        study={guideTopicId ? studyCatalog.topicStudies[guideTopicId] || null : null}
        onClose={() => setGuideTopicId(null)}
        onOpenCheatSheet={id => {
          setGuideTopicId(null)
          setCheatSheetTopicId(id)
        }}
        onOpenVocabStudy={handleOpenVocabStudy}
        onStartTyping={handleSelectTopic}
      />

      {/* Topic Vocabulary Study Modal */}
      <VocabStudyModal
        isOpen={Boolean(vocabStudyTopicId)}
        topic={resolveTopicById(vocabStudyTopicId)}
        study={vocabStudyTopicId ? studyCatalog.topicStudies[vocabStudyTopicId] || null : null}
        savedWords={savedWordStrings}
        onClose={() => setVocabStudyTopicId(null)}
        onSaveToPersonalVocab={handleAddWord}
        onOpenCheatSheet={handleOpenCheatSheet}
        onOpenGuide={handleOpenGuide}
      />

      {/* Right Slide-Over Cheat Sheet Drawer (stays on top without resetting typing progress) */}
      <CheatSheetDrawer
        isOpen={Boolean(cheatSheetTopicId)}
        topic={resolveTopicById(cheatSheetTopicId)}
        study={cheatSheetTopicId ? studyCatalog.topicStudies[cheatSheetTopicId] || null : null}
        isPinned={isCheatSheetPinned}
        onTogglePin={handleTogglePinDrawer}
        onClose={() => setCheatSheetTopicId(null)}
        onOpenGuide={handleOpenGuide}
        onOpenAllCheatSheets={() => {
          setCheatSheetTopicId(null)
          setActiveTab('CHEATSHEETS')
        }}
      />

      {/* Achievements Modal Dialog */}
      <AchievementsModal
        isOpen={isAchievementsOpen}
        onClose={() => setIsAchievementsOpen(false)}
      />

      {/* Unlocked Achievement Toast Notification */}
      {unlockedToast && (
        <div
          className="fixed bottom-6 right-6 z-50 flex items-center space-x-3 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold px-4 py-3 rounded-2xl shadow-2xl animate-bounce border border-amber-300 print:hidden"
          data-testid="achievement-toast"
        >
          <Trophy className="w-5 h-5 text-slate-950" />
          <div>
            <div className="text-[10px] uppercase tracking-wider font-extrabold">Новая награда!</div>
            <div className="text-xs font-bold">{unlockedToast}</div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-4 text-center text-xs text-slate-500 print:hidden">
        LinguaType • AI Touch-Typing & English Grammar Trainer • ИТМО 2026
      </footer>
    </div>
  )
}

export default App
