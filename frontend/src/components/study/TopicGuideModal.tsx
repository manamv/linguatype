import React, { useEffect } from 'react'
import {
  X,
  BookOpen,
  Volume2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Lightbulb,
  FileText,
  GraduationCap,
  Keyboard,
  Sparkles
} from 'lucide-react'
import type { GrammarTopic, TopicStudy } from '../../types'
import { Badge } from '../ui/Badge'
import { soundService } from '../../services/sound'

interface TopicGuideModalProps {
  isOpen: boolean
  topic: GrammarTopic | null
  study: TopicStudy | null
  onClose: () => void
  onOpenCheatSheet: (topicId: string) => void
  onOpenVocabStudy: (topicId: string) => void
  onStartTyping: (topicId: string) => void
}

function renderHighlightedExample(sentence: string, highlight: string): React.ReactNode {
  if (!highlight?.trim()) return sentence
  const parts = highlight
    .split('...')
    .map(p => p.trim())
    .filter(Boolean)
  if (parts.length === 0) return sentence

  const escaped = parts.map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi')
  const segments = sentence.split(regex)

  return segments.map((seg, idx) => {
    const isMatch = parts.some(p => p.toLowerCase() === seg.toLowerCase())
    if (isMatch) {
      return (
        <mark
          key={idx}
          className="px-1.5 py-0.5 rounded-md bg-sky-500/20 text-sky-200 border border-sky-400/35 font-semibold"
        >
          {seg}
        </mark>
      )
    }
    return <React.Fragment key={idx}>{seg}</React.Fragment>
  })
}

export const TopicGuideModal: React.FC<TopicGuideModalProps> = ({
  isOpen,
  topic,
  study,
  onClose,
  onOpenCheatSheet,
  onOpenVocabStudy,
  onStartTyping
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

  if (!isOpen || !topic || !study) return null

  const { guide } = study
  const isVocab = topic.category === 'vocabulary'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="topic-guide-title"
      data-testid="topic-guide-modal"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl bg-[#090d16] border border-white/[0.12] shadow-2xl shadow-black/90 overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/[0.08] bg-[#070b14] flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {topic.code && (
                <span className="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/[0.1] text-[11px] font-mono font-bold text-slate-200">
                  {topic.code}
                </span>
              )}
              <Badge variant={isVocab ? 'cyan' : 'sky'}>{topic.level}</Badge>
              <Badge variant={isVocab ? 'emerald' : 'purple'}>
                {isVocab ? 'Лексика' : 'Грамматика'}
              </Badge>
              <span className="text-[11px] font-mono text-slate-400">Справочник темы</span>
            </div>
            <h2
              id="topic-guide-title"
              className="text-lg sm:text-xl font-extrabold text-white capitalize leading-snug"
            >
              {topic.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] text-slate-400 hover:text-white border border-white/[0.08] transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            aria-label="Закрыть справочник"
            data-testid="guide-close-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Guide Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6 text-sm text-slate-200">
          {/* 1. Essence in 15 seconds */}
          <section className="p-4 rounded-2xl bg-sky-500/[0.08] border border-sky-400/25 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-sky-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Суть за 15 секунд</span>
            </div>
            <p className="text-sm text-slate-100 leading-relaxed">{guide.summary}</p>
          </section>

          {/* 2. When to use */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5 text-sky-400" />
              <span>Когда использовать</span>
            </h3>
            <ul className="grid grid-cols-1 gap-2">
              {guide.whenToUse.map((item, idx) => (
                <li
                  key={idx}
                  className="p-3 rounded-xl bg-[#050810] border border-white/[0.07] flex items-start gap-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 3. Formulas / Structure */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
              Формулы, группы и схемы
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {guide.structure.map((st, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-[#050810] border border-white/[0.08] space-y-1.5"
                >
                  <div className="text-[11px] font-semibold text-sky-300">{st.label}</div>
                  <div className="font-mono text-xs sm:text-sm font-bold text-white bg-white/[0.04] px-2.5 py-1.5 rounded-lg border border-white/[0.07]">
                    {st.formula}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{st.note}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Highlighted Examples with TTS */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
              Живые примеры с озвучкой
            </h3>
            <div className="space-y-2.5">
              {guide.examples.map((ex, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-[#050810] border border-white/[0.08] flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="font-mono text-sm text-white leading-relaxed">
                      {renderHighlightedExample(ex.en, ex.highlight)}
                    </div>
                    <div className="text-xs text-slate-300">{ex.ru}</div>
                    <div className="text-[11px] text-slate-400">{ex.note}</div>
                  </div>
                  <button
                    onClick={() => soundService.speakText(ex.en, 0.95)}
                    className="p-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-400/30 transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                    title="Озвучить пример"
                    aria-label={`Озвучить пример ${idx + 1}`}
                    data-testid={`guide-example-tts-${idx}`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Common Mistakes */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-rose-300 flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
              <span>Частые ошибки и как правильно</span>
            </h3>
            <div className="space-y-2.5">
              {guide.commonMistakes.map((m, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-[#050810] border border-rose-500/20 space-y-2"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                    <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-200 flex items-start gap-2">
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span className="line-through decoration-rose-400/70">{m.wrong}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-200 flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{m.right}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{m.why}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 6. Pro Tip */}
          <section className="p-4 rounded-2xl bg-amber-500/[0.08] border border-amber-400/25 flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300">
                Приём запоминания
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{guide.proTip}</p>
            </div>
          </section>
        </div>

        {/* Sticky Action Footer */}
        <div className="px-6 py-4 border-t border-white/[0.08] bg-[#070b14] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onOpenCheatSheet(topic.id)}
              className="px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 hover:text-white border border-white/[0.1] text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
              data-testid="guide-open-cheatsheet-btn"
            >
              <FileText className="w-3.5 h-3.5 text-amber-400" />
              <span>Открыть шпору</span>
            </button>

            <button
              onClick={() => onOpenVocabStudy(topic.id)}
              className="px-3.5 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-400/35 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
              data-testid="guide-open-vocab-btn"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Учить слова темы</span>
            </button>
          </div>

          <button
            onClick={() => onStartTyping(topic.id)}
            className="px-4 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-xs shadow-lg shadow-sky-500/20 transition flex items-center gap-1.5 cursor-pointer"
            data-testid="guide-start-typing-btn"
          >
            <Keyboard className="w-4 h-4" />
            <span>Начать печать урока</span>
          </button>
        </div>
      </div>
    </div>
  )
}
