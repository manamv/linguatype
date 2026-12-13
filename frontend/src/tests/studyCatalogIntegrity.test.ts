import fs from 'node:fs'
import path from 'node:path'
import { describe, it, expect, vi, afterEach } from 'vitest'
import studyCatalogRaw from '../data/study-catalog.json'
import type { StudyCatalog } from '../types'
import { QUIZ_BANKS } from '../data/quizBanks'
import { api } from '../services/api'

const CATALOG = studyCatalogRaw as StudyCatalog

const EXPECTED_LEXICAL_IDS = [
  'vocab-daily-home',
  'vocab-food-health',
  'vocab-travel-airport',
  'vocab-sports-fitness',
  'vocab-work-meetings',
  'vocab-emotions-mindset',
  'ef-1b-family-personality',
  'ef-2a-money',
  'ef-2b-strong-adjectives',
  'ef-3a-transport',
  'ef-3b-dependent-prepositions',
  'ef-4a-phone-language',
  'ef-4b-ed-ing-adjectives',
  'ef-5b-relationships'
]

const EXPECTED_EF_GRAMMAR_IDS = [
  'ef-1a-present-state',
  'ef-2b-pres-perf-cont',
  'ef-3a-comparatives',
  'ef-4a-obligation-modals',
  'ef-4b-ability-modals',
  'ef-5a-narrative-tenses',
  'ef-5b-used-to-habits'
]

