import React, { useEffect, useMemo } from 'react'
import { X, GraduationCap } from 'lucide-react'
import type { GrammarTopic, TopicStudy, MemorizerCardItem } from '../../types'
import { Badge } from '../ui/Badge'
import { VocabMemorizer } from './VocabMemorizer'

interface VocabStudyModalProps {
  isOpen: boolean
  topic: GrammarTopic | null
  study: TopicStudy | null
  savedWords: string[]
  onClose: () => void
  onSaveToPersonalVocab: (word: {
    word: string
    translation: string
    phonetic?: string
    partOfSpeech?: string
  }) => Promise<void>
  onOpenCheatSheet: (topicId: string) => void
  onOpenGuide: (topicId: string) => void
}

export const VocabStudyModal: React.FC<VocabStudyModalProps> = ({
  isOpen,
  topic,
  study,
  savedWords,
  onClose,
  onSaveToPersonalVocab,
  onOpenCheatSheet,
  onOpenGuide
}) => {
  useEffect(() => {
    if (!isOpen || !topic) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.altKey && (e.key.toLowerCase() === 'h' || e.code === 'KeyH')) {
        e.preventDefault()
        onOpenCheatSheet(topic.id)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, topic, onClose, onOpenCheatSheet])

  const cards: MemorizerCardItem[] = useMemo(() => {
    if (!study) return []
    return study.vocabPack.words.map(w => ({
      id: w.id,
      word: w.word,
      translation: w.translation,
      phonetic: w.phonetic,
      partOfSpeech: w.partOfSpeech,
      contextEn: w.contextEn,
      contextRu: w.contextRu
    }))
  }, [study])

  if (!isOpen || !topic || !study) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vocab-study-modal-title"
      data-testid="vocab-study-modal"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl bg-[#090d16] border border-white/[0.12] shadow-2xl shadow-black/90 overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-white/[0.08] bg-[#070b14] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-400/30 text-purple-300 flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {topic.code && (
                  <span className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/[0.1] text-[10px] font-mono font-bold text-slate-200">
                    {topic.code}
                  </span>
                )}
                <Badge variant="purple">{topic.level}</Badge>
                <span className="text-[11px] font-mono text-slate-400">Тренажёр слов темы</span>
              </div>
              <h2
                id="vocab-study-modal-title"
                className="text-base sm:text-lg font-extrabold text-white capitalize truncate"
              >
                {topic.title}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] text-slate-400 hover:text-white border border-white/[0.08] transition cursor-pointer shrink-0"
            aria-label="Закрыть тренажёр слов"
            data-testid="vocab-study-close-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <VocabMemorizer
            title={topic.title}
            subtitle={topic.description}
            cards={cards}
            phrases={study.vocabPack.phrases}
            savedWords={savedWords}
            onSaveToPersonalVocab={onSaveToPersonalVocab}
            onOpenCheatSheet={() => onOpenCheatSheet(topic.id)}
            onOpenGuide={() => onOpenGuide(topic.id)}
          />
        </div>
      </div>
    </div>
  )
}
