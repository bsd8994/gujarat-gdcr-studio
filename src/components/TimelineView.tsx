import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { AMENDMENTS } from '../data/amendments';
import { UI_TEXT, t } from '../i18n/translations';
import type { AmendmentEntry, LanguageMode, RegulationStatus } from '../types/gdcr';

interface TimelineViewProps {
  lang: LanguageMode;
  amendments?: AmendmentEntry[];
  onlineAmendmentIds?: Set<string>;
  checkingUpdate?: boolean;
  onOneClickUpdate?: () => void;
  onOpenUpdateModal?: () => void;
}

const FILTERS: Array<'all' | RegulationStatus> = ['all', 'in_force', 'proposed', 'withdrawn'];

export function TimelineView({
  lang,
  amendments = AMENDMENTS,
  onlineAmendmentIds,
  checkingUpdate = false,
  onOneClickUpdate,
  onOpenUpdateModal,
}: TimelineViewProps) {
  const [filter, setFilter] = useState<'all' | RegulationStatus>('all');

  const items = amendments
    .filter((a) => filter === 'all' || a.status === filter)
    .sort((a, b) => b.sortOrder - a.sortOrder);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            {lang === 'gu'
              ? 'CGDCR સુધારા અને જાહેરનામા ટાઇમલાઇન (2017–2026)'
              : 'CGDCR Amendment & Notification Timeline (2017–Dec 2026)'}
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {lang === 'gu'
              ? 'અમલમાં, સૂચિત અને પાછા ખેંચાયેલા નિયમોની સ્પષ્ટ સ્થિતિ.'
              : 'Clear status badges distinguishing In Force, Proposed / Draft, and Withdrawn proposals.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {onOneClickUpdate && (
            <button
              onClick={onOneClickUpdate}
              disabled={checkingUpdate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-60 transition mr-1"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checkingUpdate ? 'animate-spin' : ''}`} />
              {checkingUpdate
                ? lang === 'gu' ? 'અપડેટ...' : 'Updating...'
                : lang === 'gu' ? 'એક-ક્લિક અપડેટ' : '1-Click Update'}
            </button>
          )}
          {onOpenUpdateModal && (
            <button
              onClick={onOpenUpdateModal}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 mr-1"
            >
              {lang === 'gu' ? 'વિગત' : 'Details'}
            </button>
          )}
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                filter === f
                  ? 'bg-blue-800 text-white border-blue-800'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {f === 'all' ? t(UI_TEXT.common.all, lang) : t(UI_TEXT.statusLabels[f], lang)}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {items.map((am) => {
          const statusCls =
            am.status === 'in_force'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : am.status === 'proposed'
              ? 'bg-amber-50 text-amber-800 border-amber-200'
              : 'bg-slate-100 text-slate-700 border-slate-300';

          return (
            <div
              key={am.id}
              className={`bg-white rounded-2xl border p-5 shadow-sm ${
                am.highlight ? 'border-blue-300 ring-1 ring-blue-100' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2 mb-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-blue-900 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    {am.date}
                  </span>
                  <span className="font-mono text-[10.5px] text-slate-500">
                    {am.notificationNo}
                  </span>
                  {onlineAmendmentIds?.has(am.id) && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                      {lang === 'gu' ? 'ઓનલાઈન અપડેટ' : 'ONLINE UPDATE'}
                    </span>
                  )}
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${statusCls}`}>
                  {t(UI_TEXT.statusLabels[am.status], lang)}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{t(am.title, lang)}</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{t(am.summary, lang)}</p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {am.impactAreas.map((tag) => (
                  <span key={tag} className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10.5px] font-medium">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
