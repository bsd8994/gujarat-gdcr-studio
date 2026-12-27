import type { ComplianceResult, LanguageMode, PlotInput, UnitSystem } from '../types/gdcr';
import { formatArea, formatLength, round2 } from '../engine/unitConversions';

interface PlotDiagramProps {
  input: PlotInput;
  result: ComplianceResult;
  lang: LanguageMode;
  unitSystem: UnitSystem;
  svgId?: string;
}

export function PlotDiagram({
  input,
  result,
  lang,
  unitSystem,
  svgId = 'cgdcr-plot-diagram',
}: PlotDiagramProps) {
  const vbW = 520;
  const vbH = 380;
  const padX = 76;
  const padTop = 50;
  const padBottom = 86;

  const plotW = Math.max(1, input.widthM);
  const plotD = Math.max(1, input.depthM);
  const availW = vbW - padX * 2;
  const availH = vbH - padTop - padBottom;
  const scale = Math.min(availW / plotW, availH / plotD);

  const rectW = plotW * scale;
  const rectH = plotD * scale;
  const x0 = (vbW - rectW) / 2;
  const y0 = padTop + (availH - rectH) / 2;

  const mFrontPx = result.margins.frontM * scale;
  const mRearPx = result.margins.rearM * scale;
  const mSide1Px = result.margins.side1M * scale;
  const mSide2Px = result.margins.side2M * scale;

  const bx = x0 + mSide1Px;
  const by = y0 + mRearPx;
  const bw = Math.max(0, rectW - mSide1Px - mSide2Px);
  const bh = Math.max(0, rectH - mFrontPx - mRearPx);

  const label = (en: string, gu: string) =>
    lang === 'en' ? en : lang === 'gu' ? gu : `${en} (${gu})`;

  return (
    <div className="rounded-xl border border-slate-200 bg-white blueprint-grid overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 bg-white/90 text-xs">
        <span className="font-semibold text-slate-700">
          {label('Scaled 2D Plot Envelope', '2D પ્લોટ અને માર્જિન નકશો')}
        </span>
        <span className="font-mono-num text-slate-500">
          {formatLength(plotW, unitSystem)} × {formatLength(plotD, unitSystem)} ({formatArea(result.plotAreaSqm, unitSystem)})
        </span>
      </div>

      <svg
        id={svgId}
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto block select-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="setbackHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#f59e0b" strokeWidth="1.2" strokeOpacity="0.45" />
          </pattern>
        </defs>

        <rect width={vbW} height={vbH} fill="#f8fafc" />

        {/* Secondary Road (Corner Plot) */}
        {input.cornerPlot && (
          <g>
            <rect x={x0 - 44} y={y0 - 6} width={38} height={rectH + 46} fill="#cbd5e1" rx="4" />
            <line
              x1={x0 - 25}
              y1={y0 + 4}
              x2={x0 - 25}
              y2={y0 + rectH + 28}
              stroke="#ffffff"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            <text
              x={x0 - 52}
              y={y0 + rectH / 2}
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill="#334155"
              transform={`rotate(-90 ${x0 - 52} ${y0 + rectH / 2})`}
            >
              {lang === 'gu'
                ? `રોડ 2: ${round2(input.secondaryRoadWidthM ?? input.roadWidthM)} મી.`
                : `Road 2: ${round2(input.secondaryRoadWidthM ?? input.roadWidthM)} m`}
            </text>
          </g>
        )}

        {/* Primary Front Road */}
        <rect x={x0 - 24} y={y0 + rectH + 8} width={rectW + 48} height={36} fill="#cbd5e1" rx="4" />
        <line
          x1={x0 - 12}
          y1={y0 + rectH + 26}
          x2={x0 + rectW + 12}
          y2={y0 + rectH + 26}
          stroke="#ffffff"
          strokeWidth="2"
          strokeDasharray="8 8"
        />
        <text
          x={x0 + rectW / 2}
          y={y0 + rectH + 62}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="600"
          fill="#1e293b"
        >
          {lang === 'gu'
            ? `આગળનો રોડ: ${formatLength(input.roadWidthM, unitSystem)}`
            : `Abutting Road: ${formatLength(input.roadWidthM, unitSystem)}`}
        </text>

        {/* Plot Boundary & Setback Hatch */}
        <rect
          x={x0}
          y={y0}
          width={rectW}
          height={rectH}
          fill="url(#setbackHatch)"
          stroke="#0f172a"
          strokeWidth="2.2"
        />

        {/* Buildable Footprint */}
        {!result.isNarrowPlotConflict && bw > 0 && bh > 0 ? (
          <g>
            <rect
              x={bx}
              y={by}
              width={bw}
              height={bh}
              fill="#dbeafe"
              fillOpacity="0.88"
              stroke="#1d4ed8"
              strokeWidth="2"
              rx="2"
            />
            <text
              x={bx + bw / 2}
              y={by + bh / 2 - 8}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#1e3a8a"
            >
              {lang === 'gu' ? 'બાંધકામ વિસ્તાર' : 'Buildable Footprint'}
            </text>
            <text
              x={bx + bw / 2}
              y={by + bh / 2 + 10}
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="#1d4ed8"
            >
              {round2(result.buildableWidthM)} m × {round2(result.buildableDepthM)} m
            </text>
            <text
              x={bx + bw / 2}
              y={by + bh / 2 + 26}
              textAnchor="middle"
              fontSize="10"
              fill="#334155"
            >
              {formatArea(result.buildableFootprintSqm, unitSystem)} ({result.groundCoveragePct}%)
            </text>
          </g>
        ) : (
          <g>
            <rect
              x={x0 + 6}
              y={y0 + 6}
              width={Math.max(10, rectW - 12)}
              height={Math.max(10, rectH - 12)}
              fill="#fee2e2"
              fillOpacity="0.7"
              stroke="#be123c"
              strokeDasharray="4 4"
            />
            <text
              x={x0 + rectW / 2}
              y={y0 + rectH / 2}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="700"
              fill="#9f1239"
            >
              {lang === 'gu' ? 'માર્જિન સંઘર્ષ — ઊંચાઈ/માપ તપાસો' : 'Margin Conflict — Adjust Plot/Height'}
            </text>
          </g>
        )}

        {/* Dimension Annotations for Margins */}
        <text x={x0 + rectW / 2} y={y0 - 12} textAnchor="middle" fontSize="11" fontWeight="600" fill="#475569">
          {lang === 'gu' ? `પાછળનું માર્જિન: ${result.margins.rearM} મી.` : `Rear Margin: ${result.margins.rearM} m`}
        </text>
        <text
          x={x0 + rectW / 2}
          y={y0 + rectH - Math.max(4, mFrontPx / 2 - 4)}
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="600"
          fill="#92400e"
        >
          {lang === 'gu' ? `આગળનું: ${result.margins.frontM} મી.` : `Front: ${result.margins.frontM} m`}
        </text>
        <text
          x={x0 + rectW + 16}
          y={y0 + rectH / 2}
          textAnchor="start"
          fontSize="10"
          fontWeight="600"
          fill="#475569"
        >
          {lang === 'gu' ? `બાજુ: ${result.margins.side2M} મી.` : `S2: ${result.margins.side2M} m`}
        </text>
        {!input.cornerPlot && (
          <text
            x={x0 - 14}
            y={y0 + rectH / 2}
            textAnchor="end"
            fontSize="10"
            fontWeight="600"
            fill="#475569"
          >
            {lang === 'gu' ? `બાજુ: ${result.margins.side1M} મી.` : `S1: ${result.margins.side1M} m`}
          </text>
        )}
      </svg>

      {/* Compact legend */}
      <div className="flex flex-wrap items-center gap-4 px-4 py-2 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-blue-100 border border-blue-700 inline-block" />
          {label('Buildable Area', 'બાંધકામ વિસ્તાર')}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-amber-100 border border-amber-500 inline-block" />
          {label('Required Open Margin', 'જરૂરી ખુલ્લું માર્જિન')}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-slate-300 inline-block" />
          {label('Abutting Road', 'જોડાયેલ રોડ')}
        </span>
      </div>
    </div>
  );
}

/**
 * Rasterizes the rendered SVG plot diagram into a PNG data URL for embedding inside PDF reports.
 */
export async function exportDiagramSvgToPng(svgId = 'cgdcr-plot-diagram'): Promise<string | null> {
  try {
    const svg = document.getElementById(svgId);
    if (!svg) return null;
    const serialized = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    const dataUrl = await new Promise<string | null>((resolve) => {
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 2080;
        canvas.height = 1520;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    });
    return dataUrl;
  } catch {
    return null;
  }
}
