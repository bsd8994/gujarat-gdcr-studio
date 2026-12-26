import { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileDown,
  FileSpreadsheet,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Ruler,
  Sparkles,
  Upload,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  parsePlotDataFile,
  SAMPLE_PLOT_CSV,
  SAMPLE_PLOT_JSON,
  type ParsedPlotData,
} from '../engine/plotDataParser';
import {
  calculateBoundingBoxM,
  calculateEdgeLengthsM,
  calculatePolygonArea,
  calibratePixelsPerMeter,
  isIrregularPolygon,
} from '../engine/plotGeometry';
import { extractPlotFromSketchImage } from '../engine/sketchExtractor';
import { ftToM, round2, sqmToSqft, sqmToSqyd } from '../engine/unitConversions';
import { loadGeminiKey, loadGeminiModel } from '../utils/storage';
import type {
  ExtractedSketchResult,
  LanguageMode,
  PlotInput,
  Point2D,
} from '../types/gdcr';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PlotUploadViewProps {
  lang: LanguageMode;
  onApplyPlot: (patch: Partial<PlotInput>) => void;
  onOpenAiSettings: () => void;
  onApplyAndExport: (patch: Partial<PlotInput>) => void;
}

type ToolMode = 'calibrate' | 'trace';

export function PlotUploadView({
  lang,
  onApplyPlot,
  onOpenAiSettings,
  onApplyAndExport,
}: PlotUploadViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [parsedData, setParsedData] = useState<ParsedPlotData | null>(null);
  const [dataFileName, setDataFileName] = useState<string>('');

  // Sketch canvas state
  const [sketchUrl, setSketchUrl] = useState<string | null>(null);
  const [sketchName, setSketchName] = useState<string>('');
  const [imgSize, setImgSize] = useState<{ w: number; h: number }>({ w: 800, h: 520 });
  const [toolMode, setToolMode] = useState<ToolMode>('calibrate');
  const [calibPts, setCalibPts] = useState<Point2D[]>([]);
  const [calibLengthInput, setCalibLengthInput] = useState<number>(15);
  const [calibUnit, setCalibUnit] = useState<'m' | 'ft'>('m');
  const [pixelsPerMeter, setPixelsPerMeter] = useState<number | null>(null);
  const [polyPts, setPolyPts] = useState<Point2D[]>([]);
  const [roadWidthInput, setRoadWidthInput] = useState<number>(18);

  // Optional AI reading state
  const [aiBusy, setAiBusy] = useState(false);
  const [aiErr, setAiErr] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<ExtractedSketchResult | null>(null);
  const [aiConfirmEdits, setAiConfirmEdits] = useState<Partial<PlotInput>>({});

  const lbl = (en: string, gu: string) =>
    lang === 'en' ? en : lang === 'gu' ? gu : `${en} / ${gu}`;

  const downloadSample = (kind: 'csv' | 'json') => {
    const content = kind === 'csv' ? SAMPLE_PLOT_CSV : SAMPLE_PLOT_JSON;
    const blob = new Blob([content], { type: kind === 'csv' ? 'text/csv' : 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gujarat_plot_sample.${kind}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileSelected = async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    setAiResult(null);
    setAiErr(null);

    if (['csv', 'json', 'txt'].includes(ext)) {
      const text = await file.text();
      setDataFileName(file.name);
      setParsedData(parsePlotDataFile(file.name, text));
      return;
    }

    if (ext === 'pdf') {
      try {
        const buf = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
        const page = await pdf.getPage(1);
        const vp = page.getViewport({ scale: 1.6 });
        const canvas = document.createElement('canvas');
        canvas.width = vp.width;
        canvas.height = vp.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable.');
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
        const dataUrl = canvas.toDataURL('image/png');
        setSketchUrl(dataUrl);
        setSketchName(file.name);
        setImgSize({ w: vp.width, h: vp.height });
        setCalibPts([]);
        setPolyPts([]);
        setPixelsPerMeter(null);
        setToolMode('calibrate');
      } catch (e) {
        setAiErr(e instanceof Error ? e.message : 'Failed to render PDF sketch.');
      }
      return;
    }

    if (file.type.startsWith('image/') || ['png', 'jpg', 'jpeg', 'webp', 'svg'].includes(ext)) {
      const reader = new FileReader();
      reader.onload = () => {
        const url = String(reader.result);
        const img = new Image();
        img.onload = () => {
          setImgSize({ w: img.naturalWidth || 800, h: img.naturalHeight || 520 });
        };
        img.src = url;
        setSketchUrl(url);
        setSketchName(file.name);
        setCalibPts([]);
        setPolyPts([]);
        setPixelsPerMeter(null);
        setToolMode('calibrate');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * imgSize.w;
    const y = ((e.clientY - rect.top) / rect.height) * imgSize.h;
    const pt = { x, y };

    if (toolMode === 'calibrate') {
      if (calibPts.length >= 2) {
        setCalibPts([pt]);
        setPixelsPerMeter(null);
      } else {
        const next = [...calibPts, pt];
        setCalibPts(next);
        if (next.length === 2) {
          const lenM = calibUnit === 'ft' ? ftToM(calibLengthInput) : calibLengthInput;
          try {
            setPixelsPerMeter(calibratePixelsPerMeter(next[0], next[1], lenM));
          } catch {
            setPixelsPerMeter(null);
          }
        }
      }
    } else {
      setPolyPts((prev) => [...prev, pt]);
    }
  };

  const applyCalibration = () => {
    if (calibPts.length < 2) return;
    const lenM = calibUnit === 'ft' ? ftToM(calibLengthInput) : calibLengthInput;
    try {
      setPixelsPerMeter(calibratePixelsPerMeter(calibPts[0], calibPts[1], lenM));
      setToolMode('trace');
    } catch {
      setPixelsPerMeter(null);
    }
  };

  const tracedArea = pixelsPerMeter ? calculatePolygonArea(polyPts, pixelsPerMeter) : 0;
  const tracedEdges = pixelsPerMeter ? calculateEdgeLengthsM(polyPts, pixelsPerMeter) : [];
  const tracedBox = pixelsPerMeter ? calculateBoundingBoxM(polyPts, pixelsPerMeter) : { widthM: 0, depthM: 0, perimeterM: 0 };

  const buildSketchPatch = (): Partial<PlotInput> => ({
    widthM: tracedBox.widthM || 15,
    depthM: tracedBox.depthM || 20,
    plotAreaSqm: tracedArea || 300,
    roadWidthM: roadWidthInput,
    geometry: {
      sourceName: sketchName || 'uploaded-sketch',
      sourceType: 'sketch',
      vertices: polyPts,
      edgeLengthsM: tracedEdges,
      pixelsPerMeter: pixelsPerMeter ?? undefined,
      isIrregular: polyPts.length >= 3 ? isIrregularPolygon(polyPts) : false,
      sketchDataUrl: sketchUrl ?? undefined,
    },
  });

  const handleRunAiExtract = async () => {
    if (!sketchUrl) return;
    const key = loadGeminiKey();
    if (!key) {
      onOpenAiSettings();
      setAiErr(
        lbl(
          'Add your optional Gemini API key in AI Settings to auto-read sketches — or use the built-in zero-key calibrator below.',
          'AI સ્કેચ રીડિંગ માટે AI સેટિંગ્સમાં API કી ઉમેરો — અથવા નીચેના મેન્યુઅલ કેલિબ્રેટરનો ઉપયોગ કરો.'
        )
      );
      return;
    }
    setAiBusy(true);
    setAiErr(null);
    setAiResult(null);
    try {
      const res = await extractPlotFromSketchImage(sketchUrl, key, loadGeminiModel());
      setAiResult(res);
      setAiConfirmEdits({
        widthM: res.widthM,
        depthM: res.depthM,
        plotAreaSqm: res.areaSqm ?? (res.widthM && res.depthM ? round2(res.widthM * res.depthM) : undefined),
        roadWidthM: res.roadWidthM,
        secondaryRoadWidthM: res.secondaryRoadWidthM,
        cornerPlot: res.cornerPlot,
        zone: res.zoneHint,
        buildingType: res.buildingTypeHint,
      });
    } catch (e) {
      setAiErr(e instanceof Error ? e.message : 'AI extraction failed.');
    } finally {
      setAiBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Drop Zone */}
      <div className="bg-white rounded-2xl border-2 border-dashed border-blue-200 hover:border-blue-400 transition p-6 text-center">
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.json,.txt,.pdf,image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFileSelected(f);
            e.target.value = '';
          }}
        />
        <div className="mx-auto w-12 h-12 rounded-2xl bg-blue-50 text-blue-800 flex items-center justify-center mb-3">
          <Upload className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-slate-900">
          {lbl(
            'Upload Plot Measurements (CSV/JSON/TXT) or Sketch (PNG/JPG/PDF)',
            'પ્લોટ માપ (CSV/JSON/TXT) અથવા સ્કેચ (PNG/JPG/PDF) અપલોડ કરો'
          )}
        </h2>
        <p className="text-xs text-slate-500 max-w-xl mx-auto mt-1">
          {lbl(
            'Calibrate scale directly on any sketch image/PDF to compute exact shoelace area & side lengths, import structured plot data, or optionally run AI auto-read (Gemini Vision).',
            'કોઈપણ સ્કેચ/PDF પર સ્કેલ કેલિબ્રેટ કરીને સચોટ વિસ્તાર અને બાજુના માપ ગણો, ડેટા ફાઇલ ઇમ્પોર્ટ કરો અથવા વૈકલ્પિક AI ઓટો-રીડ વાપરો.'
          )}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-800 text-white text-xs font-semibold hover:bg-blue-900"
          >
            <Upload className="w-4 h-4" />
            {lbl('Choose File / Sketch', 'ફાઇલ / સ્કેચ પસંદ કરો')}
          </button>
          <button
            onClick={() => downloadSample('csv')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" />
            Sample CSV
          </button>
          <button
            onClick={() => downloadSample('json')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" />
            Sample JSON
          </button>
        </div>
      </div>

      {/* Parsed CSV/JSON/TXT Panel */}
      {parsedData && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-emerald-700" />
              <h3 className="text-sm font-bold text-slate-900">{dataFileName}</h3>
            </div>
            <button
              onClick={() => setParsedData(null)}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              {lbl('Dismiss', 'હટાવો')}
            </button>
          </div>

          {parsedData.errors.length > 0 && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 space-y-1">
              {parsedData.errors.map((e, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {e}
                </div>
              ))}
            </div>
          )}

          {parsedData.warnings.length > 0 && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 space-y-1">
              {parsedData.warnings.map((w, i) => (
                <div key={i}>• {w}</div>
              ))}
            </div>
          )}

          {parsedData.errors.length === 0 && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500 text-[10px]">Width / Depth</div>
                  <div className="font-mono-num font-bold text-slate-900 mt-0.5">
                    {parsedData.partial.widthM ?? '—'} m × {parsedData.partial.depthM ?? '—'} m
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500 text-[10px]">Plot Area</div>
                  <div className="font-mono-num font-bold text-slate-900 mt-0.5">
                    {parsedData.partial.plotAreaSqm ?? '—'} sq m
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500 text-[10px]">Road Width</div>
                  <div className="font-mono-num font-bold text-slate-900 mt-0.5">
                    {parsedData.partial.roadWidthM ?? '—'} m
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500 text-[10px]">Zone / Type</div>
                  <div className="font-semibold text-slate-900 mt-0.5">
                    {parsedData.partial.zone ?? 'Current'} • {parsedData.partial.buildingType ?? 'Current'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() =>
                    onApplyPlot({
                      ...parsedData.partial,
                      geometry: {
                        sourceName: dataFileName,
                        sourceType: 'csv',
                        isIrregular: false,
                      },
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {lbl('Apply to Calculator', 'કેલ્ક્યુલેટરમાં લાગુ કરો')}
                </button>
                <button
                  onClick={() =>
                    onApplyAndExport({
                      ...parsedData.partial,
                      geometry: {
                        sourceName: dataFileName,
                        sourceType: 'csv',
                        isIrregular: false,
                      },
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-800 text-white text-xs font-semibold hover:bg-blue-900"
                >
                  <FileDown className="w-4 h-4" />
                  {lbl('Apply & Export PDF', 'લાગુ કરો અને PDF બનાવો')}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Sketch Calibration & Optional AI Studio */}
      {sketchUrl && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-blue-800" />
              <span className="text-sm font-bold text-slate-900">{sketchName}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleRunAiExtract}
                disabled={aiBusy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-700 text-white text-xs font-semibold hover:bg-indigo-800 disabled:opacity-60"
              >
                {aiBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                {lbl('AI Auto-Read Sketch (Optional)', 'AI ઓટો-રીડ સ્કેચ (વૈકલ્પિક)')}
              </button>
              <button
                onClick={() => {
                  setCalibPts([]);
                  setPolyPts([]);
                  setPixelsPerMeter(null);
                  setToolMode('calibrate');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-100"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {lbl('Reset Points', 'રીસેટ')}
              </button>
            </div>
          </div>

          {aiErr && (
            <div className="mx-5 mt-4 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950">
              {aiErr}
            </div>
          )}

          {/* Mandatory Human Review Panel for AI Output */}
          {aiResult && (
            <div className="mx-5 mt-4 rounded-xl bg-indigo-50 border border-indigo-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-indigo-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-700" />
                  {lbl(
                    'AI Extraction — Verify Every Field Before Applying',
                    'AI પરિણામ — લાગુ કરતાં પહેલાં દરેક માપ ચકાસો'
                  )}
                </div>
                <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border border-indigo-200 text-indigo-700">
                  {aiResult.modelUsed}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div>
                  <label className="text-[10px] text-indigo-900 font-semibold">Width (m)</label>
                  <input
                    type="number"
                    value={aiConfirmEdits.widthM ?? ''}
                    onChange={(e) => setAiConfirmEdits((p) => ({ ...p, widthM: Number(e.target.value) || undefined }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-indigo-300 bg-white font-mono-num"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-indigo-900 font-semibold">Depth (m)</label>
                  <input
                    type="number"
                    value={aiConfirmEdits.depthM ?? ''}
                    onChange={(e) => setAiConfirmEdits((p) => ({ ...p, depthM: Number(e.target.value) || undefined }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-indigo-300 bg-white font-mono-num"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-indigo-900 font-semibold">Area (sq m)</label>
                  <input
                    type="number"
                    value={aiConfirmEdits.plotAreaSqm ?? ''}
                    onChange={(e) => setAiConfirmEdits((p) => ({ ...p, plotAreaSqm: Number(e.target.value) || undefined }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-indigo-300 bg-white font-mono-num"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-indigo-900 font-semibold">Road Width (m)</label>
                  <input
                    type="number"
                    value={aiConfirmEdits.roadWidthM ?? ''}
                    onChange={(e) => setAiConfirmEdits((p) => ({ ...p, roadWidthM: Number(e.target.value) || undefined }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-indigo-300 bg-white font-mono-num"
                  />
                </div>
              </div>
              <p className="text-[11px] text-indigo-900/80">{aiResult.extractionNotes}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() =>
                    onApplyPlot({
                      ...aiConfirmEdits,
                      geometry: {
                        sourceName: sketchName,
                        sourceType: 'sketch',
                        isIrregular: false,
                        sketchDataUrl: sketchUrl,
                      },
                    })
                  }
                  className="px-3.5 py-1.5 rounded-lg bg-indigo-700 text-white text-xs font-semibold hover:bg-indigo-800"
                >
                  {lbl('Confirm & Apply AI Values', 'કન્ફર્મ કરી લાગુ કરો')}
                </button>
              </div>
            </div>
          )}

          {/* Calibration Toolbar */}
          <div className="p-4 flex flex-wrap items-center gap-3 text-xs border-b border-slate-100">
            <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden">
              <button
                onClick={() => setToolMode('calibrate')}
                className={`px-3 py-1.5 font-semibold inline-flex items-center gap-1 ${
                  toolMode === 'calibrate' ? 'bg-amber-500 text-white' : 'bg-white text-slate-600'
                }`}
              >
                <Ruler className="w-3.5 h-3.5" />
                {lbl('1. Calibrate Scale', '1. સ્કેલ સેટ કરો')}
              </button>
              <button
                onClick={() => setToolMode('trace')}
                disabled={!pixelsPerMeter}
                className={`px-3 py-1.5 font-semibold disabled:opacity-40 ${
                  toolMode === 'trace' ? 'bg-blue-700 text-white' : 'bg-white text-slate-600'
                }`}
              >
                {lbl('2. Trace Plot Corners', '2. પ્લોટના ખૂણા દોરો')}
              </button>
            </div>

            {toolMode === 'calibrate' && (
              <div className="flex items-center gap-2">
                <span className="text-slate-600">{lbl('Known length:', 'જાણીતું માપ:')}</span>
                <input
                  type="number"
                  min={0.5}
                  step={0.5}
                  value={calibLengthInput}
                  onChange={(e) => setCalibLengthInput(Math.max(0.5, Number(e.target.value) || 1))}
                  className="w-20 px-2 py-1 rounded border border-slate-300 font-mono-num"
                />
                <select
                  value={calibUnit}
                  onChange={(e) => setCalibUnit(e.target.value as 'm' | 'ft')}
                  className="px-2 py-1 rounded border border-slate-300 bg-white"
                >
                  <option value="m">m</option>
                  <option value="ft">ft</option>
                </select>
                {calibPts.length === 2 && (
                  <button
                    onClick={applyCalibration}
                    className="px-2.5 py-1 rounded bg-emerald-700 text-white font-semibold"
                  >
                    {lbl('Set Scale → Trace', 'સ્કેલ સેટ કરો')}
                  </button>
                )}
              </div>
            )}

            <div className="flex items-center gap-2 ml-auto">
              <span className="text-slate-600">{lbl('Road width (m):', 'રોડ (m):')}</span>
              <input
                type="number"
                min={3}
                value={roadWidthInput}
                onChange={(e) => setRoadWidthInput(Math.max(3, Number(e.target.value) || 9))}
                className="w-16 px-2 py-1 rounded border border-slate-300 font-mono-num"
              />
            </div>
          </div>

          {/* Interactive SVG Canvas over Uploaded Sketch */}
          <div className="p-4 bg-slate-100">
            <svg
              viewBox={`0 0 ${imgSize.w} ${imgSize.h}`}
              onClick={handleSvgClick}
              className="w-full max-h-[520px] bg-white rounded-xl border border-slate-300 cursor-crosshair shadow-inner"
            >
              <image href={sketchUrl} x={0} y={0} width={imgSize.w} height={imgSize.h} />
              {/* Calibration line */}
              {calibPts.length === 2 && (
                <line
                  x1={calibPts[0].x}
                  y1={calibPts[0].y}
                  x2={calibPts[1].x}
                  y2={calibPts[1].y}
                  stroke="#f59e0b"
                  strokeWidth="4"
                  strokeDasharray="8 6"
                />
              )}
              {calibPts.map((p, i) => (
                <circle key={`c-${i}`} cx={p.x} cy={p.y} r="7" fill="#f59e0b" stroke="#ffffff" strokeWidth="2" />
              ))}

              {/* Traced plot polygon */}
              {polyPts.length >= 2 && (
                <polygon
                  points={polyPts.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill="rgba(29, 78, 216, 0.22)"
                  stroke="#1d4ed8"
                  strokeWidth="3.5"
                />
              )}
              {polyPts.map((p, i) => (
                <g key={`p-${i}`}>
                  <circle cx={p.x} cy={p.y} r="6.5" fill="#1d4ed8" stroke="#ffffff" strokeWidth="2" />
                  <text x={p.x + 10} y={p.y - 8} fontSize="14" fontWeight="700" fill="#1e3a8a">
                    {i + 1}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          {/* Traced Measurement Summary */}
          {polyPts.length >= 3 && pixelsPerMeter && (
            <div className="p-4 border-t border-slate-200 bg-emerald-50/70 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs space-y-1">
                <div className="font-bold text-emerald-950">
                  {lbl('Traced Plot Area (Shoelace Exact):', 'માપેલો પ્લોટ વિસ્તાર:')} {' '}
                  <span className="font-mono-num">
                    {tracedArea} sq m • {round2(sqmToSqyd(tracedArea))} sq yd • {round2(sqmToSqft(tracedArea))} sq ft
                  </span>
                </div>
                <div className="text-emerald-900 font-mono-num">
                  Bounding: {tracedBox.widthM} m × {tracedBox.depthM} m • Edges: {tracedEdges.join(' m, ')} m
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => onApplyPlot(buildSketchPatch())}
                  className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
                >
                  {lbl('Apply Traced Plot', 'માપેલો પ્લોટ લાગુ કરો')}
                </button>
                <button
                  onClick={() => onApplyAndExport(buildSketchPatch())}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-800 text-white text-xs font-semibold hover:bg-blue-900"
                >
                  <FileDown className="w-4 h-4" />
                  {lbl('Generate PDF Report', 'PDF રિપોર્ટ બનાવો')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
