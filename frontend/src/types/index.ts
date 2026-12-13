export type TopicCategory = 'grammar' | 'vocabulary'

export interface GrammarTopic {
  id: string
  code?: string
  category?: TopicCategory
  title: string
  level: string
  description: string
  sentenceCount: number
}

export interface SentenceItem {
  id: string
  english: string
  russian: string
  grammarTip: string
}

export interface LessonData {
  id: string
  code?: string
  category?: TopicCategory
  title: string
  level: string
  description: string
  sentences: SentenceItem[]
}

export interface SessionStats {
  topicId: string
  wpm: number
  accuracy: number
  errors: number
  durationSeconds: number
  weakKeys: string[]
}

export interface UserStatsSummary {
  totalSessions: number
  avgWpm: number
  avgAccuracy: number
  totalErrors: number
  weakKeysFrequency: Record<string, number>
}

export interface VocabularyWord {
  id: string
  word: string
  translation: string
  phonetic: string
  partOfSpeech: string
  mistakeCount: number
  audioUrl?: string
}

export interface LeaderboardEntry {
  id: string
  userName: string
  wpm: number
  accuracy: number
  topicTitle: string
  level: string
  timestamp: string
}

export type FingerType = 
  | 'pinky-l' 
  | 'ring-l' 
  | 'mid-l' 
  | 'index-l' 
  | 'index-r' 
  | 'mid-r' 
  | 'ring-r' 
  | 'pinky-r' 
  | 'thumb'

export interface SubtitleWord {
  word: string
  start: number
  end: number
}

export interface MusicSubtitleLine {
  id: number
  startSeconds: number
  endSeconds: number
  textEn: string
  textRu: string
  words?: SubtitleWord[]
}

export interface GrammarBreakdownItem {
  ruleTitle: string
  lyricQuote: string
  explanation: string
  grammarTag: string
}

export interface MusicLesson {
  id: string
  title: string
  artist: string
  level: string
  videoUrl: string
  thumbnailUrl: string
  grammarFocus: string
  subtitles: MusicSubtitleLine[]
  grammarBreakdown: GrammarBreakdownItem[]
  typingSentences: SentenceItem[]
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  category: 'speed' | 'accuracy' | 'grammar' | 'special'
  unlocked: boolean
  unlockedAt?: string
  progress?: number
  maxProgress?: number
}

// ----------------- STUDY CATALOG v1.2.0 -----------------

export interface GuideStructureItem {
  label: string
  formula: string
  note: string
}

export interface GuideExampleItem {
  en: string
  ru: string
  highlight: string
  note: string
}

export interface GuideMistakeItem {
  wrong: string
  right: string
  why: string
}

export interface TopicGuide {
  summary: string
  whenToUse: string[]
  structure: GuideStructureItem[]
  examples: GuideExampleItem[]
  commonMistakes: GuideMistakeItem[]
  proTip: string
}

export interface CheatFormulaItem {
  tag: string
  pattern: string
}

export interface CheatMiniExample {
  en: string
  ru: string
}

export interface TopicCheatSheet {
  oneLiner: string
  formulas: CheatFormulaItem[]
  signalWords: string[]
  miniExamples: CheatMiniExample[]
  watchOut: string
  confusionTags: string[]
}

export interface TopicVocabWord {
  id: string
  word: string
  translation: string
  phonetic: string
  partOfSpeech: string
  contextEn: string
  contextRu: string
}

export interface TopicVocabPhrase {
  id: string
  phraseEn: string
  phraseRu: string
  targetWord: string
}

export interface TopicVocabPack {
  words: TopicVocabWord[]
  phrases: TopicVocabPhrase[]
}

export interface TopicStudy {
  topicId: string
  guide: TopicGuide
  cheatSheet: TopicCheatSheet
  vocabPack: TopicVocabPack
}

export interface ExpressionItem {
  id: string
  expression: string
  translation: string
  literalMeaning: string
  phonetic: string
  usageNote: string
  phraseEn: string
  phraseRu: string
  targetWord: string
}

export interface ExpressionPack {
  id: string
  title: string
  subtitle: string
  level: string
  icon: string
  cheatSummary: string
  expressions: ExpressionItem[]
}

export interface StudyCatalogTopic {
  id: string
  code: string
  category: TopicCategory
  title: string
  level: string
  description: string
  sentences: SentenceItem[]
}

export interface StudyCatalog {
  version: string
  topics: StudyCatalogTopic[]
  topicStudies: Record<string, TopicStudy>
  expressionPacks: ExpressionPack[]
}

export type WordMasteryStatus = 'learning' | 'almost' | 'known'

export interface MemorizerCardItem {
  id: string
  word: string
  translation: string
  phonetic: string
  partOfSpeech: string
  contextEn: string
  contextRu: string
  literalMeaning?: string
  usageNote?: string
}

export interface MemorizerPhraseItem {
  id: string
  phraseEn: string
  phraseRu: string
  targetWord: string
}
