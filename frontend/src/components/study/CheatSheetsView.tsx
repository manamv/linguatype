import React, { useState, useMemo, useEffect } from 'react'
import {
  Search,
  X,
  Star,
  Printer,
  Volume2,
  BookOpen,
  GraduationCap,
  Keyboard,
  AlertTriangle,
  Sparkles,
  FileText
} from 'lucide-react'
import type { GrammarTopic, StudyCatalog } from '../../types'
import { Badge } from '../ui/Badge'
import { soundService } from '../../services/sound'
import { studyProgressService } from '../../services/studyProgress'

interface CheatSheetsViewProps {
  topics: GrammarTopic[]
  catalog: StudyCatalog
  onOpenGuide: (topicId: string) => void
  onOpenVocabStudy: (topicId: string) => void
  onStartTyping: (topicId: string) => void
  onOpenExpressionPack: (packId: string) => void
}

const CONFUSION_CHIPS = [
  { id: 'in-on-at', label: 'in / on / at', query: 'in / on / at' },
  { id: 'play-go-do', label: 'play / go / do', query: 'play / go / do' },
  { id: 'since-for', label: 'since / for', query: 'since / for' },
  { id: 'will-going-to', label: 'will / going to', query: 'will / going to' },
  { id: 'make-do', label: 'make / do', query: 'make / do' },
  { id: 'mustnt-dont-have-to', label: "mustn't / don't have to", query: 'mustnt vs dont have to' },
  { id: 'used-to', label: 'used to / usually', query: 'used to' },
  { id: 'ed-ing', label: '-ed / -ing', query: '-ed / -ing' },
  { id: 'borrow-lend', label: 'borrow / lend', query: 'borrow / lend' }
] as const

const LEVEL_FILTERS = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1'] as const
type CategoryFilter = 'all' | 'favorites' | 'grammar' | 'vocabulary'

