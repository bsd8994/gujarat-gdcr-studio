import { useState } from 'react';
import { Download, FileText, FileDown, Search, CheckCircle2 } from 'lucide-react';
import { GDCR_FORMS } from '../data/forms';
import {
  downloadAllFormsBundlePdf,
  downloadFormTextTemplate,
  downloadSingleFormPdf,
} from '../engine/formPdfGenerator';
import { t } from '../i18n/translations';
import type { ComplianceResult, GdcrFormDefinition, LanguageMode, PlotInput } from '../types/gdcr';

interface FormsViewProps {
  lang: LanguageMode;
  plotInput: PlotInput;
  compliance: ComplianceResult;
  forms?: GdcrFormDefinition[];
}

const CAT_FILTERS = [
  { id: 'all', label: { en: 'All Forms (18)', gu: 'બધા ફોર્મ્સ (18)' } },
  { id: 'permission', label: { en: 'Development Permission', gu: 'વિકાસ પરવાનગી' } },
  { id: 'por', label: { en: 'POR / Owner', gu: 'POR / માલિક' } },
  { id: 'construction', label: { en: 'Construction / Structural', gu: 'બાંધકામ / સ્ટ્રક્ચરલ' } },
  { id: 'completion', label: { en: 'Completion / BU', gu: 'પૂર્ણતા / BU' } },
  { id: 'noc', label: { en: 'Fire & Env. NOC', gu: 'ફાયર / પર્યાવરણ' } },
  { id: 'special', label: { en: 'Demolition / Special', gu: 'ડિમોલિશન / વિશેષ' } },
] as const;

export function FormsView({ lang, plotInput, compliance, forms = GDCR_FORMS }: FormsViewProps) {
  const [cat, setCat] = useState<(typeof CAT_FILTERS)[number]['id']>('all');
  const [query, setQuery] = useState('');
  const [prefill, setPrefill] = useState(true);

  const lbl = (en: string, gu: string) =>
    lang === 'en' ? en : lang === 'gu' ? gu : `${en} / ${gu}`;

  const filtered = forms.filter((f) => {
    if (cat !== 'all' && f.category !== cat) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      f.formCode.toLowerCase().includes(q) ||
      f.scheduleRef.toLowerCase().includes(q) ||
      f.title.en.toLowerCase().includes(q) ||
      f.title.gu.includes(q) ||
      f.purpose.en.toLowerCase().includes(q) ||
      f.purpose.gu.includes(q)
    );
  });

  const handleDownloadOne = (form: GdcrFormDefinition) => {
    downloadSingleFormPdf(form, plotInput, compliance, prefill);
  };

  return (
    <div className="space-y-5">
      {/* Banner & Bundle Download */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-800" />
            {lbl('Gujarat CGDCR Forms & Schedules (Forms 1–18)', 'ગુજરાત CGDCR ફોર્મ્સ અને શેડ્યૂલ (ફોર્મ 1–18)')}
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            {lbl(
              'Download any individual CGDCR application/certificate form as a fillable PDF or bilingual text template, or download all 18 forms together in one PDF bundle.',
              'કોઈપણ CGDCR અરજી/પ્રમાણપત્ર ફોર્મ PDF અથવા ગુજરાતી/અંગ્રેજી ટેક્સ્ટ તરીકે ડાઉનલોડ કરો, અથવા બધા 18 ફોર્મ એકસાથે PDF બંડલમાં મેળવો.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl cursor-pointer">
            <input
              type="checkbox"
              checked={prefill}
              onChange={(e) => setPrefill(e.target.checked)}
              className="accent-emerald-700"
            />
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
            {lbl('Auto-fill Active Plot Details', 'ચાલુ પ્લોટ વિગતો ભરો')}
          </label>
          <button
            onClick={() => downloadAllFormsBundlePdf(plotInput, compliance, prefill)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-800 text-white text-xs font-semibold hover:bg-blue-900 shadow-sm"
          >
            <FileDown className="w-4 h-4" />
            {lbl('Download All 18 Forms (PDF)', 'બધા 18 ફોર્મ ડાઉનલોડ (PDF)')}
          </button>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lbl('Search Form 6, Form 12, BU, POR, Fire, Demolition...', 'ફોર્મ 6, ફોર્મ 12, BU, POR, ફાયર શોધો...')}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-600 outline-none"
            />
          </div>
          {query && (
            <button
              onClick={() => setQuery('')}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              {lbl('Clear', 'સાફ કરો')}
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CAT_FILTERS.map((c) => (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                cat === c.id
                  ? 'bg-blue-800 text-white border-blue-800'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {t(c.label, lang)}
            </button>
          ))}
        </div>
      </div>

      {/* Forms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((form) => (
          <div key={form.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded bg-blue-800 text-white font-mono text-[10.5px] font-bold">
                    {form.formCode}
                  </span>
                  <span className="text-[10.5px] font-mono text-slate-500">{form.scheduleRef}</span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{t(form.title, lang)}</h3>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">{t(form.purpose, lang)}</p>

            <div className="text-[11px] text-slate-500">
              <span className="font-semibold text-slate-700">{lbl('Filed By:', 'કોણે રજૂ કરવું:')}</span>{' '}
              {t(form.filedBy, lang)}
            </div>

            {form.timelineNote && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-[11px] text-amber-900">
                {t(form.timelineNote, lang)}
              </div>
            )}

            {form.enclosures.length > 0 && (
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-[11px] text-slate-600">
                <div className="font-semibold text-slate-700 mb-1">
                  {lbl('Key Enclosures:', 'જરૂરી જોડાણો:')}
                </div>
                <ul className="list-disc pl-4 space-y-0.5">
                  {form.enclosures.map((e, i) => (
                    <li key={i}>{t(e, lang)}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-auto pt-2 flex flex-wrap gap-2">
              <button
                onClick={() => handleDownloadOne(form)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-800 text-white text-xs font-semibold hover:bg-blue-900"
              >
                <Download className="w-3.5 h-3.5" />
                {lbl('Download PDF', 'PDF ડાઉનલોડ')}
              </button>
              <button
                onClick={() => downloadFormTextTemplate(form, lang, plotInput, compliance, prefill)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
              >
                <FileText className="w-3.5 h-3.5" />
                {lbl('TXT Template', 'ટેક્સ્ટ')}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
