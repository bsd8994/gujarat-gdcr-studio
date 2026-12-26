import { Trash2, ArrowUpRight } from 'lucide-react';
import { getAuthorityById } from '../data/authorities';
import { evaluatePlotCompliance } from '../engine/complianceEngine';
import { formatArea, formatLength } from '../engine/unitConversions';
import { UI_TEXT, t } from '../i18n/translations';
import type { LanguageMode, SavedProject, UnitSystem } from '../types/gdcr';

interface CompareViewProps {
  projects: SavedProject[];
  lang: LanguageMode;
  unitSystem: UnitSystem;
  onLoadProject: (proj: SavedProject) => void;
  onDeleteProject: (id: string) => void;
}

export function CompareView({
  projects,
  lang,
  unitSystem,
  onLoadProject,
  onDeleteProject,
}: CompareViewProps) {
  const lbl = (en: string, gu: string) =>
    lang === 'en' ? en : lang === 'gu' ? gu : `${en} / ${gu}`;

  if (projects.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">
          {lbl('No Saved Plots Yet', 'હજુ કોઈ પ્લોટ સાચવેલ નથી')}
        </h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          {lbl(
            'Use "Save Plot" in the Calculator tab to store up to multiple plot scenarios in your browser and compare up to 3 side-by-side.',
            'કેલ્ક્યુલેટરમાં "પ્લોટ સાચવો" દબાવીને 3 જેટલા પ્લોટની સામ-સામે તુલના કરો.'
          )}
        </p>
      </div>
    );
  }

  const compared = projects.slice(0, 3).map((p) => ({
    project: p,
    auth: getAuthorityById(p.input.authorityId),
    res: evaluatePlotCompliance(p.input),
  }));

  return (
    <div className="space-y-5">
      {/* Side-by-Side Comparison Table (Top 3) */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-900">
            {lbl('Side-by-Side Comparison (Up to 3 Plots)', 'સામ-સામે તુલના (મહત્તમ 3 પ્લોટ)')}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-semibold text-slate-600">{lbl('Metric', 'પરિમાણ')}</th>
                {compared.map(({ project }) => (
                  <th key={project.id} className="px-4 py-3 font-bold text-slate-900 min-w-[180px]">
                    {project.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-4 py-2.5 text-slate-600 font-medium">{t(UI_TEXT.common.authority, lang)}</td>
                {compared.map(({ project, auth }) => (
                  <td key={project.id} className="px-4 py-2.5">{auth.shortName} ({auth.category})</td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-2.5 text-slate-600 font-medium">{t(UI_TEXT.common.zone, lang)}</td>
                {compared.map(({ project }) => (
                  <td key={project.id} className="px-4 py-2.5 font-mono font-semibold">{project.input.zone}</td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-2.5 text-slate-600 font-medium">{t(UI_TEXT.common.plotArea, lang)}</td>
                {compared.map(({ project, res }) => (
                  <td key={project.id} className="px-4 py-2.5 font-mono-num">{formatArea(res.plotAreaSqm, unitSystem)}</td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-2.5 text-slate-600 font-medium">{t(UI_TEXT.kpi.maxFsi, lang)}</td>
                {compared.map(({ project, res }) => (
                  <td key={project.id} className="px-4 py-2.5 font-mono-num font-bold text-blue-900">{res.totalMaxFsi}</td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-2.5 text-slate-600 font-medium">{t(UI_TEXT.kpi.maxBua, lang)}</td>
                {compared.map(({ project, res }) => (
                  <td key={project.id} className="px-4 py-2.5 font-mono-num font-bold text-blue-900">{formatArea(res.totalMaxBuaSqm, unitSystem)}</td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-2.5 text-slate-600 font-medium">{t(UI_TEXT.kpi.maxHeight, lang)}</td>
                {compared.map(({ project, res }) => (
                  <td key={project.id} className="px-4 py-2.5 font-mono-num">{formatLength(res.maxPermissibleHeightM, unitSystem)}</td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-2.5 text-slate-600 font-medium">{t(UI_TEXT.kpi.parkingReq, lang)}</td>
                {compared.map(({ project, res }) => (
                  <td key={project.id} className="px-4 py-2.5 font-mono-num">{formatArea(res.parkingAreaSqm, unitSystem)} (~{res.estimatedCarSpaces} ECS)</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Saved List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {projects.map((p) => {
          const r = evaluatePlotCompliance(p.input);
          return (
            <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{p.label}</h3>
                  <p className="text-[11px] text-slate-500">
                    {p.input.zone} • {formatArea(r.plotAreaSqm, unitSystem)} • {p.input.roadWidthM}m Road
                  </p>
                </div>
                <button
                  onClick={() => onDeleteProject(p.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={() => onLoadProject(p)}
                className="mt-auto inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-blue-50 text-blue-800 border border-blue-200 text-xs font-semibold hover:bg-blue-100"
              >
                {lbl('Load in Calculator', 'કેલ્ક્યુલેટરમાં ખોલો')}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
