import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  CheckCircle2,
  FileDown,
  Info,
  Upload,
  XCircle,
  IndianRupee,
} from 'lucide-react';
import { getAuthorityById } from '../data/authorities';
import {
  formatArea,
  formatFeetInches,
  formatLength,
  parseFeetInchesText,
  round2,
  sqmToSqft,
  sqmToSqyd,
} from '../engine/unitConversions';
import { UI_TEXT, t } from '../i18n/translations';
import type {
  BuildingType,
  ComplianceResult,
  LanguageMode,
  PlotInput,
  UnitSystem,
  ViewMode,
  ZoneCode,
} from '../types/gdcr';
import { PlotDiagram } from './PlotDiagram';

interface CalculatorViewProps {
  input: PlotInput;
  result: ComplianceResult;
  lang: LanguageMode;
  viewMode: ViewMode;
  unitSystem: UnitSystem;
  onChangeInput: (patch: Partial<PlotInput>) => void;
  onSavePlot: () => void;
  savedJustNow: boolean;
  onOpenExport: () => void;
  onGoUpload: () => void;
  onGoJantri: () => void;
}

const ZONE_OPTIONS: ZoneCode[] = ['R1', 'R2', 'R3', 'C1', 'C2', 'C4', 'TOZ', 'GM', 'CW', 'I1', 'I2'];
const TYPE_OPTIONS: BuildingType[] = [
  'bungalow',
  'apartment',
  'commercial',
  'mixed',
  'institutional',
  'hospital',
  'industrial',
];