describe('Study Catalog v1.2.0 Integrity & Backend/Frontend JSON Parity', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('contains all 37 topics (23 grammar + 14 lexical, incl. English File Units 1-5) with valid CEFR codes and rel-clauses', () => {
    expect(CATALOG.version).toBe('1.2.0')
    expect(CATALOG.topics.length).toBe(37)

    const grammarTopics = CATALOG.topics.filter(t => t.category === 'grammar')
    const vocabTopics = CATALOG.topics.filter(t => t.category === 'vocabulary')
    expect(grammarTopics.length).toBe(23)
    expect(vocabTopics.length).toBe(14)

    const ids = new Set(CATALOG.topics.map(t => t.id))
    expect(ids.size).toBe(37)
    expect(ids.has('rel-clauses')).toBe(true)
    for (const lexId of EXPECTED_LEXICAL_IDS) {
      expect(ids.has(lexId)).toBe(true)
    }
    for (const efGramId of EXPECTED_EF_GRAMMAR_IDS) {
      expect(ids.has(efGramId)).toBe(true)
    }

    const codes = new Set<string>()
    for (const topic of CATALOG.topics) {
      expect(topic.code).toMatch(/^(A1|A2|B1|B2|C1)\.\d+$/)
      expect(topic.code.startsWith(`${topic.level}.`)).toBe(true)
      expect(codes.has(topic.code)).toBe(false)
      codes.add(topic.code)

      expect(topic.sentences.length).toBeGreaterThanOrEqual(2)
      for (const s of topic.sentences) {
        expect(s.english).toMatch(/^[a-z0-9 ]+$/)
        expect(s.russian.trim().length).toBeGreaterThan(0)
        expect(s.grammarTip.trim().length).toBeGreaterThan(0)
      }
    }
  })

  it('provides 100% coverage of Guides, Cheat Sheets, Vocab Packs (words + 3-7 word phrases), and Quiz Banks for all 22 topics', () => {
    const seenWordIds = new Set<string>()

    for (const topic of CATALOG.topics) {
      const study = CATALOG.topicStudies[topic.id]
      expect(study, `Missing study for ${topic.id}`).toBeDefined()
      expect(study.topicId).toBe(topic.id)

      // TopicGuide
      expect(study.guide.summary.trim().length).toBeGreaterThan(20)
      expect(study.guide.whenToUse.length).toBeGreaterThanOrEqual(2)
      expect(study.guide.structure.length).toBeGreaterThanOrEqual(3)
      expect(study.guide.examples.length).toBeGreaterThanOrEqual(4)
      expect(study.guide.commonMistakes.length).toBeGreaterThanOrEqual(2)
      expect(study.guide.proTip.trim().length).toBeGreaterThan(15)

      // TopicCheatSheet
      expect(study.cheatSheet.oneLiner.trim().length).toBeGreaterThan(15)
      expect(study.cheatSheet.formulas.length).toBeGreaterThanOrEqual(3)
      expect(study.cheatSheet.signalWords.length).toBeGreaterThanOrEqual(5)
      expect(study.cheatSheet.miniExamples.length).toBeGreaterThanOrEqual(3)
      expect(study.cheatSheet.watchOut.trim().length).toBeGreaterThan(10)
      expect(study.cheatSheet.confusionTags.length).toBeGreaterThanOrEqual(1)

      // TopicVocabPack
      expect(study.vocabPack.words.length).toBeGreaterThanOrEqual(8)
      expect(study.vocabPack.words.length).toBeLessThanOrEqual(10)
      for (const w of study.vocabPack.words) {
        expect(seenWordIds.has(w.id)).toBe(false)
        seenWordIds.add(w.id)
        expect(w.word.trim().length).toBeGreaterThan(0)
        expect(w.translation.trim().length).toBeGreaterThan(0)
        expect(w.contextEn.trim().length).toBeGreaterThan(0)
        expect(w.contextRu.trim().length).toBeGreaterThan(0)
      }

      expect(study.vocabPack.phrases.length).toBeGreaterThanOrEqual(6)
      expect(study.vocabPack.phrases.length).toBeLessThanOrEqual(8)
      for (const p of study.vocabPack.phrases) {
        expect(p.phraseEn).toMatch(/^[a-z0-9 ]+$/)
        const wordCount = p.phraseEn.trim().split(/\s+/).length
        expect(wordCount).toBeGreaterThanOrEqual(3)
        expect(wordCount).toBeLessThanOrEqual(7)
        expect(p.phraseEn.toLowerCase()).toContain(p.targetWord.toLowerCase())
      }

      // QuizBank coverage
      const quiz = QUIZ_BANKS[topic.id]
      expect(quiz, `Missing quiz bank for ${topic.id}`).toBeDefined()
      expect(quiz.length).toBeGreaterThanOrEqual(4)
      for (const q of quiz) {
        expect(q.options.length).toBe(4)
        expect(q.correctIndex).toBeGreaterThanOrEqual(0)
        expect(q.correctIndex).toBeLessThan(4)
      }
    }
  })

  it('contains 8 thematic expression packs (72 expressions, incl. Writing & Speaking Part 2) with valid Cloze/Sprint phrases', () => {
    expect(CATALOG.expressionPacks.length).toBe(8)
    let totalExpressions = 0

    for (const pack of CATALOG.expressionPacks) {
      expect(pack.expressions.length).toBeGreaterThanOrEqual(8)
      totalExpressions += pack.expressions.length
      for (const expr of pack.expressions) {
        expect(expr.expression.trim().length).toBeGreaterThan(0)
        expect(expr.translation.trim().length).toBeGreaterThan(0)
        expect(expr.literalMeaning.trim().length).toBeGreaterThan(0)
        expect(expr.phraseEn).toMatch(/^[a-z0-9 ]+$/)
        expect(expr.phraseEn.toLowerCase()).toContain(expr.targetWord.toLowerCase())
      }
    }

    expect(totalExpressions).toBe(72)
  })

  it('keeps frontend and backend canonical study-catalog.json byte-for-byte identical when monorepo is present', () => {
    const backendJsonPath = path.resolve(process.cwd(), '../backend/Data/study-catalog.json')
    const frontendJsonPath = path.resolve(process.cwd(), 'src/data/study-catalog.json')
    if (!fs.existsSync(backendJsonPath)) {
      return
    }
    const backendContent = fs.readFileSync(backendJsonPath, 'utf-8')
    const frontendContent = fs.readFileSync(frontendJsonPath, 'utf-8')
    expect(frontendContent).toBe(backendContent)
  })

  it('provides all 37 topics (including rel-clauses, lexical & English File B1 topics) in offline API fallback', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Offline'))

    const topics = await api.getTopics()
    expect(topics.length).toBe(37)
    expect(topics.some(t => t.id === 'rel-clauses')).toBe(true)
    expect(topics.some(t => t.id === 'vocab-sports-fitness')).toBe(true)
    expect(topics.some(t => t.id === 'ef-5a-narrative-tenses')).toBe(true)
    expect(topics.some(t => t.id === 'ef-2a-money')).toBe(true)

    const relLesson = await api.getLesson('rel-clauses')
    expect(relLesson.id).toBe('rel-clauses')
    expect(relLesson.sentences.length).toBe(2)

    const sportsLesson = await api.getLesson('vocab-sports-fitness')
    expect(sportsLesson.id).toBe('vocab-sports-fitness')
    expect(sportsLesson.category).toBe('vocabulary')
  })
})
