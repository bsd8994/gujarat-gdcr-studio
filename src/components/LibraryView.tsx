import { useEffect, useState } from 'react';
import { Bookmark, Check, Copy, Search, X } from 'lucide-react';
import { REGULATION_SECTIONS } from '../data/regulations';
import { UI_TEXT, t } from '../i18n/translations';
import type { LanguageMode, RegulationSection } from '../types/gdcr';

interface LibraryViewProps {
  lang: LanguageMode;
  bookmarks: string[];
  onToggleBookmark: (id: string) => void;
  initialQuery?: string;
  regulations?: RegulationSection[];
}

const PART_TABS = [
  { id: 'ALL', label: { en: 'All Parts', gu: 'બધા ભાગ' } },
  { id: 'I', label: { en: 'Part I • Procedure', gu: 'ભાગ 1 • કાર્યપદ્ધતિ' } },
  { id: 'II', label: { en: 'Part II • Planning', gu: 'ભાગ 2 • આયોજન' } },
  { id: 'III', label: { en: 'Part III • Performance', gu: 'ભાગ 3 • કાર્યક્ષમતા' } },
  { id: 'DEF', label: { en: 'Definitions', gu: 'વ્યાખ્યાઓ' } },
  { id: 'SAVED', label: { en: 'Bookmarked', gu: 'બુકમાર્ક' } },
] as const;

export function LibraryView({
  lang,
  bookmarks,
  onToggleBookmark,
  initialQuery = '',
  regulations = REGULATION_SECTIONS,
}: LibraryViewProps) {
  const [part, setPart] = useState<(typeof PART_TABS)[number]['id']>('ALL');
  const [draftQuery, setDraftQuery] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (initialQuery) {
      setDraftQuery(initialQuery);
      setQuery(initialQuery);
      setPart('ALL');
    }
  }, [initialQuery]);

  const countFor = (id: (typeof PART_TABS)[number]['id']) => {
    if (id === 'ALL') return regulations.length;
    if (id === 'SAVED') return bookmarks.length;
    return regulations.filter((s) => s.part === id).length;
  };

  const filtered = regulations.filter((sec) => {
    if (part === 'SAVED' && !bookmarks.includes(sec.id)) return false;
    if (part !== 'ALL' && part !== 'SAVED' && sec.part !== part) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      sec.regNumber.toLowerCase().includes(q) ||
      sec.title.en.toLowerCase().includes(q) ||
      sec.title.gu.includes(q) ||
      sec.summary.en.toLowerCase().includes(q) ||
      sec.summary.gu.includes(q) ||
      sec.keyPoints.some((kp) => kp.en.toLowerCase().includes(q) || kp.gu.includes(q)) ||
      sec.tags.some((tg) => tg.toLowerCase().includes(q))
    );
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuery(draftQuery);
  };

  const handleClear = () => {
    setDraftQuery('');
    setQuery('');
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={draftQuery}
              onChange={(e) => {
                setDraftQuery(e.target.value);
                setQuery(e.target.value);
              }}
              placeholder={t(UI_TEXT.common.search, lang)}
              className="w-full pl-10 pr-8 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-600 outline-none"
            />
            {draftQuery && (
              <button
                type="button"
                onClick={handleClear}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-800 text-white text-xs font-semibold hover:bg-blue-900 shrink-0"
          >
            <Search className="w-3.5 h-3.5" />
            {lang === 'gu' ? 'શોધો' : 'Search'}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5">
          {PART_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setPart(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                part === tab.id
                  ? 'bg-blue-800 text-white border-blue-800'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {t(tab.label, lang)}{' '}
              <span className={part === tab.id ? 'text-blue-200' : 'text-slate-400'}>
                ({countFor(tab.id)})
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((sec) => {
          const isSaved = bookmarks.includes(sec.id);
          return (
            <div key={sec.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 font-mono text-[10.5px] font-semibold">
                      {sec.regNumber}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10.5px] font-semibold">
                      {sec.part === 'DEF' ? (lang === 'gu' ? 'વ્યાખ્યા' : 'Glossary') : lang === 'gu' ? `ભાગ ${sec.part}` : `Part ${sec.part}`}
                    </span>
                    {sec.updatedDate && (
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10.5px] font-semibold">
                        Updated {sec.updatedDate}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{t(sec.title, lang)}</h3>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleCopy(sec.id, `Gujarat CGDCR 2017 — ${sec.regNumber}: ${sec.title.en}`)}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
                    title={t(UI_TEXT.common.copyCitation, lang)}
                  >
                    {copiedId === sec.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => onToggleBookmark(sec.id)}
                    className={`p-1.5 rounded-lg border ${
                      isSaved
                        ? 'bg-amber-50 border-amber-300 text-amber-600'
                        : 'border-slate-200 text-slate-400 hover:bg-slate-50'
                    }`}
                    title="Bookmark"
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-700 mt-2 leading-relaxed">{t(sec.summary, lang)}</p>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-600 list-disc pl-5">
                {sec.keyPoints.map((kp, i) => (
                  <li key={i}>{t(kp, lang)}</li>
                ))}
              </ul>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
            {lang === 'gu' ? 'કોઈ નિયમ મળ્યો નથી.' : 'No matching regulations found.'}
          </div>
        )}
      </div>
    </div>
  );
}
