import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calculator,
  Clock3,
  Columns3,
  FileText,
  IndianRupee,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react';
import { AUTHORITIES } from './data/authorities';
import { AMENDMENTS } from './data/amendments';
import { GDCR_FORMS } from './data/forms';
import { REGULATION_SECTIONS } from './data/regulations';
import {
  DEFAULT_STAMP_DUTY,
  INDICATIVE_DEV_CHARGE_BY_ZONE,
} from './data/rules/feesAndJantri';
import { evaluatePlotCompliance } from './engine/complianceEngine';
import {
  BUILT_IN_VERSION,
  DEFAULT_UPDATE_FEED_URL,
  fetchAndApplyOnlineUpdate,
  importLocalUpdatePack,
  mergeAmendments,
  mergeForms,
  mergeRegulations,
} from './engine/gdcrUpdater';
import { calculateFeesAndJantri } from './engine/jantriCalculator';
import { downloadCompliancePdf } from './engine/pdfReportGenerator';
import { UI_TEXT, t } from './i18n/translations';
import {
  clearOnlineUpdateState,
  loadBookmarks,
  loadCustomUpdateFeedUrl,
  loadGeminiKey,
  loadOnlineUpdateState,
  loadPrefs,
  loadSavedProjects,
  persistBookmarks,
  persistSavedProjects,
  saveCustomUpdateFeedUrl,
  savePrefs,
} from './utils/storage';
import type {
  AppTab,
  GdcrUpdateCheckResult,
  GdcrUpdateState,
  JantriFeeInput,
  LanguageMode,
  PlotInput,
  ReportMetadata,
  ReportOptions,
  SavedProject,
  UnitSystem,
  ViewMode,
} from './types/gdcr';
import { AISettingsDrawer } from './components/AISettingsDrawer';
import { CalculatorView } from './components/CalculatorView';
import { CompareView } from './components/CompareView';
import { FeesJantriView } from './components/FeesJantriView';
import { FormsView } from './components/FormsView';
import { GdcrUpdateModal } from './components/GdcrUpdateModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { GujaratiReportTemplate } from './components/GujaratiReportTemplate';
import { LibraryView } from './components/LibraryView';
import { NegativeListView } from './components/NegativeListView';
import { exportDiagramSvgToPng } from './components/PlotDiagram';
import { PlotUploadView } from './components/PlotUploadView';
import { ReportExportModal } from './components/ReportExportModal';
import { TimelineView } from './components/TimelineView';

const DEFAULT_PLOT: PlotInput = {
  authorityId: 'auda-amc',
  zone: 'R1',
  buildingType: 'apartment',
  widthM: 15,
  depthM: 20,
  plotAreaSqm: 300,
  roadWidthM: 18,
  cornerPlot: false,
  proposedHeightM: 16,
  proposedFloors: 5,
  unitsPerFloor: 2,
  hasBasement: false,
  isInTpScheme: true,
  metadata: {
    projectName: 'Sample Ahmedabad Residence',
    ownerName: '',
    surveyOrFpNo: '',
    tpSchemeNo: '',
    villageOrCity: 'Ahmedabad',
    architectName: '',
    architectLicenseNo: '',
  },
};