export const CheatSheetsView: React.FC<CheatSheetsViewProps> = ({
  topics,
  catalog,
  onOpenGuide,
  onOpenVocabStudy,
  onStartTyping,
  onOpenExpressionPack
}) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all')
  const [levelFilter, setLevelFilter] = useState<string>('ALL')
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    studyProgressService.getFavoriteCheatSheets()
  )

  useEffect(() => {
    const sync = () => setFavoriteIds(studyProgressService.getFavoriteCheatSheets())
    sync()
    return studyProgressService.subscribe(sync)
  }, [])

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const tokens = q ? q.split(/[\s/]+/).filter(Boolean) : []

    return topics.filter(t => {
      const study = catalog.topicStudies[t.id]
      if (!study) return false

      if (categoryFilter === 'favorites' && !favoriteIds.includes(t.id)) return false
      if (categoryFilter === 'grammar' && (t.category || 'grammar') !== 'grammar') return false
      if (categoryFilter === 'vocabulary' && t.category !== 'vocabulary') return false
      if (levelFilter !== 'ALL' && t.level.toUpperCase() !== levelFilter) return false

      if (!q) return true

      const cs = study.cheatSheet
      const haystack = [
        t.code || '',
        t.title,
        t.description,
        t.level,
        cs.oneLiner,
        cs.watchOut,
        ...cs.signalWords,
        ...cs.confusionTags,
        ...cs.formulas.map(f => `${f.tag} ${f.pattern}`),
        ...cs.miniExamples.map(e => `${e.en} ${e.ru}`)
      ]
        .join(' ')
        .toLowerCase()

      if (haystack.includes(q)) return true
      // Token-based match for queries like "play vs do" or "had v3"
      const meaningfulTokens = tokens.filter(tok => tok !== 'vs')
      return meaningfulTokens.length > 0 && meaningfulTokens.every(tok => haystack.includes(tok))
    })
  }, [topics, catalog, searchQuery, categoryFilter, levelFilter, favoriteIds])

  const filteredExpressionPacks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return catalog.expressionPacks.filter(pack => {
      if (categoryFilter === 'favorites' || categoryFilter === 'grammar') return false
      if (levelFilter !== 'ALL' && pack.level.toUpperCase() !== levelFilter) return false
      if (!q) return true
      const haystack = [
        pack.title,
        pack.subtitle,
        pack.cheatSummary,
        ...pack.expressions.map(e => `${e.expression} ${e.translation} ${e.usageNote}`)
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [catalog.expressionPacks, searchQuery, categoryFilter, levelFilter])

  const handleChipClick = (query: string) => {
    setSearchQuery(prev => (prev.toLowerCase() === query.toLowerCase() ? '' : query))
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto w-full animate-fade-in" data-testid="cheatsheets-view">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2.5">
            <FileText className="w-6 h-6 text-amber-400" />
            <span>Шпоры и быстрые памятки</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Все {topics.length} тем A1–C1 и шпоры по частым конструкциям: формулы, маркеры, путаницы и озвучка в 1 клик.
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 hover:text-white border border-white/[0.1] text-xs font-semibold transition flex items-center gap-2 cursor-pointer self-start sm:self-auto"
          data-testid="cheatsheets-print-btn"
        >
          <Printer className="w-4 h-4 text-sky-400" />
          <span>Печать / PDF</span>
        </button>
      </div>

      {/* Search + Confusion Chips + Filters */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[#090d16]/90 border border-white/[0.08] space-y-4 shadow-xl shadow-black/60 print:hidden">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Поиск по формулам, маркерам и путаницам: yet, play vs do, workout, had v3..."
            aria-label="Поиск по шпорам"
            className="w-full pl-10 pr-10 py-2.5 rounded-2xl bg-[#050810] border border-white/[0.09] text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400/50 transition"
            data-testid="cheatsheets-search-input"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Очистить поиск шпор"
              data-testid="cheatsheets-clear-search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Confusion Quick Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono text-slate-500">Частые путаницы:</span>
          {CONFUSION_CHIPS.map(chip => {
            const active = searchQuery.toLowerCase() === chip.query.toLowerCase()
            return (
              <button
                key={chip.id}
                onClick={() => handleChipClick(chip.query)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-mono transition cursor-pointer border ${
                  active
                    ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 font-bold'
                    : 'bg-white/[0.03] text-slate-300 border-white/[0.08] hover:border-amber-400/35 hover:text-white'
                }`}
                data-testid={`confusion-chip-${chip.id}`}
              >
                {chip.label}
              </button>
            )
          })}
        </div>

        {/* Category + CEFR Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-white/[0.06]">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Фильтр категорий шпор">
            {(
              [
                { id: 'all', label: 'Все' },
                { id: 'favorites', label: `★ Избранные (${favoriteIds.length})` },
                { id: 'grammar', label: 'Грамматика' },
                { id: 'vocabulary', label: 'Лексика' }
              ] as Array<{ id: CategoryFilter; label: string }>
            ).map(tab => (
              <button
                key={tab.id}
                onClick={() => setCategoryFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                  categoryFilter === tab.id
                    ? 'bg-sky-400 text-slate-950 border-sky-300 font-bold'
                    : 'bg-white/[0.03] text-slate-300 border-white/[0.07] hover:bg-white/[0.07] hover:text-white'
                }`}
                data-testid={`cheatsheets-cat-${tab.id}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Фильтр уровней CEFR">
            {LEVEL_FILTERS.map(lvl => (
              <button
                key={lvl}
                onClick={() => setLevelFilter(lvl)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold transition cursor-pointer border ${
                  levelFilter === lvl
                    ? 'bg-white/[0.12] text-white border-sky-400/45'
                    : 'bg-white/[0.02] text-slate-400 border-white/[0.06] hover:text-white'
                }`}
                data-testid={`cheatsheets-level-${lvl}`}
              >
                {lvl === 'ALL' ? 'Все A1–C1' : lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Topic Cheat Sheets Grid */}
      {filteredTopics.length === 0 && filteredExpressionPacks.length === 0 ? (
        <div
          className="p-10 rounded-3xl bg-[#090d16]/70 border border-dashed border-white/[0.1] text-center space-y-3"
          data-testid="cheatsheets-empty"
        >
          <p className="text-sm font-semibold text-white">Шпоры по этому фильтру не найдены</p>
          <p className="text-xs text-slate-400">
            {categoryFilter === 'favorites'
              ? 'Отметьте нужные темы звёздочкой ★, чтобы они всегда были под рукой.'
              : 'Попробуйте очистить строку поиска или сбросить фильтры.'}
          </p>
          <button
            onClick={() => {
              setSearchQuery('')
              setCategoryFilter('all')
              setLevelFilter('ALL')
            }}
            className="px-4 py-2 rounded-xl bg-sky-400 text-slate-950 font-bold text-xs cursor-pointer"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {filteredTopics.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:grid-cols-2">
              {filteredTopics.map(topic => {
                const study = catalog.topicStudies[topic.id]
                const cs = study.cheatSheet
                const isFav = favoriteIds.includes(topic.id)
                const isVocab = topic.category === 'vocabulary'

                return (
                  <article
                    key={topic.id}
                    className="cheatsheet-print-card p-5 rounded-3xl bg-[#090d16]/90 border border-white/[0.08] flex flex-col justify-between gap-4 shadow-xl shadow-black/50 break-inside-avoid"
                    data-testid={`cheatsheet-card-${topic.id}`}
                  >
                    <div className="space-y-3.5">
                      {/* Card Top */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {topic.code && (
                              <span className="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/[0.1] text-[10px] font-mono font-bold text-slate-200">
                                {topic.code}
                              </span>
                            )}
                            <Badge variant={isVocab ? 'cyan' : 'sky'}>{topic.level}</Badge>
                            <span className="text-[10px] font-mono text-slate-400">
                              {isVocab ? 'Лексика' : 'Грамматика'}
                            </span>
                          </div>
                          <h2 className="text-base font-extrabold text-white capitalize leading-snug">
                            {topic.title}
                          </h2>
                        </div>

                        <button
                          onClick={() => studyProgressService.toggleFavoriteCheatSheet(topic.id)}
                          className={`p-2 rounded-xl border transition cursor-pointer shrink-0 print:hidden ${
                            isFav
                              ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                              : 'bg-white/[0.03] text-slate-400 border-white/[0.08] hover:text-amber-300'
                          }`}
                          aria-label={isFav ? 'Убрать из избранного' : 'Добавить в избранное'}
                          data-testid={`cheatsheet-star-${topic.id}`}
                        >
                          <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                        </button>
                      </div>

                      {/* One-liner */}
                      <p className="text-xs text-slate-200 bg-sky-500/[0.07] border border-sky-400/20 rounded-xl p-3 leading-relaxed">
                        {cs.oneLiner}
                      </p>

                      {/* Formulas */}
                      <div className="space-y-1.5">
                        {cs.formulas.map((f, idx) => (
                          <div
                            key={idx}
                            className="px-2.5 py-1.5 rounded-lg bg-[#050810] border border-white/[0.06] flex items-center gap-2 text-xs"
                          >
                            <span className="px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 font-mono font-bold text-[10px] shrink-0">
                              {f.tag}
                            </span>
                            <span className="font-mono text-slate-100 truncate">{f.pattern}</span>
                          </div>
                        ))}
                      </div>

                      {/* Signal Words */}
                      <div className="flex flex-wrap gap-1.5">
                        {cs.signalWords.slice(0, 6).map((sw, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.08] font-mono text-[10px] text-sky-300"
                          >
                            {sw}
                          </span>
                        ))}
                      </div>

                      {/* Mini Examples */}
                      <div className="space-y-1">
                        {cs.miniExamples.slice(0, 3).map((ex, idx) => (
                          <button
                            key={idx}
                            onClick={() => soundService.speakText(ex.en, 0.95)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.05] text-left flex items-center justify-between gap-2 text-xs transition cursor-pointer"
                          >
                            <span className="truncate">
                              <span className="font-mono text-white font-semibold">{ex.en}</span>
                              <span className="text-slate-400"> — {ex.ru}</span>
                            </span>
                            <Volume2 className="w-3.5 h-3.5 text-sky-400 shrink-0 print:hidden" />
                          </button>
                        ))}
                      </div>

                      {/* Watch Out */}
                      <div className="p-2.5 rounded-xl bg-rose-500/[0.07] border border-rose-400/20 text-[11px] text-slate-200 flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                        <span>{cs.watchOut}</span>
                      </div>
                    </div>

                    {/* Quick transitions */}
                    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/[0.06] print:hidden">
                      <button
                        onClick={() => onOpenGuide(topic.id)}
                        className="flex-1 px-2.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] text-slate-200 border border-white/[0.08] text-[11px] font-semibold transition flex items-center justify-center gap-1 cursor-pointer"
                        data-testid={`cheatsheet-guide-${topic.id}`}
                      >
                        <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                        <span>Справочник</span>
                      </button>

                      <button
                        onClick={() => onOpenVocabStudy(topic.id)}
                        className="flex-1 px-2.5 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-200 border border-purple-400/30 text-[11px] font-semibold transition flex items-center justify-center gap-1 cursor-pointer"
                        data-testid={`cheatsheet-vocab-${topic.id}`}
                      >
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>Учить слова</span>
                      </button>

                      <button
                        onClick={() => onStartTyping(topic.id)}
                        className="flex-1 px-2.5 py-1.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-[11px] transition flex items-center justify-center gap-1 cursor-pointer"
                        data-testid={`cheatsheet-type-${topic.id}`}
                      >
                        <Keyboard className="w-3.5 h-3.5" />
                        <span>Печать</span>
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}

          {/* Common Expressions Quick Cheat Cards */}
          {filteredExpressionPacks.length > 0 && (
            <section className="space-y-3" data-testid="cheatsheets-expression-section">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <h2 className="text-sm font-bold text-white">Шпоры по частым разговорным конструкциям</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {filteredExpressionPacks.map(pack => (
                  <div
                    key={pack.id}
                    className="p-4 rounded-2xl bg-[#090d16]/90 border border-white/[0.08] flex flex-col justify-between gap-3 break-inside-avoid"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-white">{pack.title}</h3>
                        <Badge variant="purple">{pack.level}</Badge>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">{pack.cheatSummary}</p>
                      <div className="flex flex-wrap gap-1">
                        {pack.expressions.slice(0, 5).map(e => (
                          <button
                            key={e.id}
                            onClick={() => soundService.speakText(e.expression, 0.92)}
                            className="px-2 py-0.5 rounded-md bg-white/[0.04] hover:bg-purple-500/20 border border-white/[0.08] text-[10px] font-mono text-purple-200 cursor-pointer transition"
                            title={e.translation}
                          >
                            {e.expression}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => onOpenExpressionPack(pack.id)}
                      className="w-full py-1.5 px-3 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-200 border border-purple-400/30 text-xs font-semibold transition cursor-pointer print:hidden"
                      data-testid={`cheatsheet-expr-pack-${pack.id}`}
                    >
                      Тренировать пак ({pack.expressions.length})
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
