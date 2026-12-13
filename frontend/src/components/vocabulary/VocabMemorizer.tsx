import React, { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Layers,
  Keyboard,
  HelpCircle,
  Volume2,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  BookmarkPlus,
  Check,
  Flame,
  Lightbulb,
  CheckCircle2,
  XCircle,
  ArrowRightLeft,
  FileText,
  BookOpen,
  RotateCcw
} from 'lucide-react'
import type { MemorizerCardItem, MemorizerPhraseItem, WordMasteryStatus } from '../../types'
import { soundService } from '../../services/sound'
import { studyProgressService } from '../../services/studyProgress'
import { achievementsService } from '../../services/achievements'

export type MemorizerMode = 'flashcards' | 'sprint' | 'cloze'

interface VocabMemorizerProps {
  title: string
  subtitle?: string
  cards: MemorizerCardItem[]
  phrases: MemorizerPhraseItem[]
  savedWords?: string[]
  onSaveToPersonalVocab?: (word: {
    word: string
    translation: string
    phonetic?: string
    partOfSpeech?: string
  }) => Promise<void>
  onOpenCheatSheet?: () => void
  onOpenGuide?: () => void
}

function getTargetSpan(phraseEn: string, targetWord: string): { start: number; end: number } {
  const idx = phraseEn.toLowerCase().indexOf(targetWord.toLowerCase())
  if (idx === -1) return { start: -1, end: -1 }
  return { start: idx, end: idx + targetWord.length }
}