export function App() {
  const initialPrefs = loadPrefs();
  const [lang, setLang] = useState<LanguageMode>(initialPrefs.language);
  const [viewMode, setViewMode] = useState<ViewMode>(initialPrefs.viewMode);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>(initialPrefs.unitSystem);
  const [tab, setTab] = useState<AppTab>('calculator');

  const [plotInput, setPlotInput] = useState<PlotInput>(DEFAULT_PLOT);
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>(() => loadSavedProjects());
  const [bookmarks, setBookmarks] = useState<string[]>(() => loadBookmarks());
  const [savedJustNow, setSavedJustNow] = useState(false);

  const [aiOpen, setAiOpen] = useState(false);
  const [hasAiKey, setHasAiKey] = useState(() => Boolean(loadGeminiKey()));
  const [searchOpen, setSearchOpen] = useState(false);
  const [libraryQuery, setLibraryQuery] = useState('');

  // One-click online GDCR update state
  const [updateState, setUpdateState] = useState<GdcrUpdateState>(() => loadOnlineUpdateState());
  const [customFeedUrl, setCustomFeedUrl] = useState<string>(() => loadCustomUpdateFeedUrl());
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [lastUpdateResult, setLastUpdateResult] = useState<GdcrUpdateCheckResult | null>(null);
  const [lastUpdateError, setLastUpdateError] = useState<string | null>(null);
  const [updateToast, setUpdateToast] = useState<string | null>(null);

  const mergedAmendments = useMemo(
    () => mergeAmendments(AMENDMENTS, updateState.pack?.amendments),
    [updateState.pack]
  );
  const mergedRegulations = useMemo(
    () => mergeRegulations(REGULATION_SECTIONS, updateState.pack?.regulations),
    [updateState.pack]
  );
  const mergedForms = useMemo(
    () => mergeForms(GDCR_FORMS, updateState.pack?.forms),
    [updateState.pack]
  );
  const onlineAmendmentIds = useMemo(
    () => new Set((updateState.pack?.amendments ?? []).map((a) => a.id)),
    [updateState.pack]
  );

  const showUpdateToast = (msg: string) => {
    setUpdateToast(msg);
    setTimeout(() => setUpdateToast((cur) => (cur === msg ? null : cur)), 5000);
  };

  const handleOneClickUpdate = async (feedUrlOverride?: string) => {
    const targetUrl = (feedUrlOverride ?? customFeedUrl) || DEFAULT_UPDATE_FEED_URL;
    setCheckingUpdate(true);
    setLastUpdateError(null);
    try {
      const res = await fetchAndApplyOnlineUpdate(targetUrl, updateState.pack);
      setUpdateState({ pack: res.pack, lastCheckedAt: res.checkedAt, sourceUrl: targetUrl });
      setLastUpdateResult(res);
      const total =
        res.newAmendments +
        res.updatedAmendments +
        res.newRegulations +
        res.updatedRegulations +
        res.newForms +
        res.updatedForms;
      if (res.upToDate) {
        showUpdateToast(
          lang === 'gu'
            ? `અપ-ટૂ-ડેટ છે (v${res.feedVersion})`
            : `Up to date (v${res.feedVersion})`
        );
      } else {
        showUpdateToast(
          lang === 'gu'
            ? `અપડેટ થયું! +${total} નવા સુધારા (v${res.feedVersion})`
            : `Updated! ${total} change(s) added (v${res.feedVersion})`
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach online update feed.';
      setLastUpdateError(msg);
      showUpdateToast(lang === 'gu' ? 'ઓનલાઈન અપડેટ નિષ્ફળ' : 'Online update failed');
    } finally {
      setCheckingUpdate(false);
    }
  };

  const handleImportJsonText = (jsonText: string) => {
    setLastUpdateError(null);
    const res = importLocalUpdatePack(jsonText, updateState.pack);
    setUpdateState({ pack: res.pack, lastCheckedAt: res.checkedAt, sourceUrl: 'local-file' });
    setLastUpdateResult(res);
    showUpdateToast(
      lang === 'gu'
        ? `લોકલ અપડેટ પેક ઉમેરાયું (v${res.feedVersion})`
        : `Imported update pack (v${res.feedVersion})`
    );
  };

  const handleResetUpdates = () => {
    clearOnlineUpdateState();
    setUpdateState({ pack: null, lastCheckedAt: null, sourceUrl: DEFAULT_UPDATE_FEED_URL });
    setLastUpdateResult(null);
    setLastUpdateError(null);
    showUpdateToast(lang === 'gu' ? 'મૂળ CGDCR ડેટા રીસેટ થયું' : 'Reset to built-in data');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const compliance = useMemo(() => evaluatePlotCompliance(plotInput), [plotInput]);

  const [feeInput, setFeeInput] = useState<JantriFeeInput>(() => ({
    plotAreaSqm: compliance.plotAreaSqm,
    totalBuaSqm: compliance.totalMaxBuaSqm,
    chargeableFsiAreaSqm: compliance.chargeableBuaSqm,
    jantriLandRatePerSqm: 25000,
    existingConstructionValue: 0,
    deedPrice: 9000000,
    chargeableFsiPercent: DEFAULT_STAMP_DUTY.chargeableFsiPercent,
    devChargeRatePerSqm: INDICATIVE_DEV_CHARGE_BY_ZONE[DEFAULT_PLOT.zone].defaultRate,
    scrutinyFeeRatePerSqm: DEFAULT_STAMP_DUTY.scrutinyFeePerSqm,
    includeStampDuty: true,
    isWomanBuyerExemptReg: false,
    stampDutyBasePercent: DEFAULT_STAMP_DUTY.basePercent,
    surchargePercentOfBase: DEFAULT_STAMP_DUTY.surchargePercentOfBase,
    registrationFeePercent: DEFAULT_STAMP_DUTY.registrationPercent,
    includeBettermentLevy: false,
    bettermentValueIncrease: 0,
    bettermentLevyPercent: DEFAULT_STAMP_DUTY.bettermentLevyPercent,
    includeNaPremium: false,
    naPremiumPercent: DEFAULT_STAMP_DUTY.naPremiumPercent,
  }));

  const feeResult = useMemo(() => calculateFeesAndJantri(feeInput), [feeInput]);

  const [exportOpen, setExportOpen] = useState(false);
  const [reportOptions, setReportOptions] = useState<ReportOptions>({
    format: 'detailed',
    language: initialPrefs.language,
    includeJantri: true,
    includeSketchImage: true,
    includeDiagram: true,
  });
  const [diagramPng, setDiagramPng] = useState<string | null>(null);

  useEffect(() => {
    savePrefs({ language: lang, viewMode, unitSystem });
  }, [lang, viewMode, unitSystem]);

  const handlePatchPlot = (patch: Partial<PlotInput>) => {
    setPlotInput((prev) => ({
      ...prev,
      ...patch,
      metadata: patch.metadata ? { ...prev.metadata, ...patch.metadata } : prev.metadata,
    }));
  };

  const handleSyncFeesFromPlot = () => {
    setFeeInput((prev) => ({
      ...prev,
      plotAreaSqm: compliance.plotAreaSqm,
      totalBuaSqm: compliance.totalMaxBuaSqm,
      chargeableFsiAreaSqm: compliance.chargeableBuaSqm,
      devChargeRatePerSqm: INDICATIVE_DEV_CHARGE_BY_ZONE[plotInput.zone].defaultRate,
    }));
  };

  const handleOpenExport = async () => {
    setReportOptions((prev) => ({ ...prev, language: lang }));
    const png = await exportDiagramSvgToPng('cgdcr-plot-diagram');
    if (png) setDiagramPng(png);
    setExportOpen(true);
  };

  const handleDownloadPdf = async (opts: ReportOptions) => {
    const png = diagramPng || (await exportDiagramSvgToPng('cgdcr-plot-diagram'));
    if (png) setDiagramPng(png);
    // Give React one micro-tick so GujaratiReportTemplate reflects latest options before capture
    await new Promise((r) => setTimeout(r, 80));
    await downloadCompliancePdf(plotInput, compliance, opts, feeResult, png);
  };

  const handlePrintPreview = async (opts: ReportOptions) => {
    setReportOptions(opts);
    const png = diagramPng || (await exportDiagramSvgToPng('cgdcr-plot-diagram'));
    if (png) setDiagramPng(png);
    setExportOpen(false);
    setTimeout(() => window.print(), 180);
  };

  const handleSavePlot = () => {
    const name =
      plotInput.metadata?.projectName?.trim() ||
      `${plotInput.zone} • ${compliance.plotAreaSqm} sq m • ${plotInput.roadWidthM}m Rd`;
    const newItem: SavedProject = {
      id: `p-${Date.now()}`,
      savedAt: new Date().toISOString(),
      label: name,
      input: plotInput,
      jantriInput: feeInput,
    };
    const next = [newItem, ...savedProjects];
    setSavedProjects(next);
    persistSavedProjects(next);
    setSavedJustNow(true);
    setTimeout(() => setSavedJustNow(false), 1800);
  };

  const handleDeleteProject = (id: string) => {
    const next = savedProjects.filter((p) => p.id !== id);
    setSavedProjects(next);
    persistSavedProjects(next);
  };

  const handleToggleBookmark = (id: string) => {
    const next = bookmarks.includes(id)
      ? bookmarks.filter((b) => b !== id)
      : [...bookmarks, id];
    setBookmarks(next);
    persistBookmarks(next);
  };

  const NAV_ITEMS: Array<{ id: AppTab; icon: typeof Calculator; label: typeof UI_TEXT.tabs.calculator }> = [
    { id: 'calculator', icon: Calculator, label: UI_TEXT.tabs.calculator },
    { id: 'upload', icon: Upload, label: UI_TEXT.tabs.upload },
    { id: 'jantri', icon: IndianRupee, label: UI_TEXT.tabs.jantri },
    { id: 'negative-list', icon: ShieldAlert, label: UI_TEXT.tabs.negativeList },
    { id: 'library', icon: BookOpen, label: UI_TEXT.tabs.library },
    { id: 'forms', icon: FileText, label: UI_TEXT.tabs.forms },
    { id: 'timeline', icon: Clock3, label: UI_TEXT.tabs.timeline },
    { id: 'compare', icon: Columns3, label: UI_TEXT.tabs.compare },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Main UI (hidden during @media print) */}
      <div className="no-print flex-1 flex flex-col">
        {/* Top Update Strip with One-Click Online GDCR Update */}
        <div className="bg-[#0f172a] text-slate-200 text-[11px] px-4 py-1.5 font-medium">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="truncate">{t(UI_TEXT.statusStrip, lang)}</span>
              {updateToast && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10.5px] font-semibold">
                  {updateToast}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => setUpdateModalOpen(true)}
                className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-[10.5px] font-mono transition"
                title={lang === 'gu' ? 'અપડેટ વિગતો અને સેટિંગ્સ' : 'Update details & feed settings'}
              >
                v{updateState.pack?.feedVersion ?? BUILT_IN_VERSION}
              </button>
              <button
                onClick={() => handleOneClickUpdate()}
                disabled={checkingUpdate}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-[10.5px] font-semibold transition shadow-sm"
                title={lang === 'gu' ? 'એક ક્લિકમાં ઓનલાઈન GDCR સુધારા અપડેટ કરો' : 'One-click online update for new CGDCR amendments'}
              >
                <RefreshCw className={`w-3 h-3 ${checkingUpdate ? 'animate-spin' : ''}`} />
                <span>
                  {checkingUpdate
                    ? lang === 'gu' ? 'અપડેટ...' : 'Updating...'
                    : lang === 'gu' ? 'GDCR અપડેટ' : 'Update GDCR'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Sticky App Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            {/* Brand */}
            <div className="flex items-center gap-2.5">
              <img src="./icon.svg" alt="Gujarat CGDCR" className="w-9 h-9 rounded-xl shadow-sm" />
              <div>
                <h1 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
                  {t(UI_TEXT.appName, lang)}
                </h1>
                <p className="text-[10.5px] text-slate-500 hidden sm:block">
                  {t(UI_TEXT.appSubtitle, lang)}
                </p>
              </div>
            </div>

            {/* Global Controls */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {/* Prominent Search GDCR Button */}
              <button
                onClick={() => setSearchOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-900 font-semibold hover:bg-blue-100 transition"
                title="Search CGDCR Part I, II, III & Forms (Ctrl+K)"
              >
                <Search className="w-3.5 h-3.5" />
                <span>{t(UI_TEXT.common.searchBtn, lang)}</span>
                <kbd className="hidden lg:inline-block px-1 py-0.2 rounded bg-white border border-blue-200 text-[9.5px] font-mono text-blue-700">
                  Ctrl+K
                </kbd>
              </button>

              <select
                value={plotInput.authorityId}
                onChange={(e) => handlePatchPlot({ authorityId: e.target.value })}
                aria-label="Authority Selector"
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-50 font-semibold text-slate-800 max-w-[170px]"
              >
                {AUTHORITIES.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.shortName} ({a.category})
                  </option>
                ))}
              </select>

              {/* Language Switcher */}
              <div className="inline-flex rounded-lg border border-slate-300 overflow-hidden bg-white">
                {([
                  { id: 'en', label: 'EN' },
                  { id: 'gu', label: 'ગુજ.' },
                  { id: 'both', label: 'EN+ગુજ.' },
                ] as const).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setLang(item.id);
                      setReportOptions((prev) => ({ ...prev, language: item.id }));
                    }}
                    className={`px-2 py-1.5 font-semibold transition ${
                      lang === item.id
                        ? 'bg-blue-800 text-white'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Unit Toggle */}
              <button
                onClick={() => setUnitSystem((u) => (u === 'metric' ? 'gujarat' : 'metric'))}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
              >
                {unitSystem === 'metric' ? t(UI_TEXT.common.metric, lang) : t(UI_TEXT.common.gujarat, lang)}
              </button>

              {/* Simple / Pro Toggle */}
              <button
                onClick={() => setViewMode((v) => (v === 'pro' ? 'simple' : 'pro'))}
                className={`px-2.5 py-1.5 rounded-lg border font-semibold ${
                  viewMode === 'pro'
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                {viewMode === 'pro' ? t(UI_TEXT.common.pro, lang) : t(UI_TEXT.common.simple, lang)}
              </button>

              {/* AI Settings */}
              <button
                onClick={() => setAiOpen(true)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-semibold ${
                  hasAiKey
                    ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
                    : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                }`}
                title={t(UI_TEXT.common.aiSettings, lang)}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden md:inline">AI</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav
            aria-label="Primary Navigation"
            className="max-w-7xl mx-auto px-4 flex items-stretch gap-1 overflow-x-auto border-t border-slate-100"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`flex-1 min-w-fit inline-flex items-center justify-center gap-1.5 px-2.5 py-2 border-b-2 whitespace-nowrap transition ${
                    active
                      ? 'border-blue-800 text-blue-900 bg-blue-50/60'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  {lang === 'both' ? (
                    <span className="flex flex-col items-start leading-tight text-left">
                      <span className="text-[11px] font-semibold">{item.label.en}</span>
                      <span className="text-[9.5px] font-medium opacity-80">{item.label.gu}</span>
                    </span>
                  ) : (
                    <span className="text-[11.5px] font-semibold">{t(item.label, lang)}</span>
                  )}
                  {item.id === 'compare' && savedProjects.length > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold leading-none">
                      {savedProjects.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </header>

        {/* Active View */}
        <main className="max-w-7xl w-full mx-auto px-4 py-5 flex-1">
          {tab === 'calculator' && (
            <CalculatorView
              input={plotInput}
              result={compliance}
              lang={lang}
              viewMode={viewMode}
              unitSystem={unitSystem}
              onChangeInput={handlePatchPlot}
              onSavePlot={handleSavePlot}
              savedJustNow={savedJustNow}
              onOpenExport={handleOpenExport}
              onGoUpload={() => setTab('upload')}
              onGoJantri={() => {
                handleSyncFeesFromPlot();
                setTab('jantri');
              }}
            />
          )}

          {tab === 'upload' && (
            <PlotUploadView
              lang={lang}
              onApplyPlot={(patch) => {
                handlePatchPlot(patch);
                setTab('calculator');
              }}
              onOpenAiSettings={() => setAiOpen(true)}
              onApplyAndExport={(patch) => {
                handlePatchPlot(patch);
                setTab('calculator');
                setTimeout(() => handleOpenExport(), 150);
              }}
            />
          )}

          {tab === 'jantri' && (
            <FeesJantriView
              plotInput={plotInput}
              compliance={compliance}
              feeInput={feeInput}
              feeResult={feeResult}
              lang={lang}
              onChangeFeeInput={(patch) => setFeeInput((p) => ({ ...p, ...patch }))}
              onSyncFromPlot={handleSyncFeesFromPlot}
              onOpenExport={handleOpenExport}
            />
          )}

          {tab === 'negative-list' && (
            <NegativeListView
              defaultZone={plotInput.zone}
              defaultRoadWidthM={plotInput.roadWidthM}
              lang={lang}
            />
          )}

          {tab === 'library' && (
            <LibraryView
              lang={lang}
              bookmarks={bookmarks}
              onToggleBookmark={handleToggleBookmark}
              initialQuery={libraryQuery}
              regulations={mergedRegulations}
            />
          )}

          {tab === 'forms' && (
            <FormsView
              lang={lang}
              plotInput={plotInput}
              compliance={compliance}
              forms={mergedForms}
            />
          )}

          {tab === 'timeline' && (
            <TimelineView
              lang={lang}
              amendments={mergedAmendments}
              onlineAmendmentIds={onlineAmendmentIds}
              checkingUpdate={checkingUpdate}
              onOneClickUpdate={() => handleOneClickUpdate()}
              onOpenUpdateModal={() => setUpdateModalOpen(true)}
            />
          )}

          {tab === 'compare' && (
            <CompareView
              projects={savedProjects}
              lang={lang}
              unitSystem={unitSystem}
              onLoadProject={(proj) => {
                setPlotInput(proj.input);
                if (proj.jantriInput) setFeeInput(proj.jantriInput);
                setTab('calculator');
              }}
              onDeleteProject={handleDeleteProject}
            />
          )}
        </main>

        {/* Footer Disclaimer */}
        <footer className="bg-white border-t border-slate-200 px-4 py-3 text-center text-[11px] text-slate-500">
          {t(UI_TEXT.disclaimerShort, lang)}
        </footer>

        {/* Modals & Drawers */}
        <GlobalSearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          lang={lang}
          regulations={mergedRegulations}
          forms={mergedForms}
          amendments={mergedAmendments}
          onNavigate={(targetTab, prefill) => {
            if (targetTab === 'library' && prefill) setLibraryQuery(prefill);
            setTab(targetTab);
          }}
        />

        <GdcrUpdateModal
          open={updateModalOpen}
          onClose={() => setUpdateModalOpen(false)}
          lang={lang}
          updateState={updateState}
          customFeedUrl={customFeedUrl}
          checking={checkingUpdate}
          lastResult={lastUpdateResult}
          lastError={lastUpdateError}
          onlineAmendmentCount={updateState.pack?.amendments?.length ?? 0}
          onlineRegulationCount={updateState.pack?.regulations?.length ?? 0}
          onlineFormCount={updateState.pack?.forms?.length ?? 0}
          onOneClickUpdate={handleOneClickUpdate}
          onSaveFeedUrl={(url) => {
            setCustomFeedUrl(url);
            saveCustomUpdateFeedUrl(url);
          }}
          onImportJsonText={handleImportJsonText}
          onResetUpdates={handleResetUpdates}
        />

        <AISettingsDrawer
          open={aiOpen}
          onClose={() => setAiOpen(false)}
          lang={lang}
          onSaved={() => setHasAiKey(Boolean(loadGeminiKey()))}
        />

        <ReportExportModal
          open={exportOpen}
          onClose={() => setExportOpen(false)}
          input={plotInput}
          result={compliance}
          jantriResult={feeResult}
          defaultLanguage={lang}
          options={reportOptions}
          onChangeOptions={setReportOptions}
          onUpdateMetadata={(meta: ReportMetadata) =>
            setPlotInput((prev) => ({ ...prev, metadata: meta }))
          }
          onDownload={handleDownloadPdf}
          onPrintPreview={handlePrintPreview}
        />
      </div>

      {/* Off-screen / Print-only HarfBuzz-shaped A4 Gujarati & Bilingual Report */}
      <div className="print-only-report">
        <GujaratiReportTemplate
          input={plotInput}
          result={compliance}
          jantriResult={feeResult}
          options={reportOptions}
          diagramPng={diagramPng}
        />
      </div>
    </div>
  );
}

export default App;