export function CalculatorView({
  input,
  result,
  lang,
  viewMode,
  unitSystem,
  onChangeInput,
  onSavePlot,
  savedJustNow,
  onOpenExport,
  onGoUpload,
  onGoJantri,
}: CalculatorViewProps) {
  const authority = getAuthorityById(input.authorityId);
  const [dimUnit, setDimUnit] = useState<'m' | 'ftin'>(unitSystem === 'gujarat' ? 'ftin' : 'm');
  const [widthFtText, setWidthFtText] = useState(() => formatFeetInches(input.widthM));
  const [depthFtText, setDepthFtText] = useState(() => formatFeetInches(input.depthM));
  const [widthFtInvalid, setWidthFtInvalid] = useState(false);
  const [depthFtInvalid, setDepthFtInvalid] = useState(false);
  const editingFieldRef = useRef<'widthM' | 'depthM' | null>(null);

  useEffect(() => {
    setDimUnit(unitSystem === 'gujarat' ? 'ftin' : 'm');
  }, [unitSystem]);

  useEffect(() => {
    if (editingFieldRef.current !== 'widthM') {
      setWidthFtText(formatFeetInches(input.widthM));
      setWidthFtInvalid(false);
    }
  }, [input.widthM]);

  useEffect(() => {
    if (editingFieldRef.current !== 'depthM') {
      setDepthFtText(formatFeetInches(input.depthM));
      setDepthFtInvalid(false);
    }
  }, [input.depthM]);

  const handleWidthDepthChange = (field: 'widthM' | 'depthM', val: number) => {
    const safe = Math.max(0.5, val || 0);
    const nextW = field === 'widthM' ? safe : input.widthM;
    const nextD = field === 'depthM' ? safe : input.depthM;
    onChangeInput({
      [field]: safe,
      plotAreaSqm: round2(nextW * nextD),
      geometry: undefined,
    });
  };

  const handleFtInChange = (field: 'widthM' | 'depthM', raw: string) => {
    if (field === 'widthM') setWidthFtText(raw);
    else setDepthFtText(raw);

    const parsedM = parseFeetInchesText(raw);
    if (parsedM === null) {
      if (field === 'widthM') setWidthFtInvalid(raw.trim().length > 0);
      else setDepthFtInvalid(raw.trim().length > 0);
      return;
    }

    if (field === 'widthM') setWidthFtInvalid(false);
    else setDepthFtInvalid(false);

    // Keep 3-decimal meter precision so round-tripping back to ft-in stays exact
    const roundedM = Math.max(0.5, Math.round(parsedM * 1000) / 1000);
    handleWidthDepthChange(field, roundedM);
  };

  const handleFtInBlur = (field: 'widthM' | 'depthM') => {
    editingFieldRef.current = null;
    if (field === 'widthM') {
      setWidthFtText(formatFeetInches(input.widthM));
      setWidthFtInvalid(false);
    } else {
      setDepthFtText(formatFeetInches(input.depthM));
      setDepthFtInvalid(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* LEFT PANEL: INPUTS */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {lang === 'gu' ? 'પ્લોટની વિગતો દાખલ કરો' : lang === 'en' ? 'Plot Parameters' : 'Plot Parameters / પ્લોટ વિગતો'}
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">{t(authority.cities, lang)}</p>
            </div>
            <button
              onClick={onGoUpload}
              className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100 shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              {lang === 'gu' ? 'સ્કેચ' : 'Sketch'}
            </button>
          </div>

          {input.geometry && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-[11px] text-emerald-900 flex items-center justify-between gap-2">
              <span>
                <strong>{lang === 'gu' ? 'અપલોડેડ:' : 'Loaded:'}</strong> {input.geometry.sourceName}
              </span>
              <span className="font-mono-num font-semibold">
                {formatArea(result.plotAreaSqm, unitSystem)}
              </span>
            </div>
          )}

          {/* Zone & Building Type */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t(UI_TEXT.common.zone, lang)}
              </label>
              <select
                value={input.zone}
                onChange={(e) => onChangeInput({ zone: e.target.value as ZoneCode })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
              >
                {ZONE_OPTIONS.map((z) => (
                  <option key={z} value={z}>
                    {t(UI_TEXT.zones[z], lang)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t(UI_TEXT.common.buildingType, lang)}
              </label>
              <select
                value={input.buildingType}
                onChange={(e) => onChangeInput({ buildingType: e.target.value as BuildingType })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
              >
                {TYPE_OPTIONS.map((bt) => (
                  <option key={bt} value={bt}>
                    {t(UI_TEXT.buildingTypes[bt], lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Plot dimensions (m or ft'-in") */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-700">
                {lang === 'gu'
                  ? 'પ્લોટ માપ (એકમ પસંદ કરો)'
                  : lang === 'en'
                  ? 'Plot Dimensions'
                  : 'Plot Dimensions / પ્લોટ માપ'}
              </span>
              <div className="inline-flex rounded-lg border border-slate-300 overflow-hidden bg-slate-50 text-[10.5px] font-semibold">
                <button
                  type="button"
                  onClick={() => setDimUnit('m')}
                  className={`px-2 py-0.5 transition ${
                    dimUnit === 'm'
                      ? 'bg-blue-800 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  m
                </button>
                <button
                  type="button"
                  onClick={() => setDimUnit('ftin')}
                  className={`px-2 py-0.5 transition ${
                    dimUnit === 'ftin'
                      ? 'bg-blue-800 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  ft&#39;-in&quot;
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 items-stretch">
              <div className="flex flex-col">
                <label className="flex-1 flex items-end text-[11px] font-semibold text-slate-600 mb-1 leading-snug">
                  <span>
                    {t(UI_TEXT.common.plotWidth, lang)} ({dimUnit === 'ftin' ? `ft'-in"` : 'm'})
                  </span>
                </label>
                {dimUnit === 'm' ? (
                  <input
                    type="number"
                    min={0.5}
                    step={0.5}
                    value={input.widthM}
                    onChange={(e) => handleWidthDepthChange('widthM', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-num text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                ) : (
                  <input
                    type="text"
                    inputMode="text"
                    value={widthFtText}
                    placeholder={`30'-6"`}
                    aria-label="Plot Width in feet and inches"
                    onFocus={() => {
                      editingFieldRef.current = 'widthM';
                    }}
                    onChange={(e) => handleFtInChange('widthM', e.target.value)}
                    onBlur={() => handleFtInBlur('widthM')}
                    className={`w-full px-3 py-2 rounded-xl border font-mono-num text-sm outline-none focus:ring-2 ${
                      widthFtInvalid
                        ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-500'
                        : 'border-slate-300 focus:ring-blue-600'
                    }`}
                  />
                )}
                <p
                  className={`text-[10.5px] mt-1 font-mono-num ${
                    dimUnit === 'ftin' && widthFtInvalid ? 'text-rose-600' : 'text-blue-800'
                  }`}
                >
                  {dimUnit === 'ftin'
                    ? widthFtInvalid
                      ? lang === 'gu'
                        ? `દા.ત. 30'-6"`
                        : `Try: 30'-6"`
                      : `= ${round2(input.widthM)} m`
                    : `= ${formatFeetInches(input.widthM)}`}
                </p>
              </div>

              <div className="flex flex-col">
                <label className="flex-1 flex items-end text-[11px] font-semibold text-slate-600 mb-1 leading-snug">
                  <span>
                    {t(UI_TEXT.common.plotDepth, lang)} ({dimUnit === 'ftin' ? `ft'-in"` : 'm'})
                  </span>
                </label>
                {dimUnit === 'm' ? (
                  <input
                    type="number"
                    min={0.5}
                    step={0.5}
                    value={input.depthM}
                    onChange={(e) => handleWidthDepthChange('depthM', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-num text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                ) : (
                  <input
                    type="text"
                    inputMode="text"
                    value={depthFtText}
                    placeholder={`45'-0"`}
                    aria-label="Plot Depth in feet and inches"
                    onFocus={() => {
                      editingFieldRef.current = 'depthM';
                    }}
                    onChange={(e) => handleFtInChange('depthM', e.target.value)}
                    onBlur={() => handleFtInBlur('depthM')}
                    className={`w-full px-3 py-2 rounded-xl border font-mono-num text-sm outline-none focus:ring-2 ${
                      depthFtInvalid
                        ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-500'
                        : 'border-slate-300 focus:ring-blue-600'
                    }`}
                  />
                )}
                <p
                  className={`text-[10.5px] mt-1 font-mono-num ${
                    dimUnit === 'ftin' && depthFtInvalid ? 'text-rose-600' : 'text-blue-800'
                  }`}
                >
                  {dimUnit === 'ftin'
                    ? depthFtInvalid
                      ? lang === 'gu'
                        ? `દા.ત. 45'-0"`
                        : `Try: 45'-0"`
                      : `= ${round2(input.depthM)} m`
                    : `= ${formatFeetInches(input.depthM)}`}
                </p>
              </div>
            </div>

            {dimUnit === 'ftin' && (
              <p className="text-[10px] text-slate-500 leading-snug">
                {lang === 'gu'
                  ? `ફોર્મેટ ઉદાહરણ: 30'-6", 30' 6", 30-6, 30 ft 6 in, અથવા 30.5`
                  : `Formats supported: 30'-6", 30' 6", 30-6, 30 ft 6 in, or 30.5`}
              </p>
            )}
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between text-xs">
            <span className="text-slate-600 font-medium">{t(UI_TEXT.common.plotArea, lang)}</span>
            <span className="font-mono-num font-bold text-slate-900">
              {result.plotAreaSqm} sq m • {round2(sqmToSqyd(result.plotAreaSqm))} sq yd
            </span>
          </div>

          {/* Road Width */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">
                {t(UI_TEXT.common.roadWidth, lang)} (m)
              </label>
              <span className="text-[11px] font-mono-num text-blue-800 font-semibold">
                {formatLength(input.roadWidthM, 'gujarat')}
              </span>
            </div>
            <input
              type="number"
              min={3}
              max={90}
              step={1}
              value={input.roadWidthM}
              onChange={(e) => onChangeInput({ roadWidthM: Math.max(3, Number(e.target.value) || 3) })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-num text-sm focus:ring-2 focus:ring-blue-600 outline-none"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {[6, 9, 12, 18, 24, 30, 36, 45].map((r) => (
                <button
                  key={r}
                  onClick={() => onChangeInput({ roadWidthM: r })}
                  className={`px-2 py-1 rounded-md text-[11px] font-mono-num font-medium border transition ${
                    input.roadWidthM === r
                      ? 'bg-blue-800 text-white border-blue-800'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {r}m
                </button>
              ))}
            </div>
          </div>

          {/* Proposed Height & Floors */}
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                {lang === 'gu' ? 'ઊંચાઈ (m)' : 'Height (m)'}
              </label>
              <input
                type="number"
                min={3}
                max={250}
                step={0.5}
                value={input.proposedHeightM}
                onChange={(e) =>
                  onChangeInput({ proposedHeightM: Math.max(3, Number(e.target.value) || 3) })
                }
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 font-mono-num text-xs focus:ring-2 focus:ring-blue-600 outline-none"
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                {lang === 'gu' ? 'માળ' : 'Floors'}
              </label>
              <input
                type="number"
                min={1}
                max={70}
                value={input.proposedFloors}
                onChange={(e) =>
                  onChangeInput({ proposedFloors: Math.max(1, Number(e.target.value) || 1) })
                }
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 font-mono-num text-xs focus:ring-2 focus:ring-blue-600 outline-none"
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                {lang === 'gu' ? 'એકમ/માળ' : 'Units/Flr'}
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={input.unitsPerFloor}
                onChange={(e) =>
                  onChangeInput({ unitsPerFloor: Math.max(1, Number(e.target.value) || 1) })
                }
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 font-mono-num text-xs focus:ring-2 focus:ring-blue-600 outline-none"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-2 pt-1 text-xs">
            <label className="flex items-center gap-2 cursor-pointer text-slate-700">
              <input
                type="checkbox"
                checked={input.cornerPlot}
                onChange={(e) =>
                  onChangeInput({
                    cornerPlot: e.target.checked,
                    secondaryRoadWidthM: e.target.checked
                      ? input.secondaryRoadWidthM || Math.min(12, input.roadWidthM)
                      : undefined,
                  })
                }
                className="accent-blue-700 rounded"
              />
              {t(UI_TEXT.common.cornerPlot, lang)}
            </label>

            {input.cornerPlot && (
              <div className="pl-6">
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  {t(UI_TEXT.common.secondaryRoad, lang)} (m)
                </label>
                <input
                  type="number"
                  min={3}
                  max={90}
                  value={input.secondaryRoadWidthM ?? 12}
                  onChange={(e) =>
                    onChangeInput({ secondaryRoadWidthM: Math.max(3, Number(e.target.value) || 3) })
                  }
                  className="w-32 px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono-num text-xs"
                />
              </div>
            )}

            <label className="flex items-center gap-2 cursor-pointer text-slate-700">
              <input
                type="checkbox"
                checked={input.isInTpScheme}
                onChange={(e) => onChangeInput({ isInTpScheme: e.target.checked })}
                className="accent-blue-700 rounded"
              />
              {t(UI_TEXT.common.inTpScheme, lang)}
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-slate-700">
              <input
                type="checkbox"
                checked={input.hasBasement}
                onChange={(e) => onChangeInput({ hasBasement: e.target.checked })}
                className="accent-blue-700 rounded"
              />
              {t(UI_TEXT.common.hasBasement, lang)}
            </label>
          </div>

          {/* Primary Actions */}
          <div className="pt-2 flex flex-col gap-2">
            <button
              onClick={onOpenExport}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-800 text-white text-xs font-semibold hover:bg-blue-900 shadow-sm transition"
            >
              <FileDown className="w-4 h-4" />
              {t(UI_TEXT.common.exportPdf, lang)}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={onSavePlot}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50"
              >
                <BookmarkCheck className="w-3.5 h-3.5 text-emerald-700" />
                {savedJustNow ? t(UI_TEXT.common.saved, lang) : t(UI_TEXT.common.save, lang)}
              </button>
              <button
                onClick={onGoJantri}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-teal-200 bg-teal-50 text-teal-900 text-xs font-semibold hover:bg-teal-100"
              >
                <IndianRupee className="w-3.5 h-3.5" />
                {t(UI_TEXT.tabs.jantri, lang)}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: KPIs, DIAGRAM, FLAGS & PRO TABLE */}
      <div className="lg:col-span-8 space-y-5">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-[11px] font-medium text-slate-500">{t(UI_TEXT.kpi.maxBua, lang)}</div>
            <div className="text-xl font-bold text-blue-900 font-mono-num mt-1">
              {formatArea(result.totalMaxBuaSqm, unitSystem)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 font-mono-num">
              {round2(sqmToSqft(result.totalMaxBuaSqm)).toLocaleString('en-IN')} sq ft
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-[11px] font-medium text-slate-500">{t(UI_TEXT.kpi.maxFsi, lang)}</div>
            <div className="text-xl font-bold text-blue-900 font-mono-num mt-1">
              {result.totalMaxFsi}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {result.baseFsi} + {result.chargeableFsi} (30% Jantri)
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-[11px] font-medium text-slate-500">{t(UI_TEXT.kpi.maxHeight, lang)}</div>
            <div className="text-xl font-bold text-slate-900 font-mono-num mt-1">
              {formatLength(result.maxPermissibleHeightM, unitSystem)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              ~{result.estimatedMaxFloors} {lang === 'gu' ? 'માળ અંદાજિત' : 'floors approx.'}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-[11px] font-medium text-slate-500">{t(UI_TEXT.kpi.groundCoverage, lang)}</div>
            <div className="text-xl font-bold text-slate-900 font-mono-num mt-1">
              {result.groundCoveragePct}%
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 font-mono-num">
              {formatArea(result.buildableFootprintSqm, unitSystem)}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-[11px] font-medium text-slate-500">{t(UI_TEXT.kpi.parkingReq, lang)}</div>
            <div className="text-xl font-bold text-slate-900 font-mono-num mt-1">
              {formatArea(result.parkingAreaSqm, unitSystem)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {result.parkingPctRequired}% • ~{result.estimatedCarSpaces} ECS
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-[11px] font-medium text-slate-500">{t(UI_TEXT.kpi.staircaseMin, lang)}</div>
            <div className="text-xl font-bold text-slate-900 font-mono-num mt-1">
              {result.staircaseMinWidthM} m
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {result.requiresDualStaircase
                ? lang === 'gu' ? 'બે સીડી જરૂરી' : 'Dual staircase req.'
                : 'Reg. 15.9.6'}
            </div>
          </div>
        </div>

        {/* Diagram */}
        <PlotDiagram input={input} result={result} lang={lang} unitSystem={unitSystem} />

        {/* Compliance Flags */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-3">
            {lang === 'gu'
              ? 'નિયમ ચકાસણી અને સૂચનો'
              : lang === 'en'
              ? 'Compliance Flags & 2026 Advisories'
              : 'Compliance Flags & 2026 Advisories / નિયમ ચકાસણી અને સૂચનો'}
          </h3>
          <div className="space-y-2.5">
            {result.flags.map((flag) => {
              const style =
                flag.severity === 'critical'
                  ? 'bg-rose-50 border-rose-200 text-rose-950'
                  : flag.severity === 'warning'
                  ? 'bg-amber-50 border-amber-200 text-amber-950'
                  : flag.severity === 'pass'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-blue-50 border-blue-200 text-blue-950';
              const Icon =
                flag.severity === 'critical'
                  ? XCircle
                  : flag.severity === 'warning'
                  ? AlertTriangle
                  : flag.severity === 'pass'
                  ? CheckCircle2
                  : Info;

              return (
                <div key={flag.code} className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs ${style}`}>
                  <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold">{t(flag.title, lang)}</span>
                      <span className="px-1.5 py-0.5 rounded bg-white/70 border border-current/15 font-mono text-[10px]">
                        {flag.citation}
                      </span>
                    </div>
                    <p className="mt-1 opacity-90 leading-relaxed">{t(flag.detail, lang)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pro Mode Formula Table */}
        {viewMode === 'pro' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                {lang === 'gu'
                  ? 'તકનીકી ગણતરી અને નિયમ સંદર્ભ કોષ્ટક'
                  : 'Pro Calculation Schedule & Citations'}
              </h3>
              <span className="text-[11px] font-mono text-slate-500">{authority.category}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-2.5">{lang === 'gu' ? 'પરિમાણ' : 'Parameter'}</th>
                    <th className="px-4 py-2.5">{lang === 'gu' ? 'મૂલ્ય' : 'Value'}</th>
                    <th className="px-4 py-2.5">{lang === 'gu' ? 'સૂત્ર / આધાર' : 'Formula / Basis'}</th>
                    <th className="px-4 py-2.5">{t(UI_TEXT.common.citation, lang)}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.formulaRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 font-semibold text-slate-800">{t(row.parameter, lang)}</td>
                      <td className="px-4 py-2.5 font-mono-num font-medium text-blue-900">{row.value}</td>
                      <td className="px-4 py-2.5 text-slate-600">{row.formula}</td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {row.citation}
                      </td>
                    </tr>
                  ))}
                  {input.hasBasement && (
                    <tr className="hover:bg-slate-50/70 bg-blue-50/30">
                      <td className="px-4 py-2.5 font-semibold text-slate-800">
                        {lang === 'gu' ? 'બેઝમેન્ટ રેમ્પ (ટેબલ 13.5)' : 'Basement Ramp (Table 13.5)'}
                      </td>
                      <td className="px-4 py-2.5 font-mono-num font-medium text-blue-900">
                        Min {result.basementRampSpec.minWidthM} m ({result.basementRampSpec.rampCount} ramp)
                      </td>
                      <td className="px-4 py-2.5 text-slate-600">
                        Max slope {result.basementRampSpec.maxSlope} • Clear ht {result.parkingClearHeightM} m
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500">
                        {result.basementRampSpec.citation}
                      </td>
                    </tr>
                  )}
                  {result.commonPlotRequired && (
                    <tr className="hover:bg-slate-50/70 bg-amber-50/30">
                      <td className="px-4 py-2.5 font-semibold text-slate-800">
                        {t(UI_TEXT.kpi.commonPlot, lang)}
                      </td>
                      <td className="px-4 py-2.5 font-mono-num font-medium text-amber-900">
                        {result.commonPlotSqm} sq m ({result.commonPlotPct}%)
                      </td>
                      <td className="px-4 py-2.5 text-slate-600">
                        Triggered for plots ≥ 2,000 sq m
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500">
                        CGDCR Part II
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
