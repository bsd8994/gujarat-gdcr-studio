import { useMemo, useState } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Search, Info } from 'lucide-react';
import { evaluateNegativeListForPlot } from '../engine/complianceEngine';
import { UI_TEXT, t } from '../i18n/translations';
import type { LanguageMode, ZoneCode } from '../types/gdcr';

interface NegativeListViewProps {
  defaultZone: ZoneCode;
  defaultRoadWidthM: number;
  lang: LanguageMode;
}

const ZONES: ZoneCode[] = ['R1', 'R2', 'R3', 'C1', 'C2', 'C4', 'TOZ', 'GM', 'CW', 'I1', 'I2'];

export function NegativeListView({
  defaultZone,
  defaultRoadWidthM,
  lang,
}: NegativeListViewProps) {
  const [zone, setZone] = useState<ZoneCode>(defaultZone);
  const [roadWidthM, setRoadWidthM] = useState<number>(defaultRoadWidthM);
  const [query, setQuery] = useState('');

  const evaluations = useMemo(
    () => evaluateNegativeListForPlot(zone, roadWidthM),
    [zone, roadWidthM]
  );

  const filtered = evaluations.filter((ev) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      ev.activity.name.en.toLowerCase().includes(q) ||
      ev.activity.name.gu.includes(q) ||
      ev.activity.category.en.toLowerCase().includes(q)
    );
  });

  const lbl = (en: string, gu: string) =>
    lang === 'en' ? en : lang === 'gu' ? gu : `${en} / ${gu}`;

  return (
    <div className="space-y-5">
      {/* Info Callout */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-xs text-blue-950 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
        <div>
          <div className="font-bold">
            {lbl(
              'Nov 25, 2026 Amendment: Zone-Wise Negative-List Framework',
              '25 નવેમ્બર 2026 સુધારો: ઝોન-વાઇઝ નેગેટિવ-લિસ્ટ પદ્ધતિ'
            )}
          </div>
          <p className="mt-1 leading-relaxed text-blue-900">
            {lbl(
              'Instead of only listing allowed uses, Gujarat now defines prohibited activities per zone while gating broader commercial, hotel & institutional uses by road width (≥12 m, ≥18 m, ≥30 m). Always verify plot-specific TP scheme restrictions.',
              'માત્ર માન્ય પ્રવૃત્તિઓના બદલે હવે ઝોન-વાઇઝ પ્રતિબંધિત પ્રવૃત્તિઓ દર્શાવાય છે અને ≥12 મી., ≥18 મી. તથા ≥30 મી. રોડ પર વ્યાપક વાણિજ્યિક/હોટેલ/સંસ્થાકીય ઉપયોગો શક્ય છે.'
            )}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t(UI_TEXT.common.zone, lang)}
          </label>
          <select
            value={zone}
            onChange={(e) => setZone(e.target.value as ZoneCode)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium"
          >
            {ZONES.map((z) => (
              <option key={z} value={z}>
                {t(UI_TEXT.zones[z], lang)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t(UI_TEXT.common.roadWidth, lang)}: <span className="font-mono-num text-blue-800">{roadWidthM} m</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {[6, 9, 12, 18, 24, 30, 36].map((r) => (
              <button
                key={r}
                onClick={() => setRoadWidthM(r)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold border ${
                  roadWidthM === r
                    ? 'bg-blue-800 text-white border-blue-800'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {r}m
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(UI_TEXT.common.search, lang)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-600 outline-none"
          />
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filtered.map((ev) => {
          const isOk = ev.status === 'permissible';
          const isCond = ev.status === 'conditional';
          const Icon = isOk ? CheckCircle2 : isCond ? AlertTriangle : XCircle;
          const badgeCls = isOk
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : isCond
            ? 'bg-amber-50 text-amber-800 border-amber-200'
            : 'bg-rose-50 text-rose-800 border-rose-200';

          return (
            <div key={ev.activity.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col gap-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                    {t(ev.activity.category, lang)}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                    {t(ev.activity.name, lang)}
                  </h3>
                </div>
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border shrink-0 ${badgeCls}`}>
                  <Icon className="w-3.5 h-3.5" />
                  {t(UI_TEXT.permissionLabels[ev.status], lang)}
                </span>
              </div>
              <p className="text-xs text-slate-600">{t(ev.activity.description, lang)}</p>
              <div className="mt-auto pt-2 border-t border-slate-100 text-[11.5px] text-slate-700 flex items-center justify-between gap-2">
                <span>{t(ev.reason, lang)}</span>
                <span className="font-mono text-[10px] text-slate-400 shrink-0">{ev.citation}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