export const VocabMemorizer: React.FC<VocabMemorizerProps> = ({
  title,
  subtitle,
  cards,
  phrases,
  savedWords = [],
  onSaveToPersonalVocab,
  onOpenCheatSheet,
  onOpenGuide
}) => {
  const [mode, setMode] = useState<MemorizerMode>('flashcards')

  // Flashcards state
  const [cardIndex, setCardIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [direction, setDirection] = useState<'en-ru' | 'ru-en'>('en-ru')
  const [savingWordId, setSavingWordId] = useState<string | null>(null)
  const [localSavedSet, setLocalSavedSet] = useState<Set<string>>(() => new Set())
  const [progressTick, setProgressTick] = useState(0)

  // Phrase Sprint state
  const [sprintIndex, setSprintIndex] = useState(0)
  const [sprintTyped, setSprintTyped] = useState('')
  const [sprintCombo, setSprintCombo] = useState(0)
  const [sprintCompleted, setSprintCompleted] = useState(0)

  // Cloze Recall state
  const [clozeIndex, setClozeIndex] = useState(0)
  const [clozeInput, setClozeInput] = useState('')
  const [clozeHintCount, setClozeHintCount] = useState(0)
  const [clozeFeedback, setClozeFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [clozeSolvedCount, setClozeSolvedCount] = useState(0)

  // Subscribe to studyProgressService updates
  useEffect(() => {
    return studyProgressService.subscribe(() => setProgressTick(t => t + 1))
  }, [])

  const safeCardIndex = cards.length > 0 ? cardIndex % cards.length : 0
  const activeCard = cards[safeCardIndex]

  const safeSprintIndex = phrases.length > 0 ? sprintIndex % phrases.length : 0
  const activeSprint = phrases[safeSprintIndex]

  const safeClozeIndex = phrases.length > 0 ? clozeIndex % phrases.length : 0
  const activeCloze = phrases[safeClozeIndex]

  const masteryCounts = useMemo(() => {
    void progressTick
    let known = 0
    let almost = 0
    let learning = 0
    for (const c of cards) {
      const st = studyProgressService.getWordStatus(c.id)
      if (st === 'known') known++
      else if (st === 'almost') almost++
      else if (st === 'learning') learning++
    }
    return { known, almost, learning }
  }, [cards, progressTick])

  const activeCardStatus = useMemo(() => {
    void progressTick
    return activeCard ? studyProgressService.getWordStatus(activeCard.id) : undefined
  }, [activeCard, progressTick])

  const handleNextCard = useCallback(() => {
    if (cards.length === 0) return
    setIsFlipped(false)
    setCardIndex(i => (i + 1) % cards.length)
  }, [cards.length])

  const handlePrevCard = useCallback(() => {
    if (cards.length === 0) return
    setIsFlipped(false)
    setCardIndex(i => (i - 1 + cards.length) % cards.length)
  }, [cards.length])

  const handleRateCard = useCallback(
    (status: WordMasteryStatus) => {
      if (!activeCard) return
      studyProgressService.setWordStatus(activeCard.id, status)
      if (status === 'known') {
        soundService.playQuizCorrect()
        const knownNow = cards.filter(
          c => c.id === activeCard.id || studyProgressService.getWordStatus(c.id) === 'known'
        ).length
        achievementsService.checkAndUnlock({ flashcardsMastered: knownNow })
      } else {
        soundService.playKeyClick(false)
      }
      handleNextCard()
    },
    [activeCard, cards, handleNextCard]
  )

  // Keyboard shortcuts for Flashcards mode
  useEffect(() => {
    if (mode !== 'flashcards' || cards.length === 0) return
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.altKey || e.ctrlKey || e.metaKey) return

      if (e.key === ' ') {
        e.preventDefault()
        setIsFlipped(f => !f)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        handleNextCard()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        handlePrevCard()
      } else if (e.key === '1') {
        e.preventDefault()
        handleRateCard('learning')
      } else if (e.key === '2') {
        e.preventDefault()
        handleRateCard('almost')
      } else if (e.key === '3') {
        e.preventDefault()
        handleRateCard('known')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mode, cards.length, handleNextCard, handlePrevCard, handleRateCard])

  // Keyboard typing handler for Phrase Sprint mode
  useEffect(() => {
    if (mode !== 'sprint' || !activeSprint) return
    const target = activeSprint.phraseEn.toLowerCase()

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.altKey || e.ctrlKey || e.metaKey) return

      if (e.key === 'Backspace') {
        e.preventDefault()
        setSprintTyped(prev => prev.slice(0, -1))
        return
      }

      if (e.key.length === 1) {
        e.preventDefault()
        const ch = e.key.toLowerCase()
        setSprintTyped(prev => {
          if (prev.length >= target.length) return prev
          const expected = target[prev.length]
          const isCorrect = ch === expected
          if (isCorrect) {
            soundService.playKeyClick(false)
            setSprintCombo(c => c + 1)
          } else {
            soundService.playKeyClick(true)
            setSprintCombo(0)
          }
          const next = prev + ch
          if (next === target) {
            soundService.playQuizCorrect()
            setSprintCompleted(c => c + 1)
            setSprintIndex(i => (i + 1) % phrases.length)
            return ''
          }
          return next
        })
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mode, activeSprint, phrases.length])

  const isWordSaved = (word: string) => {
    const norm = word.trim().toLowerCase()
    return (
      localSavedSet.has(norm) ||
      savedWords.some(w => w.trim().toLowerCase() === norm)
    )
  }

  const handleSaveWord = async (card: MemorizerCardItem) => {
    if (!onSaveToPersonalVocab || isWordSaved(card.word)) return
    setSavingWordId(card.id)
    try {
      await onSaveToPersonalVocab({
        word: card.word,
        translation: card.translation,
        phonetic: card.phonetic,
        partOfSpeech: card.partOfSpeech
      })
      setLocalSavedSet(prev => new Set(prev).add(card.word.trim().toLowerCase()))
    } finally {
      setSavingWordId(null)
    }
  }

  const handleClozeSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeCloze) return
    const expected = activeCloze.targetWord.trim().toLowerCase()
    const actual = clozeInput.trim().toLowerCase()
    if (!actual) return

    if (actual === expected) {
      setClozeFeedback('correct')
      setClozeSolvedCount(c => c + 1)
      soundService.playQuizCorrect()
      soundService.speakText(activeCloze.phraseEn, 0.95)
    } else {
      setClozeFeedback('wrong')
      soundService.playQuizWrong()
    }
  }

  const handleClozeNext = () => {
    if (phrases.length === 0) return
    setClozeIndex(i => (i + 1) % phrases.length)
    setClozeInput('')
    setClozeHintCount(0)
    setClozeFeedback('idle')
  }

  const handleClozeHint = () => {
    if (!activeCloze) return
    const target = activeCloze.targetWord
    const nextCount = Math.min(target.length, clozeHintCount + 1)
    setClozeHintCount(nextCount)
    if (!clozeInput.toLowerCase().startsWith(target.slice(0, nextCount).toLowerCase())) {
      setClozeInput(target.slice(0, nextCount))
    }
  }

  const renderClozeSentence = (item: MemorizerPhraseItem) => {
    const span = getTargetSpan(item.phraseEn, item.targetWord)
    if (span.start === -1) return item.phraseEn
    const before = item.phraseEn.slice(0, span.start)
    const after = item.phraseEn.slice(span.end)
    const revealed =
      clozeFeedback === 'correct'
        ? item.targetWord
        : clozeHintCount > 0
          ? `${item.targetWord.slice(0, clozeHintCount)}${'_'.repeat(Math.max(2, item.targetWord.length - clozeHintCount))}`
          : '_____'

    return (
      <span>
        {before}
        <span
          className={`inline-block px-2.5 py-0.5 mx-1 rounded-lg border font-bold ${
            clozeFeedback === 'correct'
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/45'
              : 'bg-sky-500/15 text-sky-300 border-sky-400/40'
          }`}
          data-testid="cloze-blank"
        >
          {revealed}
        </span>
        {after}
      </span>
    )
  }

  if (cards.length === 0) {
    return (
      <div className="p-8 rounded-2xl bg-[#090d16]/70 border border-dashed border-white/[0.1] text-center space-y-2">
        <p className="text-sm font-semibold text-white">Пока нет карточек в этом наборе</p>
        <p className="text-xs text-slate-400">
          Отмечайте слова статусом «1 — Ещё учу», чтобы они автоматически попали в этот умный пак повторения.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-5" data-testid="vocab-memorizer">
      {/* Top Bar: Pack Info + Mode Switcher + Quick Study Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <h3 className="text-base sm:text-lg font-extrabold text-white capitalize truncate">
            {title}
          </h3>
          {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenCheatSheet && (
            <button
              onClick={onOpenCheatSheet}
              className="px-2.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-400/30 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
              data-testid="memorizer-cheatsheet-btn"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Шпора</span>
            </button>
          )}
          {onOpenGuide && (
            <button
              onClick={onOpenGuide}
              className="px-2.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] text-slate-200 border border-white/[0.09] text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
              data-testid="memorizer-guide-btn"
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-400" />
              <span>Справочник</span>
            </button>
          )}
        </div>
      </div>

      {/* 3 Memorizer Modes Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-1.5 rounded-2xl bg-[#050810] border border-white/[0.08]">
        <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Режимы запоминания">
          <button
            role="tab"
            aria-selected={mode === 'flashcards'}
            onClick={() => setMode('flashcards')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
              mode === 'flashcards'
                ? 'bg-purple-500/25 text-purple-200 border border-purple-400/40'
                : 'text-slate-400 hover:text-white'
            }`}
            data-testid="memorizer-tab-flashcards"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>3D-карточки ({cards.length})</span>
          </button>

          {phrases.length > 0 && (
            <>
              <button
                role="tab"
                aria-selected={mode === 'sprint'}
                onClick={() => setMode('sprint')}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                  mode === 'sprint'
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                    : 'text-slate-400 hover:text-white'
                }`}
                data-testid="memorizer-tab-sprint"
              >
                <Keyboard className="w-3.5 h-3.5" />
                <span>Набор фраз ({phrases.length})</span>
              </button>

              <button
                role="tab"
                aria-selected={mode === 'cloze'}
                onClick={() => setMode('cloze')}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                  mode === 'cloze'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                    : 'text-slate-400 hover:text-white'
                }`}
                data-testid="memorizer-tab-cloze"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Вспомни слово (Cloze)</span>
              </button>
            </>
          )}
        </div>

        {/* Mastery Summary Pills */}
        <div className="flex items-center gap-1.5 text-[11px] font-mono px-2">
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
            Знаю: {masteryCounts.known}/{cards.length}
          </span>
          {masteryCounts.learning > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-400/30">
              Учу: {masteryCounts.learning}
            </span>
          )}
        </div>
      </div>

      {/* MODE 1: 3D FLASHCARDS */}
      {mode === 'flashcards' && activeCard && (
        <div className="space-y-4 max-w-2xl mx-auto w-full" data-testid="memorizer-flashcards-panel">
          {/* Direction & Card Counter */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-slate-400">
              Карточка <strong className="text-white">{safeCardIndex + 1}</strong> / {cards.length}
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setDirection(d => (d === 'en-ru' ? 'ru-en' : 'en-ru'))
                  setIsFlipped(false)
                }}
                className="px-3 py-1 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] text-sky-300 border border-white/[0.09] transition flex items-center gap-1.5 cursor-pointer"
                data-testid="memorizer-direction-toggle"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>{direction === 'en-ru' ? 'EN → RU' : 'RU → EN'}</span>
              </button>

              {onSaveToPersonalVocab && (
                <button
                  onClick={() => handleSaveWord(activeCard)}
                  disabled={savingWordId === activeCard.id || isWordSaved(activeCard.word)}
                  className={`px-3 py-1 rounded-xl border text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer disabled:cursor-default ${
                    isWordSaved(activeCard.word)
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                      : 'bg-white/[0.04] hover:bg-sky-500/15 text-slate-200 hover:text-sky-200 border-white/[0.09]'
                  }`}
                  data-testid="memorizer-save-word-btn"
                >
                  {isWordSaved(activeCard.word) ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>В словаре</span>
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      <span>В мой словарь</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* 3D Flip Card */}
          <div
            className="flashcard-scene cursor-pointer select-none"
            onClick={() => setIsFlipped(f => !f)}
            role="button"
            tabIndex={0}
            aria-label="Перевернуть карточку"
            data-testid="memorizer-flashcard"
          >
            <div className={`flashcard-inner ${isFlipped ? 'is-flipped' : ''}`}>
              {/* FRONT FACE */}
              <div className="flashcard-face rounded-3xl bg-[radial-gradient(ellipse_110%_80%_at_50%_0%,rgba(56,189,248,0.16),rgba(9,13,22,0.98)_70%)] border border-sky-400/30 p-6 flex flex-col justify-between shadow-2xl shadow-black/70">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/[0.1] text-[10px] font-mono text-sky-300">
                    {activeCard.partOfSpeech} • {direction === 'en-ru' ? 'EN → RU' : 'RU → EN'}
                  </span>
                  <div className="flex items-center gap-2">
                    {activeCardStatus && (
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                          activeCardStatus === 'known'
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35'
                            : activeCardStatus === 'almost'
                              ? 'bg-amber-500/20 text-amber-300 border-amber-400/35'
                              : 'bg-rose-500/20 text-rose-300 border-rose-400/35'
                        }`}
                      >
                        {activeCardStatus === 'known'
                          ? '✓ Знаю'
                          : activeCardStatus === 'almost'
                            ? '≈ Почти'
                            : '● Ещё учу'}
                      </span>
                    )}
                    {direction === 'en-ru' && (
                      <button
                        onClick={e => {
                          e.stopPropagation()
                          soundService.speakText(activeCard.word, 0.9)
                        }}
                        className="p-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-300 transition cursor-pointer"
                        aria-label={`Озвучить ${activeCard.word}`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="text-center space-y-2 my-5" data-testid="memorizer-card-front">
                  {direction === 'en-ru' ? (
                    <>
                      <div className="text-2xl sm:text-3xl font-black font-mono text-white tracking-tight">
                        {activeCard.word}
                      </div>
                      {activeCard.phonetic && (
                        <div className="text-xs sm:text-sm font-mono text-sky-300/80">
                          {activeCard.phonetic}
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                        {activeCard.translation}
                      </div>
                      {activeCard.literalMeaning && (
                        <div className="text-xs text-slate-400">
                          Буквально: «{activeCard.literalMeaning}»
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono text-slate-400">
                  <RotateCw className="w-3.5 h-3.5 text-sky-400" />
                  <span>Клик или Space — перевернуть • 1 / 2 / 3 — оценить</span>
                </div>
              </div>

              {/* BACK FACE */}
              <div className="flashcard-face flashcard-face-back rounded-3xl bg-[radial-gradient(ellipse_110%_80%_at_50%_0%,rgba(168,85,247,0.18),rgba(9,13,22,0.98)_70%)] border border-purple-400/35 p-6 flex flex-col justify-between shadow-2xl shadow-black/70">
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-purple-300 font-bold">
                    {activeCard.word} {activeCard.phonetic}
                  </span>
                  <button
                    onClick={e => {
                      e.stopPropagation()
                      soundService.speakText(activeCard.contextEn || activeCard.word, 0.92)
                    }}
                    className="p-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-400/30 text-purple-200 transition cursor-pointer"
                    title="Озвучить контекст"
                    aria-label="Озвучить контекстный пример"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-center space-y-2.5 my-3" data-testid="memorizer-card-back">
                  <div className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                    {direction === 'en-ru' ? activeCard.translation : activeCard.word}
                  </div>
                  {activeCard.literalMeaning && (
                    <div className="text-[11px] text-purple-200/80">
                      Буквально: «{activeCard.literalMeaning}»
                    </div>
                  )}
                  <div className="p-3 rounded-xl bg-[#050810]/90 border border-white/[0.08] text-left space-y-0.5">
                    <div className="font-mono text-xs text-sky-200">{activeCard.contextEn}</div>
                    <div className="text-[11px] text-slate-400">{activeCard.contextRu}</div>
                    {activeCard.usageNote && (
                      <div className="text-[11px] text-purple-300/90 pt-1">{activeCard.usageNote}</div>
                    )}
                  </div>
                </div>

                <div className="text-center text-[10px] font-mono text-slate-400">
                  Оцените знание ниже или нажмите клавишу 1 / 2 / 3
                </div>
              </div>
            </div>
          </div>

          {/* Self-Rating Buttons (1 / 2 / 3) */}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              onClick={() => handleRateCard('learning')}
              className="py-2.5 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-400/35 text-xs font-mono font-bold transition cursor-pointer"
              data-testid="memorizer-rate-learning"
            >
              1 — Ещё учу
            </button>
            <button
              onClick={() => handleRateCard('almost')}
              className="py-2.5 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-400/35 text-xs font-mono font-bold transition cursor-pointer"
              data-testid="memorizer-rate-almost"
            >
              2 — Почти
            </button>
            <button
              onClick={() => handleRateCard('known')}
              className="py-2.5 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 text-xs font-mono font-bold transition cursor-pointer"
              data-testid="memorizer-rate-known"
            >
              3 — Знаю
            </button>
          </div>

          {/* Prev / Flip / Next */}
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={handlePrevCard}
              className="px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] text-slate-200 border border-white/[0.08] text-xs font-mono flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Назад</span>
            </button>
            <button
              onClick={() => setIsFlipped(f => !f)}
              className="px-4 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-400/30 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Перевернуть</span>
            </button>
            <button
              onClick={handleNextCard}
              className="px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] text-slate-200 border border-white/[0.08] text-xs font-mono flex items-center gap-1 cursor-pointer"
            >
              <span>Дальше</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* MODE 2: PHRASE SPRINT (3-7 WORD TOUCH TYPING) */}
      {mode === 'sprint' && activeSprint && (
        <div
          className="p-5 sm:p-6 rounded-3xl bg-[#090d16]/95 border border-white/[0.09] space-y-5 max-w-2xl mx-auto w-full shadow-xl"
          data-testid="memorizer-sprint-panel"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-slate-400">
              Фраза <strong className="text-white">{safeSprintIndex + 1}</strong> / {phrases.length} • Выполнено:{' '}
              <strong className="text-emerald-400">{sprintCompleted}</strong>
            </span>
            <div className="flex items-center gap-2">
              {sprintCombo > 0 && (
                <span
                  className="px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-400/35 flex items-center gap-1 font-bold"
                  data-testid="sprint-combo"
                >
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  <span>{sprintCombo}x</span>
                </span>
              )}
              <button
                onClick={() => soundService.speakText(activeSprint.phraseEn, 0.95)}
                className="p-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-400/30 cursor-pointer"
                aria-label="Озвучить фразу"
              >
                <Volume2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setSprintTyped('')}
                className="p-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] text-slate-300 border border-white/[0.08] cursor-pointer"
                aria-label="Сбросить фразу"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#050810] border border-white/[0.08] space-y-3">
            <div className="text-xs text-slate-400 flex items-center justify-between gap-2">
              <span>Перевод: «{activeSprint.phraseRu}»</span>
              <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-400/30 font-mono text-[10px]">
                Цель: {activeSprint.targetWord}
              </span>
            </div>

            <div
              className="font-mono text-xl sm:text-2xl tracking-wide leading-relaxed select-none"
              data-testid="sprint-phrase-display"
            >
              {(() => {
                const target = activeSprint.phraseEn.toLowerCase()
                const span = getTargetSpan(target, activeSprint.targetWord)
                return target.split('').map((char, idx) => {
                  const isTargetChar = idx >= span.start && idx < span.end
                  let cls = isTargetChar
                    ? 'text-amber-200/80 underline decoration-amber-400/40 underline-offset-4'
                    : 'text-slate-500'
                  if (idx < sprintTyped.length) {
                    if (sprintTyped[idx] === char) {
                      cls = isTargetChar
                        ? 'text-emerald-300 font-bold underline decoration-emerald-400 underline-offset-4'
                        : 'text-sky-400 font-semibold'
                    } else {
                      cls = 'text-rose-400 bg-rose-500/25 underline decoration-rose-500'
                    }
                  } else if (idx === sprintTyped.length) {
                    cls = 'text-white bg-sky-500/25 rounded px-0.5'
                  }
                  return (
                    <span key={idx} className={cls}>
                      {char === ' ' && idx < sprintTyped.length && sprintTyped[idx] !== ' ' ? '␣' : char}
                    </span>
                  )
                })
              })()}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Печатайте прямо на клавиатуре • Backspace стирает опечатку</span>
            <button
              onClick={() => {
                setSprintTyped('')
                setSprintIndex(i => (i + 1) % phrases.length)
              }}
              className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] text-slate-200 border border-white/[0.08] cursor-pointer"
            >
              Следующая →
            </button>
          </div>
        </div>
      )}

      {/* MODE 3: CLOZE RECALL */}
      {mode === 'cloze' && activeCloze && (
        <div
          className="p-5 sm:p-6 rounded-3xl bg-[#090d16]/95 border border-white/[0.09] space-y-5 max-w-2xl mx-auto w-full shadow-xl"
          data-testid="memorizer-cloze-panel"
        >
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">
              Пропуск <strong className="text-white">{safeClozeIndex + 1}</strong> / {phrases.length}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
              Вспомнил: {clozeSolvedCount}
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-[#050810] border border-white/[0.08] space-y-2.5">
            <div className="font-mono text-lg sm:text-xl text-white leading-relaxed" data-testid="cloze-sentence">
              {renderClozeSentence(activeCloze)}
            </div>
            <div className="text-xs text-slate-400">«{activeCloze.phraseRu}»</div>
          </div>

          <form onSubmit={handleClozeSubmit} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={clozeInput}
                onChange={e => {
                  setClozeInput(e.target.value)
                  if (clozeFeedback === 'wrong') setClozeFeedback('idle')
                }}
                placeholder="Впишите пропущенное слово или фразу..."
                aria-label="Пропущенное слово"
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#050810] border border-white/[0.1] text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                data-testid="cloze-input"
              />
              <button
                type="button"
                onClick={handleClozeHint}
                className="px-3.5 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-400/35 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                data-testid="cloze-hint-btn"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Подсказка</span>
              </button>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-xs cursor-pointer"
                data-testid="cloze-submit-btn"
              >
                Проверить
              </button>
            </div>
          </form>

          {clozeFeedback === 'correct' && (
            <div
              className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-between gap-3 animate-fade-in"
              data-testid="cloze-feedback-correct"
            >
              <div className="flex items-center gap-2 text-xs text-emerald-200 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Точно! Полная фраза: «{activeCloze.phraseEn}»</span>
              </div>
              <button
                onClick={handleClozeNext}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
                data-testid="cloze-next-btn"
              >
                Дальше →
              </button>
            </div>
          )}

          {clozeFeedback === 'wrong' && (
            <div
              className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-400/35 flex items-center justify-between gap-3 animate-fade-in"
              data-testid="cloze-feedback-wrong"
            >
              <div className="flex items-center gap-2 text-xs text-rose-200">
                <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>Попробуйте ещё раз или нажмите «Подсказка».</span>
              </div>
              <button
                onClick={() => setClozeInput(activeCloze.targetWord)}
                className="px-3 py-1 rounded-lg bg-white/[0.06] text-slate-200 text-xs font-mono cursor-pointer shrink-0"
              >
                Показать ответ
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
