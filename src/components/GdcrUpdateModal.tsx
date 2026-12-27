import { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  RefreshCw,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import {
  BUILT_IN_VERSION,
  DEFAULT_OFFICIAL_SOURCES,
  DEFAULT_UPDATE_FEED_URL,
  buildSampleUpdatePackJson,
} from '../engine/gdcrUpdater';
import type { GdcrUpdateCheckResult, GdcrUpdateState, LanguageMode } from '../types/gdcr';

interface GdcrUpdateModalProps {
  open: boolean;
  onClose: () => void;
  lang: LanguageMode;
  updateState: GdcrUpdateState;
  customFeedUrl: string;
  checking: boolean;
  lastResult: GdcrUpdateCheckResult | null;
  lastError: string | null;
  onlineAmendmentCount: number;
  onlineRegulationCount: number;
  onlineFormCount: number;
  onOneClickUpdate: (feedUrlOverride?: string) => Promise<void>;
  onSaveFeedUrl: (url: string) => void;
  onImportJsonText: (jsonText: string) => void;
  onResetUpdates: () => void;
}

export function GdcrUpdateModal({
  open,
  onClose,
  lang,
  updateState,
  customFeedUrl,
  checking,
  lastResult,
  lastError,
  onlineAmendmentCount,
  onlineRegulationCount,
  onlineFormCount,
  onOneClickUpdate,
  onSaveFeedUrl,
  onImportJsonText,
  onResetUpdates,
}: GdcrUpdateModalProps) {
  const [urlDraft, setUrlDraft] = useState(customFeedUrl);
  const [localMsg, setLocalMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const lbl = (en: string, gu: string) =>
    lang === 'en' ? en : lang === 'gu' ? gu : `${en} / ${gu}`;

  const activeVersion = updateState.pack?.feedVersion ?? BUILT_IN_VERSION;
  const sources = updateState.pack?.officialSources ?? DEFAULT_OFFICIAL_SOURCES;
  const lastCheckedText = updateState.lastCheckedAt
    ? new Date(updateState.lastCheckedAt).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : lbl('Not checked yet', 'હજી તપાસ્યું નથી');

  const handleSaveUrlAndUpdate = async () => {
    setLocalMsg(null);
    onSaveFeedUrl(urlDraft.trim());
    await onOneClickUpdate(urlDraft.trim() || DEFAULT_UPDATE_FEED_URL);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLocalMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        onImportJsonText(String(reader.result ?? ''));
        setLocalMsg(lbl('Update pack imported successfully!', 'અપડેટ પેક સફળતાપૂર્વક ઉમેરાયું!'));
      } catch (err) {
        setLocalMsg(err instanceof Error ? err.message : 'Invalid JSON update pack.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDownloadSample = () => {
    const blob = new Blob([buildSampleUpdatePackJson()], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gdcr-update-pack-template.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[1px]">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <RefreshCw className={`w-4 h-4 text-blue-800 ${checking ? 'animate-spin' : ''}`} />
              {lbl('One-Click Online GDCR Update', 'એક ક્લિકમાં ઓનલાઈન GDCR અપડેટ')}
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {lbl(
                'Fetch the latest Gujarat CGDCR amendments, regulations & forms directly into your browser.',
                'નવા ગુજરાત CGDCR સુધારા, નિયમો અને ફોર્મ્સ સીધા એક ક્લિકમાં અપડેટ કરો.'
              )}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {/* Status Card */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[10.5px] uppercase tracking-wide text-slate-500 font-semibold">
                  {lbl('Current GDCR Feed Version', 'હાલનું GDCR વર્ઝન')}
                </div>
                <div className="text-base font-bold text-slate-900 font-mono mt-0.5">
                  v{activeVersion}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {lbl('Last checked', 'છેલ્લે તપાસ્યું')}: {lastCheckedText}
                </div>
              </div>
              <button
                onClick={() => onOneClickUpdate()}
                disabled={checking}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-800 text-white font-semibold hover:bg-blue-900 disabled:opacity-60 shadow-sm transition"
              >
                <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
                {checking
                  ? lbl('Updating...', 'અપડેટ થઈ રહ્યું છે...')
                  : lbl('Update GDCR Now', 'હમણાં GDCR અપડેટ કરો')}
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200 text-[11px]">
              <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 font-medium">
                {lbl('Online Amendments', 'ઓનલાઈન સુધારા')}: <strong>{onlineAmendmentCount}</strong>
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 font-medium">
                {lbl('Online Regulations', 'ઓનલાઈન નિયમો')}: <strong>{onlineRegulationCount}</strong>
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 font-medium">
                {lbl('Online Forms', 'ઓનલાઈન ફોર્મ્સ')}: <strong>{onlineFormCount}</strong>
              </span>
            </div>
          </div>

          {/* Feedback Banners */}
          {lastError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 text-rose-900 p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <div>
                <div className="font-semibold">{lbl('Update check failed', 'અપડેટ નિષ્ફળ')}</div>
                <div className="text-[11px] mt-0.5">{lastError}</div>
              </div>
            </div>
          )}

          {lastResult && !lastError && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-900 p-3 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <div>
                <div className="font-semibold">
                  {lastResult.upToDate
                    ? lbl(
                        `You are up to date (v${lastResult.feedVersion})`,
                        `તમારી એપ અપ-ટૂ-ડેટ છે (v${lastResult.feedVersion})`
                      )
                    : lbl(
                        `Updated to v${lastResult.feedVersion}!`,
                        `v${lastResult.feedVersion} પર અપડેટ થયું!`
                      )}
                </div>
                <div className="text-[11px] mt-0.5">
                  {lbl(
                    `+${lastResult.newAmendments} new / ${lastResult.updatedAmendments} updated amendments • +${lastResult.newRegulations} regulations • +${lastResult.newForms} forms`,
                    `+${lastResult.newAmendments} નવા / ${lastResult.updatedAmendments} અપડેટ સુધારા • +${lastResult.newRegulations} નિયમો • +${lastResult.newForms} ફોર્મ્સ`
                  )}
                </div>
              </div>
            </div>
          )}

          {localMsg && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 text-blue-900 p-2.5 text-[11px] font-medium">
              {localMsg}
            </div>
          )}

          {/* Optional Custom Feed URL */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold text-slate-700">
              {lbl('Update Feed URL (Optional)', 'અપડેટ ફીડ URL (વૈકલ્પિક)')}
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                placeholder={DEFAULT_UPDATE_FEED_URL}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-blue-600 outline-none"
              />
              <button
                onClick={handleSaveUrlAndUpdate}
                disabled={checking}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
              >
                {lbl('Save & Sync', 'સેવ અને અપડેટ')}
              </button>
            </div>
            <p className="text-[10.5px] text-slate-500">
              {lbl(
                'Leave blank to use the default live GitHub Pages feed (./gdcr-updates.json).',
                'ડિફોલ્ટ લાઇવ ફીડ (./gdcr-updates.json) વાપરવા માટે ખાલી રાખો.'
              )}
            </p>
          </div>

          {/* Local JSON Pack Import */}
          <div className="rounded-xl border border-dashed border-slate-300 p-3.5 flex flex-wrap items-center justify-between gap-2 bg-white">
            <div>
              <div className="font-semibold text-slate-800">
                {lbl('Import Local Update Pack (.json)', 'લોકલ અપડેટ પેક ઉમેરો (.json)')}
              </div>
              <div className="text-[10.5px] text-slate-500">
                {lbl(
                  'Add new custom or authority-specific amendments offline.',
                  'ઓફલાઇન નવા સુધારાઓ અથવા સ્થાનિક સત્તામંડળના નિયમો ઉમેરો.'
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadSample}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-medium hover:bg-slate-50"
              >
                <Download className="w-3.5 h-3.5" />
                {lbl('Template', 'ટેમ્પલેટ')}
              </button>
              <button
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800"
              >
                <Upload className="w-3.5 h-3.5" />
                {lbl('Import JSON', 'JSON આયાત')}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Official Portals */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-700">
              {lbl('Official Gujarat Verification Portals', 'સત્તાવાર ગુજરાત ચકાસણી પોર્ટલ્સ')}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {sources.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 hover:bg-blue-50 hover:border-blue-200 text-slate-700 hover:text-blue-900 transition"
                >
                  <span className="font-medium truncate">
                    {lang === 'gu' ? src.label.gu : src.label.en}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-70" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs">
          <button
            onClick={() => {
              onResetUpdates();
              setLocalMsg(lbl('Reset to built-in CGDCR dataset.', 'મૂળ CGDCR ડેટા પર રીસેટ કર્યું.'));
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-600 font-medium hover:bg-slate-100"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {lbl('Reset to Built-In', 'મૂળ ડેટા રીસેટ')}
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800"
          >
            {lbl('Done', 'પૂર્ણ')}
          </button>
        </div>
      </div>
    </div>
  );
}
