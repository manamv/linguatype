import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { App } from '../App'
import { TopicSelector } from '../components/grammar/TopicSelector'
import { TopicQuizView } from '../components/grammar/TopicQuizView'
import { TopicGuideModal } from '../components/study/TopicGuideModal'
import { CheatSheetsView } from '../components/study/CheatSheetsView'
import { VocabularyView } from '../components/vocabulary/VocabularyView'
import { api, CANONICAL_STUDY_CATALOG } from '../services/api'
import { studyProgressService } from '../services/studyProgress'

describe('v1.2.0 Study Features: Guides, Cheat Sheets, Alt+H Drawer & Vocab Memorizer', () => {
  beforeEach(() => {
    window.localStorage.clear()
    studyProgressService.resetCache()
    vi.restoreAllMocks()
  })

  it('TopicSelector: filters by category (Grammar/Vocabulary), preserves 1-click card open, and triggers Guide/CheatSheet/Vocab with stopPropagation', () => {
    const onSelectTopic = vi.fn()
    const onOpenGuide = vi.fn()
    const onOpenCheatSheet = vi.fn()
    const onOpenVocabStudy = vi.fn()

    const topics = CANONICAL_STUDY_CATALOG.topics.map(t => ({
      id: t.id,
      code: t.code,
      category: t.category,
      title: t.title,
      level: t.level,
      description: t.description,
      sentenceCount: t.sentences.length
    }))

    render(
      <TopicSelector
        topics={topics}
        onSelectTopic={onSelectTopic}
        onSelectAdaptive={vi.fn()}
        catalog={CANONICAL_STUDY_CATALOG}
        onOpenGuide={onOpenGuide}
        onOpenCheatSheet={onOpenCheatSheet}
        onOpenVocabStudy={onOpenVocabStudy}
      />
    )

    // Filter to Vocabulary only -> 6 lexical topics visible, grammar hidden
    fireEvent.click(screen.getByTestId('category-filter-vocabulary'))
    expect(screen.getByTestId('topic-card-vocab-sports-fitness')).toBeInTheDocument()
    expect(screen.queryByTestId('topic-card-pres-perf')).not.toBeInTheDocument()

    // Quick buttons must NOT trigger onSelectTopic (stopPropagation)
    fireEvent.click(screen.getByTestId('topic-guide-btn-vocab-sports-fitness'))
    expect(onOpenGuide).toHaveBeenCalledWith('vocab-sports-fitness')
    expect(onSelectTopic).not.toHaveBeenCalled()

    fireEvent.click(screen.getByTestId('topic-cheatsheet-btn-vocab-sports-fitness'))
    expect(onOpenCheatSheet).toHaveBeenCalledWith('vocab-sports-fitness')
    expect(onSelectTopic).not.toHaveBeenCalled()

    fireEvent.click(screen.getByTestId('topic-vocab-btn-vocab-sports-fitness'))
    expect(onOpenVocabStudy).toHaveBeenCalledWith('vocab-sports-fitness')
    expect(onSelectTopic).not.toHaveBeenCalled()

    // Clicking the card itself opens TypingEngine immediately
    fireEvent.click(screen.getByTestId('topic-card-vocab-sports-fitness'))
    expect(onSelectTopic).toHaveBeenCalledWith('vocab-sports-fitness')
  })

  it('App + TypingEngine: opens CheatSheetDrawer via button and Alt+H, enforces Esc priority, supports Pin mode, and preserves typed progress', async () => {
    const mockTopics = CANONICAL_STUDY_CATALOG.topics.map(t => ({
      id: t.id,
      code: t.code,
      category: t.category,
      title: t.title,
      level: t.level,
      description: t.description,
      sentenceCount: t.sentences.length
    }))

    vi.spyOn(api, 'getTopics').mockResolvedValue(mockTopics)
    vi.spyOn(api, 'getLesson').mockResolvedValue({
      id: 'pres-perf',
      code: 'B1.1',
      category: 'grammar',
      title: 'present perfect vs past simple',
      level: 'B1',
      description: 'Test',
      sentences: [
        {
          id: 's1',
          english: 'she has already finished',
          russian: 'она уже закончила',
          grammarTip: 'already -> present perfect'
        }
      ]
    })
    vi.spyOn(api, 'getVocabulary').mockResolvedValue([])
    vi.spyOn(api, 'getStatsSummary').mockResolvedValue({
      totalSessions: 1,
      avgWpm: 65,
      avgAccuracy: 98,
      totalErrors: 0,
      weakKeysFrequency: {}
    })
    vi.spyOn(api, 'getStudyCatalog').mockResolvedValue(CANONICAL_STUDY_CATALOG)

    render(<App />)

    // Open topic into TypingEngine
    const card = await screen.findByTestId('topic-card-pres-perf')
    fireEvent.click(card)
    await screen.findByTestId('typing-engine')

    // Type 's', 'h' -> progress started
    fireEvent.keyDown(window, { key: 's' })
    fireEvent.keyDown(window, { key: 'h' })
    expect(screen.getByTestId('current-char')).toHaveTextContent('e')

    // Open CheatSheetDrawer via Alt+H hotkey
    fireEvent.keyDown(window, { key: 'h', altKey: true })
    expect(await screen.findByTestId('cheatsheet-drawer')).toBeInTheDocument()
    expect(screen.getByTestId('cheatsheet-backdrop')).toBeInTheDocument()

    // Progress must NOT be reset
    expect(screen.getByTestId('current-char')).toHaveTextContent('e')

    // Esc priority: first Esc closes CheatSheetDrawer WITHOUT pausing TypingEngine
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByTestId('cheatsheet-drawer')).not.toBeInTheDocument()
    expect(screen.queryByTestId('pause-overlay')).not.toBeInTheDocument()

    // Second Esc pauses TypingEngine normally
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.getByTestId('pause-overlay')).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByTestId('pause-overlay')).not.toBeInTheDocument()

    // Open via header button, toggle Pin mode ("Закрепить сбоку") -> backdrop disappears and typing works!
    fireEvent.click(screen.getByTestId('typing-cheatsheet-btn'))
    expect(screen.getByTestId('cheatsheet-drawer')).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('cheatsheet-pin-btn'))
    expect(screen.queryByTestId('cheatsheet-backdrop')).not.toBeInTheDocument()

    // Star as favorite -> persists to localStorage
    fireEvent.click(screen.getByTestId('cheatsheet-favorite-btn'))
    expect(studyProgressService.isFavoriteCheatSheet('pres-perf')).toBe(true)

    // Typing continues while drawer is pinned on the side! ('e' + ' ' advances to 'h' in "has")
    fireEvent.keyDown(window, { key: 'e' })
    fireEvent.keyDown(window, { key: ' ' })
    expect(screen.getByTestId('current-char')).toHaveTextContent('h')
  })

  it('TopicQuizView: displays Cheat Sheet button and opens drawer via click and Alt+H', () => {
    const onOpenCheatSheet = vi.fn()
    render(
      <TopicQuizView
        lesson={{
          id: 'vocab-sports-fitness',
          title: 'sports training and active lifestyle',
          level: 'B1',
          description: 'Test',
          sentences: []
        }}
        onComplete={vi.fn()}
        onSkip={vi.fn()}
        onOpenCheatSheet={onOpenCheatSheet}
      />
    )

    fireEvent.click(screen.getByTestId('quiz-cheatsheet-btn'))
    expect(onOpenCheatSheet).toHaveBeenCalledTimes(1)

    fireEvent.keyDown(window, { key: 'h', altKey: true })
    expect(onOpenCheatSheet).toHaveBeenCalledTimes(2)
  })

  it('TopicGuideModal: renders full guide sections and triggers footer actions', () => {
    const onOpenCheatSheet = vi.fn()
    const onOpenVocabStudy = vi.fn()
    const onStartTyping = vi.fn()
    const rawTopic = CANONICAL_STUDY_CATALOG.topics.find(t => t.id === 'vocab-sports-fitness')!

    render(
      <TopicGuideModal
        isOpen={true}
        topic={{
          id: rawTopic.id,
          code: rawTopic.code,
          category: rawTopic.category,
          title: rawTopic.title,
          level: rawTopic.level,
          description: rawTopic.description,
          sentenceCount: rawTopic.sentences.length
        }}
        study={CANONICAL_STUDY_CATALOG.topicStudies[rawTopic.id]}
        onClose={vi.fn()}
        onOpenCheatSheet={onOpenCheatSheet}
        onOpenVocabStudy={onOpenVocabStudy}
        onStartTyping={onStartTyping}
      />
    )

    expect(screen.getByTestId('topic-guide-modal')).toBeInTheDocument()
    expect(screen.getByText(/Суть за 15 секунд/i)).toBeInTheDocument()
    expect(screen.getByText(/Частые ошибки и как правильно/i)).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('guide-open-cheatsheet-btn'))
    expect(onOpenCheatSheet).toHaveBeenCalledWith('vocab-sports-fitness')

    fireEvent.click(screen.getByTestId('guide-open-vocab-btn'))
    expect(onOpenVocabStudy).toHaveBeenCalledWith('vocab-sports-fitness')

    fireEvent.click(screen.getByTestId('guide-start-typing-btn'))
    expect(onStartTyping).toHaveBeenCalledWith('vocab-sports-fitness')
  })

  it('CheatSheetsView: supports instant search (yet, play vs do, workout, had v3), confusion chips, favorites filter, and print button', () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => undefined)
    const topics = CANONICAL_STUDY_CATALOG.topics.map(t => ({
      id: t.id,
      code: t.code,
      category: t.category,
      title: t.title,
      level: t.level,
      description: t.description,
      sentenceCount: t.sentences.length
    }))

    render(
      <CheatSheetsView
        topics={topics}
        catalog={CANONICAL_STUDY_CATALOG}
        onOpenGuide={vi.fn()}
        onOpenVocabStudy={vi.fn()}
        onStartTyping={vi.fn()}
        onOpenExpressionPack={vi.fn()}
      />
    )

    expect(screen.getByTestId('cheatsheets-view')).toBeInTheDocument()
    expect(screen.getByTestId('cheatsheet-card-pres-perf')).toBeInTheDocument()
    expect(screen.getByTestId('cheatsheet-card-vocab-sports-fitness')).toBeInTheDocument()

    const search = screen.getByTestId('cheatsheets-search-input')

    // Search "yet" -> pres-perf
    fireEvent.change(search, { target: { value: 'yet' } })
    expect(screen.getByTestId('cheatsheet-card-pres-perf')).toBeInTheDocument()
    expect(screen.queryByTestId('cheatsheet-card-vocab-sports-fitness')).not.toBeInTheDocument()

    // Search "play vs do" -> vocab-sports-fitness
    fireEvent.change(search, { target: { value: 'play vs do' } })
    expect(screen.getByTestId('cheatsheet-card-vocab-sports-fitness')).toBeInTheDocument()

    // Search "had v3" -> cond-2 / c1-mixed-cond
    fireEvent.change(search, { target: { value: 'had v3' } })
    expect(screen.getByTestId('cheatsheet-card-cond-2')).toBeInTheDocument()

    // Confusion chip "in / on / at" -> a2-prepositions
    fireEvent.click(screen.getByTestId('confusion-chip-in-on-at'))
    expect(screen.getByTestId('cheatsheet-card-a2-prepositions')).toBeInTheDocument()

    // Clear search, star a2-prepositions, filter by favorites
    fireEvent.click(screen.getByTestId('cheatsheets-clear-search'))
    fireEvent.click(screen.getByTestId('cheatsheet-star-a2-prepositions'))
    fireEvent.click(screen.getByTestId('cheatsheets-cat-favorites'))
    expect(screen.getByTestId('cheatsheet-card-a2-prepositions')).toBeInTheDocument()
    expect(screen.queryByTestId('cheatsheet-card-pres-perf')).not.toBeInTheDocument()

    // Print / PDF
    fireEvent.click(screen.getByTestId('cheatsheets-print-btn'))
    expect(printSpy).toHaveBeenCalledTimes(1)
  })

  it('VocabularyView + VocabMemorizer: supports Topic Words (EN->RU / RU->EN flashcards, 1/2/3 ratings, Phrase Sprint, Cloze Recall) and Common Expressions with smart review pack', async () => {
    const onAddWord = vi.fn().mockResolvedValue(undefined)

    render(
      <VocabularyView
        words={[]}
        onAddWord={onAddWord}
        onDeleteWord={vi.fn()}
        onStartVocabularyPractice={vi.fn()}
        catalog={CANONICAL_STUDY_CATALOG}
      />
    )

    // Default sub-tab is "Мой словарь" (backward compatible)
    expect(screen.getByTestId('add-word-form')).toBeInTheDocument()

    // Switch to "Слова по темам"
    fireEvent.click(screen.getByTestId('vocab-subtab-topics'))
    expect(screen.getByTestId('vocab-topics-panel')).toBeInTheDocument()

    // Select Sports topic (B1.6)
    fireEvent.click(screen.getByTestId('vocab-topic-item-vocab-sports-fitness'))
    expect(screen.getByTestId('memorizer-card-front')).toHaveTextContent('workout')

    // Toggle direction EN -> RU to RU -> EN
    fireEvent.click(screen.getByTestId('memorizer-direction-toggle'))
    expect(screen.getByTestId('memorizer-direction-toggle')).toHaveTextContent('RU → EN')
    expect(screen.getByTestId('memorizer-card-front')).toHaveTextContent('тренировка')

    // Save word to personal vocabulary in 1 click
    fireEvent.click(screen.getByTestId('memorizer-save-word-btn'))
    await waitFor(() => {
      expect(onAddWord).toHaveBeenCalledWith(
        expect.objectContaining({ word: 'workout', translation: 'тренировка' })
      )
    })

    // Rate first card as "1 — Ещё учу" (learning) and second card as "3 — Знаю" (known)
    fireEvent.click(screen.getByTestId('memorizer-rate-learning'))
    expect(studyProgressService.getWordStatus('vocab-sports-fitness-w1')).toBe('learning')

    fireEvent.click(screen.getByTestId('memorizer-rate-known'))
    expect(studyProgressService.getWordStatus('vocab-sports-fitness-w2')).toBe('known')

    // Verify persistence in localStorage under linguatype_study_progress_v1
    const rawSaved = window.localStorage.getItem('linguatype_study_progress_v1')
    expect(rawSaved).toContain('vocab-sports-fitness-w1')

    // Switch to Phrase Sprint mode and type characters
    fireEvent.click(screen.getByTestId('memorizer-tab-sprint'))
    expect(screen.getByTestId('memorizer-sprint-panel')).toBeInTheDocument()
    const firstPhrase = CANONICAL_STUDY_CATALOG.topicStudies['vocab-sports-fitness'].vocabPack.phrases[0].phraseEn
    fireEvent.keyDown(window, { key: firstPhrase[0] })
    fireEvent.keyDown(window, { key: firstPhrase[1] })
    expect(screen.getByTestId('sprint-combo')).toHaveTextContent('2x')

    // Switch to Cloze Recall mode, use hint, and submit correct answer
    fireEvent.click(screen.getByTestId('memorizer-tab-cloze'))
    expect(screen.getByTestId('memorizer-cloze-panel')).toBeInTheDocument()
    const firstTarget = CANONICAL_STUDY_CATALOG.topicStudies['vocab-sports-fitness'].vocabPack.phrases[0].targetWord
    fireEvent.click(screen.getByTestId('cloze-hint-btn'))
    expect((screen.getByTestId('cloze-input') as HTMLInputElement).value).toBe(firstTarget[0])

    fireEvent.change(screen.getByTestId('cloze-input'), { target: { value: firstTarget } })
    fireEvent.click(screen.getByTestId('cloze-submit-btn'))
    expect(screen.getByTestId('cloze-feedback-correct')).toBeInTheDocument()

    // Switch to "Частые выражения" sub-tab -> verify 6 packs + auto-pack "Повторить сложное" has our 'learning' word!
    fireEvent.click(screen.getByTestId('vocab-subtab-expressions'))
    expect(screen.getByTestId('vocab-expressions-panel')).toBeInTheDocument()
    expect(screen.getByTestId('expr-pack-expr-connectors')).toBeInTheDocument()
    expect(screen.getByTestId('expr-pack-expr-collocations')).toBeInTheDocument()

    const smartPackBtn = screen.getByTestId('expr-pack-smart-review')
    expect(smartPackBtn).toHaveTextContent('1 слов')
    fireEvent.click(smartPackBtn)
    expect(screen.getByTestId('memorizer-card-front')).toHaveTextContent('workout')
  })
})
