import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Clock3, FileText, Search, ShieldAlert, X } from 'lucide-react';
import { AMENDMENTS } from '../data/amendments';
import { GDCR_FORMS } from '../data/forms';
import { REGULATION_SECTIONS } from '../data/regulations';
import { ACTIVITIES } from '../data/rules/negativeList';
import { UI_TEXT, t } from '../i18n/translations';
import type {
  AmendmentEntry,
  AppTab,
  GdcrFormDefinition,
  LanguageMode,
  RegulationSection,
} from '../types/gdcr';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  lang: LanguageMode;
  onNavigate: (tab: AppTab, prefillQuery?: string) => void;
  regulations?: RegulationSection[];
  forms?: GdcrFormDefinition[];
  amendments?: AmendmentEntry[];
}

type SearchHit = {
  id: string;
  kind: 'part1' | 'part2' | 'part3' | 'def' | 'form' | 'amendment' | 'activity';
  badge: string;
  title: string;
  snippet: string;
  targetTab: AppTab;
  searchQuery?: string;
};

export function GlobalSearchModal({
  open,
  onClose,
  lang,
  onNavigate,
  regulations = REGULATION_SECTIONS,
  forms = GDCR_FORMS,
  amendments = AMENDMENTS,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'all' | 'I' | 'II' | 'III' | 'forms'>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const hits = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    const out: SearchHit[] = [];

    for (const sec of regulations) {
      if (scope === 'I' && sec.part !== 'I') continue;
      if (scope === 'II' && sec.part !== 'II') continue;
      if (scope === 'III' && sec.part !== 'III') continue;
      if (scope === 'forms') continue;
      const hay = [
        sec.regNumber,
        sec.title.en,
        sec.title.gu,
        sec.summary.en,
        sec.summary.gu,
        ...sec.tags,
        ...sec.keyPoints.flatMap((kp) => [kp.en, kp.gu]),
      ]
        .join(' ')
        .toLowerCase();
      if (!q || hay.includes(q)) {
        out.push({
          id: sec.id,
          kind: sec.part === 'I' ? 'part1' : sec.part === 'II' ? 'part2' : sec.part === 'III' ? 'part3' : 'def',
          badge: sec.part === 'DEF' ? sec.regNumber : `Part ${sec.part} • ${sec.regNumber}`,
          title: t(sec.title, lang),
          snippet: t(sec.summary, lang),
          targetTab: 'library',
          searchQuery: sec.regNumber,
        });
      }
    }

    if (scope === 'all' || scope === 'forms') {
      for (const f of forms) {
        const hay = [f.formCode, f.scheduleRef, f.title.en, f.title.gu, f.purpose.en, f.purpose.gu]
          .join(' ')
          .toLowerCase();
        if (!q || hay.includes(q)) {
          out.push({
            id: f.id,
            kind: 'form',
            badge: f.formCode,
            title: t(f.title, lang),
            snippet: t(f.purpose, lang),
            targetTab: 'forms',
          });
        }
      }
    }

    if (scope === 'all' && q) {
      for (const a of amendments) {
        const hay = [a.date, a.notificationNo, a.title.en, a.title.gu, a.summary.en, a.summary.gu]
          .join(' ')
          .toLowerCase();
        if (hay.includes(q)) {
          out.push({
            id: a.id,
            kind: 'amendment',
            badge: `Amendment • ${a.date}`,
            title: t(a.title, lang),
            snippet: t(a.summary, lang),
            targetTab: 'timeline',
          });
        }
      }
      for (const act of ACTIVITIES) {
        const hay = [act.name.en, act.name.gu, act.description.en, act.description.gu]
          .join(' ')
          .toLowerCase();
        if (hay.includes(q)) {
          out.push({
            id: act.id,
            kind: 'activity',
            badge: 'Negative List',
            title: t(act.name, lang),
            snippet: t(act.description, lang),
            targetTab: 'negative-list',
          });
        }
      }
    }

    return out.slice(0, 40);
  }, [query, scope, lang, regulations, forms, amendments]);

  if (!open) return null;

  const lbl = (en: string, gu: string) =>
    lang === 'en' ? en : lang === 'gu' ? gu : `${en} / ${gu}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-14 px-4 bg-slate-900/50 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="p-4 border-b border-slate-200 flex items-center gap-3">
          <Search className="w-5 h-5 text-blue-700 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(UI_TEXT.common.searchModalTitle, lang)}
            className="flex-1 text-sm text-slate-900 outline-none placeholder:text-slate-400"
          />
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scope Chips */}
        <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center gap-1.5">
          {([
            { id: 'all', text: lbl('All', 'બધા') },
            { id: 'I', text: lbl('Part I • Procedure', 'ભાગ 1') },
            { id: 'II', text: lbl('Part II • Planning', 'ભાગ 2') },
            { id: 'III', text: lbl('Part III • Performance', 'ભાગ 3') },
            { id: 'forms', text: lbl('Forms', 'ફોર્મ્સ') },
          ] as const).map((s) => (
            <button
              key={s.id}
              onClick={() => setScope(s.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                scope === s.id
                  ? 'bg-blue-800 text-white border-blue-800'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {s.text}
            </button>
          ))}
          <span className="ml-auto text-[11px] text-slate-400 font-mono">
            {hits.length} {lbl('results', 'પરિણામો')}
          </span>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {hits.map((hit) => {
            const Icon =
              hit.kind === 'form'
                ? FileText
                : hit.kind === 'amendment'
                ? Clock3
                : hit.kind === 'activity'
                ? ShieldAlert
                : BookOpen;
            return (
              <button
                key={`${hit.kind}-${hit.id}`}
                onClick={() => {
                  onNavigate(hit.targetTab, hit.searchQuery);
                  onClose();
                }}
                className="w-full text-left px-4 py-3 hover:bg-blue-50/60 transition flex items-start gap-3"
              >
                <div className="p-2 rounded-lg bg-slate-100 text-slate-600 shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 font-mono text-[10px] font-semibold">
                      {hit.badge}
                    </span>
                    <span className="text-xs font-bold text-slate-900 truncate">{hit.title}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{hit.snippet}</p>
                </div>
              </button>
            );
          })}
          {hits.length === 0 && (
            <div className="p-8 text-center text-xs text-slate-500">
              {lbl('No matches found across CGDCR Part I, II, III or Forms.', 'કોઈ પરિણામ મળ્યું નથી.')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
