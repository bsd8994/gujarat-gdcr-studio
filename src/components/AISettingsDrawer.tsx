import { useState } from 'react';
import { KeyRound, ShieldCheck, Trash2, X, Sparkles } from 'lucide-react';
import type { LanguageMode } from '../types/gdcr';
import { loadGeminiKey, loadGeminiModel, saveGeminiKey, saveGeminiModel } from '../utils/storage';
import { DEFAULT_GEMINI_MODEL } from '../engine/sketchExtractor';

interface AISettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: LanguageMode;
  onSaved?: () => void;
}

export function AISettingsDrawer({ open, onClose, lang, onSaved }: AISettingsDrawerProps) {
  const [apiKey, setApiKey] = useState(() => loadGeminiKey());
  const [model, setModel] = useState(() => loadGeminiModel());
  const [savedMsg, setSavedMsg] = useState(false);

  if (!open) return null;

  const lbl = (en: string, gu: string) =>
    lang === 'en' ? en : lang === 'gu' ? gu : `${en} / ${gu}`;

  const handleSave = () => {
    saveGeminiKey(apiKey);
    saveGeminiModel(model || DEFAULT_GEMINI_MODEL);
    setSavedMsg(true);
    onSaved?.();
    setTimeout(() => setSavedMsg(false), 1800);
  };

  const handleClear = () => {
    setApiKey('');
    saveGeminiKey('');
    onSaved?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]">
      <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-700" />
            <h2 className="text-base font-bold text-slate-900">
              {lbl('Optional AI Sketch Reader Settings', 'વૈકલ્પિક AI સ્કેચ રીડર સેટિંગ્સ')}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            aria-label="Close settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
          <div className="rounded-xl bg-blue-50 border border-blue-200 p-3.5 text-blue-950 text-xs leading-relaxed">
            <div className="font-semibold flex items-center gap-1.5 mb-1">
              <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0" />
              {lbl('100% Optional & Private', '100% વૈકલ્પિક અને સુરક્ષિત')}
            </div>
            {lbl(
              'Every CGDCR calculator, Jantri tool, CSV/JSON upload, manual sketch calibrator, and PDF export works completely offline with NO API key. Add a Gemini API key only if you want one-click AI auto-reading of uploaded plot sketches.',
              'તમામ CGDCR કેલ્ક્યુલેટર, જંત્રી ટૂલ, CSV/JSON અપલોડ, મેન્યુઅલ સ્કેચ કેલિબ્રેશન અને PDF રિપોર્ટ કોઈપણ API કી વગર સંપૂર્ણપણે ઓફલાઇન કામ કરે છે. ફક્ત સ્કેચ ઓટો-રીડ કરવા માટે જ Gemini API કી ઉમેરો.'
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              <span className="inline-flex items-center gap-1">
                <KeyRound className="w-3.5 h-3.5" />
                {lbl('Gemini API Key (Session Only)', 'Gemini API કી (માત્ર આ સેશન માટે)')}
              </span>
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIza..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-xs focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
            />
            <p className="text-[11px] text-slate-500 mt-1.5">
              {lbl(
                'Stored only in browser sessionStorage and cleared automatically when you close the app/tab.',
                'માત્ર બ્રાઉઝર sessionStorage માં જ સંગ્રહિત થાય છે અને ટેબ બંધ થતાં આપમેળે સાફ થઈ જાય છે.'
              )}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {lbl('Gemini Vision Model', 'Gemini વિઝન મોડેલ')}
            </label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-xs focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              {lbl('Default: gemini-3.6-flash (editable anytime).', 'ડિફોલ્ટ: gemini-3.6-flash (કોઈપણ સમયે બદલી શકાય).')}
            </p>
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950">
            <strong>{lbl('Human Verification Rule:', 'માનવ ચકાસણી નિયમ:')}</strong>{' '}
            {lbl(
              'AI-extracted plot measurements are never applied automatically. You must verify and confirm every extracted figure before calculating GDCR rules or exporting PDF reports.',
              'AI દ્વારા વાંચેલા માપ આપમેળે લાગુ પડતા નથી. ગણતરી કે PDF પહેલાં દરેક માપ ચકાસીને કન્ફર્મ કરવું જરૂરી છે.'
            )}
          </div>
        </div>

        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
          <button
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-50 border border-rose-200"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {lbl('Clear Key', 'કી હટાવો')}
          </button>
          <div className="flex items-center gap-2">
            {savedMsg && (
              <span className="text-xs font-semibold text-emerald-700">
                {lbl('Saved!', 'સાચવેલ!')}
              </span>
            )}
            <button
              onClick={handleSave}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-800 text-white hover:bg-blue-900"
            >
              {lbl('Save Settings', 'સેટિંગ્સ સાચવો')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
