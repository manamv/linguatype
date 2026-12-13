import React, { useEffect, useState } from 'react'
import {
  X,
  Star,
  Pin,
  PinOff,
  Volume2,
  AlertTriangle,
  BookOpen,
  ArrowRight,
  Zap
} from 'lucide-react'
import type { GrammarTopic, TopicStudy } from '../../types'
import { Badge } from '../ui/Badge'
import { soundService } from '../../services/sound'
import { studyProgressService } from '../../services/studyProgress'

interface CheatSheetDrawerProps {
  isOpen: boolean
  topic: GrammarTopic | null
  study: TopicStudy | null
  isPinned: boolean
  onTogglePin: () => void
  onClose: () => void
  onOpenGuide: (topicId: string) => void
  onOpenAllCheatSheets: () => void
}

export const CheatSheetDrawer: React.FC<CheatSheetDrawerProps> = ({
  isOpen,
  topic,
  study,
  isPinned,
  onTogglePin,
  onClose,
  onOpenGuide,
  onOpenAllCheatSheets
}) => {
  const [isFavorite, setIsFavorite] = useState(false)

  useEffect(() => {
    if (!topic) return
    const sync = () => setIsFavorite(studyProgressService.isFavoriteCheatSheet(topic.id))
    sync()
    return studyProgressService.subscribe(sync)
  }, [topic])

  // Escape closes cheat sheet with capture priority (before TypingEngine pause)
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopImmediatePropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  }, [isOpen, onClose])

  if (!isOpen || !topic || !study) return null

  const { cheatSheet } = study

  const handleToggleFavorite = () => {
    studyProgressService.toggleFavoriteCheatSheet(topic.id)
  }

  return (
    <>
      {/* Backdrop only when NOT pinned so user can type while peeking */}
      {!isPinned && (
        <div
          className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px] animate-fade-in"
          onClick={onClose}
          data-testid="cheatsheet-backdrop"
        />
      )}

      <aside
        className={`fixed top-0 right-0 z-50 h-full w-full max-w-md bg-[#090d16] border-l border-white/[0.12] shadow-2xl shadow-black/90 flex flex-col animate-fade-in ${
          isPinned ? 'ring-1 ring-sky-400/35' : ''
        }`}
        role="dialog"
        aria-modal={!isPinned}
        aria-labelledby="cheatsheet-drawer-title"
        data-testid="cheatsheet-drawer"
      >
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-white/[0.08] bg-[#070b14] space-y-3 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Zap className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-amber-300">
                Шпора • Alt+H
              </span>
              {topic.code && (
                <span className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/[0.1] text-[10px] font-mono font-bold text-slate-200">
                  {topic.code}
                </span>
              )}
              <Badge variant="sky">{topic.level}</Badge>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-slate-400 hover:text-white border border-white/[0.08] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              aria-label="Закрыть шпору"
              data-testid="cheatsheet-close-btn"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h2
            id="cheatsheet-drawer-title"
            className="text-base font-extrabold text-white capitalize leading-snug"
          >
            {topic.title}
          </h2>

          {/* Quick Drawer Toolbar: Pin & Favorite */}
          <div className="flex items-center gap-2">
            <button
              onClick={onTogglePin}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-mono font-semibold border transition flex items-center gap-1.5 cursor-pointer ${
                isPinned
                  ? 'bg-sky-500/20 text-sky-300 border-sky-400/40'
                  : 'bg-white/[0.04] text-slate-300 border-white/[0.08] hover:bg-white/[0.08]'
              }`}
              data-testid="cheatsheet-pin-btn"
            >
              {isPinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
              <span>{isPinned ? 'Закреплено сбоку' : 'Закрепить сбоку'}</span>
            </button>

            <button
              onClick={handleToggleFavorite}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-mono font-semibold border transition flex items-center gap-1.5 cursor-pointer ${
                isFavorite
                  ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                  : 'bg-white/[0.04] text-slate-300 border-white/[0.08] hover:bg-white/[0.08]'
              }`}
              data-testid="cheatsheet-favorite-btn"
            >
              <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
              <span>{isFavorite ? 'В избранном' : 'В избранное'}</span>
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 text-xs">
          {/* One-liner */}
          <div className="p-3.5 rounded-2xl bg-sky-500/[0.09] border border-sky-400/25 text-slate-100 leading-relaxed font-medium">
            {cheatSheet.oneLiner}
          </div>

          {/* Formulas */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold">
              Формулы и паттерны
            </div>
            <div className="space-y-2">
              {cheatSheet.formulas.map((f, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-[#050810] border border-white/[0.08] flex items-center gap-2.5"
                >
                  <span className="px-2 py-0.5 rounded-lg bg-sky-500/15 border border-sky-400/30 text-sky-300 font-mono font-bold text-[10px] shrink-0">
                    {f.tag}
                  </span>
                  <span className="font-mono text-white text-xs leading-snug">{f.pattern}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Signal words */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold">
              Слова-маркеры
            </div>
            <div className="flex flex-wrap gap-1.5">
              {cheatSheet.signalWords.map((sw, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/[0.09] font-mono text-[11px] text-sky-200"
                >
                  {sw}
                </span>
              ))}
            </div>
          </div>

          {/* Mini Examples (TTS on click) */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold">
              Мини-примеры (клик для озвучки)
            </div>
            <div className="space-y-1.5">
              {cheatSheet.miniExamples.map((ex, idx) => (
                <button
                  key={idx}
                  onClick={() => soundService.speakText(ex.en, 0.95)}
                  className="w-full p-2.5 rounded-xl bg-[#050810] hover:bg-white/[0.05] border border-white/[0.07] hover:border-sky-400/30 transition text-left flex items-center justify-between gap-2 cursor-pointer"
                  data-testid={`cheatsheet-example-${idx}`}
                >
                  <div className="min-w-0">
                    <div className="font-mono text-white font-semibold">{ex.en}</div>
                    <div className="text-[11px] text-slate-400">{ex.ru}</div>
                  </div>
                  <Volume2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Watch Out */}
          <div className="p-3.5 rounded-2xl bg-rose-500/[0.08] border border-rose-400/25 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-300">
                Не путай!
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">{cheatSheet.watchOut}</p>
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="px-5 py-3.5 border-t border-white/[0.08] bg-[#070b14] flex items-center justify-between gap-2 shrink-0">
          <button
            onClick={() => onOpenGuide(topic.id)}
            className="px-3 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-400/30 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
            data-testid="cheatsheet-open-guide-btn"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Полный справочник</span>
          </button>

          <button
            onClick={onOpenAllCheatSheets}
            className="px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 hover:text-white border border-white/[0.09] text-xs font-semibold transition flex items-center gap-1 cursor-pointer"
            data-testid="cheatsheet-open-all-btn"
          >
            <span>Все шпоры</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>
    </>
  )
}
