import { useState } from 'react';
import { Download, FileText, Printer, X, Loader2 } from 'lucide-react';
import type {
  ComplianceResult,
  JantriFeeResult,
  LanguageMode,
  PlotInput,
  ReportMetadata,
  ReportOptions,
} from '../types/gdcr';
import { UI_TEXT, t } from '../i18n/translations';

interface ReportExportModalProps {
  open: boolean;
  onClose: () => void;
  input: PlotInput;
  result: ComplianceResult;
  jantriResult?: JantriFeeResult;
  defaultLanguage: LanguageMode;
  onUpdateMetadata: (meta: ReportMetadata) => void;
  onDownload: (options: ReportOptions) => Promise<void>;
  onPrintPreview: (options: ReportOptions) => void;
  options: ReportOptions;
  onChangeOptions: (opts: ReportOptions) => void;
}

export function ReportExportModal({
  open,
  onClose,
  input,
  result,
  jantriResult,
  onUpdateMetadata,
  onDownload,
  onPrintPreview,
  options,
  onChangeOptions,
}: ReportExportModalProps) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (!open) return null;

  const lang = options.language;
  const lbl = (en: string, gu: string) =>
    lang === 'en' ? en : lang === 'gu' ? gu : `${en} / ${gu}`;

  const meta: ReportMetadata = input.metadata ?? {
    projectName: '',
    ownerName: '',
    surveyOrFpNo: '',
    tpSchemeNo: '',
    villageOrCity: '',
    architectName: '',
    architectLicenseNo: '',
  };

  const setField = (k: keyof ReportMetadata, v: string) => {
    onUpdateMetadata({ ...meta, [k]: v });
  };

  const handleGenerate = async () => {
    setErr(null);
    setBusy(true);
    try {
      await onDownload(options);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'PDF generation failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[1px]">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-800" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {lbl('Export CGDCR PDF Report', 'CGDCR PDF રિપોર્ટ ડાઉનલોડ')}
              </h2>
              <p className="text-[11px] text-slate-500">
                {result.plotAreaSqm} sq m • Zone {input.zone} • {result.effectiveRoadWidthM} m Road
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
          {/* Format & Language */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {lbl('Report Format', 'રિપોર્ટનો પ્રકાર')}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['summary', 'detailed'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => onChangeOptions({ ...options, format: fmt })}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition ${
                      options.format === fmt
                        ? 'border-blue-700 bg-blue-50 text-blue-900'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {fmt === 'summary'
                      ? lbl('Summary (1-2p)', 'સારાંશ (1-2 પા.)')
                      : lbl('Detailed (5p+)', 'વિગતવાર (5+ પા.)')}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {lbl('PDF Language', 'PDF ભાષા')}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {([
                  { id: 'en', text: 'English' },
                  { id: 'gu', text: 'ગુજરાતી' },
                  { id: 'both', text: 'EN+ગુજ.' },
                ] as const).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onChangeOptions({ ...options, language: item.id })}
                    className={`px-2 py-2.5 rounded-xl border text-xs font-semibold transition ${
                      options.language === item.id
                        ? 'border-blue-700 bg-blue-50 text-blue-900'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {item.text}
                  </button>
                ))}
              </div>
              {options.language !== 'en' && (
                <p className="text-[10.5px] text-emerald-700 mt-1">
                  {lbl(
                    'Exports at ~288 DPI lossless PNG for sharp Noto Sans Gujarati glyphs. Use Print / Vector PDF for infinite-resolution selectable text.',
                    'તીક્ષ્ણ ગુજરાતી અક્ષરો માટે ~288 DPI લોસલેસ PNG ડાઉનલોડ. અનંત ગુણવત્તાવાળા વેક્ટર PDF માટે "પ્રિન્ટ / વેક્ટર PDF" વાપરો.'
                  )}
                </p>
              )}
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-3 text-xs">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={options.includeDiagram}
                onChange={(e) => onChangeOptions({ ...options, includeDiagram: e.target.checked })}
                className="accent-blue-700"
              />
              {lbl('Include 2D Envelope Diagram', '2D માર્જિન નકશો ઉમેરો')}
            </label>
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={options.includeJantri}
                disabled={!jantriResult}
                onChange={(e) => onChangeOptions({ ...options, includeJantri: e.target.checked })}
                className="accent-blue-700"
              />
              {lbl('Include Jantri & Dev. Charges', 'જંત્રી અને વિકાસ શુલ્ક ઉમેરો')}
            </label>
            {input.geometry?.sketchDataUrl && (
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={options.includeSketchImage}
                  onChange={(e) =>
                    onChangeOptions({ ...options, includeSketchImage: e.target.checked })
                  }
                  className="accent-blue-700"
                />
                {lbl('Include Uploaded Sketch', 'અપલોડ કરેલો સ્કેચ ઉમેરો')}
              </label>
            )}
          </div>

          {/* Optional Cover Metadata */}
          <div>
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2.5">
              {lbl('Cover Details (Optional)', 'કવર વિગતો (વૈકલ્પિક)')}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { key: 'projectName', label: lbl('Project Name', 'પ્રોજેક્ટનું નામ'), ph: 'e.g. Shanti Villa' },
                { key: 'ownerName', label: lbl('Owner / Client Name', 'માલિકનું નામ'), ph: 'e.g. Patel Family' },
                { key: 'surveyOrFpNo', label: lbl('Survey / FP No.', 'સર્વે / FP નં.'), ph: 'e.g. FP-42' },
                { key: 'tpSchemeNo', label: lbl('TP Scheme No.', 'TP સ્કીમ નં.'), ph: 'e.g. TP-28' },
                { key: 'villageOrCity', label: lbl('Village / City', 'ગામ / શહેર'), ph: 'e.g. Ahmedabad' },
                { key: 'architectName', label: lbl('Architect / Engineer', 'આર્કિટેક્ટ / એન્જિનિયર'), ph: 'Name' },
                { key: 'architectLicenseNo', label: lbl('License / POR No.', 'લાયસન્સ / POR નં.'), ph: 'CA/...' },
              ].map((f) => (
                <div key={f.key}>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    {f.label}
                  </label>
                  <input
                    type="text"
                    value={meta[f.key as keyof ReportMetadata]}
                    onChange={(e) => setField(f.key as keyof ReportMetadata, e.target.value)}
                    placeholder={f.ph}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {err && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800">
              {err}
            </div>
          )}

          <p className="text-[11px] text-slate-500">{t(UI_TEXT.disclaimerShort, lang)}</p>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-end gap-2">
          <button
            onClick={() => onPrintPreview(options)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-100"
          >
            <Printer className="w-4 h-4" />
            {lbl('Print / Vector PDF', 'પ્રિન્ટ / વેક્ટર PDF')}
          </button>
          <button
            onClick={handleGenerate}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-800 text-white text-xs font-semibold hover:bg-blue-900 disabled:opacity-60"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {options.format === 'summary'
              ? lbl('Download Summary PDF', 'સારાંશ PDF ડાઉનલોડ')
              : lbl('Download Detailed PDF', 'વિગતવાર PDF ડાઉનલોડ')}
          </button>
        </div>
      </div>
    </div>
  );
}
