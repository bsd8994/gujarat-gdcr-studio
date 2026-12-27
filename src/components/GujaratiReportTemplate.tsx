import { getAuthorityById } from '../data/authorities';
import { AMENDMENTS } from '../data/amendments';
import { JANTRI_META } from '../data/rules/feesAndJantri';
import { evaluateNegativeListForPlot, getApplicableRegulationsForPlot } from '../engine/complianceEngine';
import { formatInr, round2, sqmToSqft, sqmToSqyd } from '../engine/unitConversions';
import type {
  ComplianceResult,
  JantriFeeResult,
  LanguageMode,
  PlotInput,
  RegulationSection,
  ReportOptions,
} from '../types/gdcr';
import { UI_TEXT, t } from '../i18n/translations';

interface GujaratiReportTemplateProps {
  input: PlotInput;
  result: ComplianceResult;
  jantriResult?: JantriFeeResult;
  options: ReportOptions;
  diagramPng?: string | null;
}

interface RegulationPageChunk {
  part: 'I' | 'II' | 'III';
  partLabelEn: string;
  partLabelGu: string;
  chunkIndex: number;
  totalChunks: number;
  items: RegulationSection[];
}

function balancedChunks<T>(arr: T[], maxPerPage: number): T[][] {
  if (arr.length === 0) return [];
  const numPages = Math.ceil(arr.length / maxPerPage);
  const perPage = Math.ceil(arr.length / numPages);
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += perPage) {
    out.push(arr.slice(i, i + perPage));
  }
  return out;
}

export function GujaratiReportTemplate({
  input,
  result,
  jantriResult,
  options,
  diagramPng,
}: GujaratiReportTemplateProps) {
  const lang: LanguageMode = options.language;
  const auth = getAuthorityById(input.authorityId);
  const meta = input.metadata;
  const negList = evaluateNegativeListForPlot(input.zone, result.effectiveRoadWidthM);
  const applicable = getApplicableRegulationsForPlot(input, result);
  const today = new Date().toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const label = (en: string, gu: string) =>
    lang === 'en' ? en : lang === 'gu' ? gu : `${en} / ${gu}`;

  // Clean stacked bilingual display so English & Gujarati remain spacious and legible
  const biText = (
    en: string,
    gu: string,
    optionsText?: { enClass?: string; guClass?: string }
  ) => {
    if (lang === 'en') return <span className={optionsText?.enClass}>{en}</span>;
    if (lang === 'gu') return <span className={optionsText?.guClass}>{gu}</span>;
    return (
      <div className="space-y-1">
        <div className={optionsText?.enClass ?? 'text-slate-900'}>{en}</div>
        <div className={optionsText?.guClass ?? 'text-slate-800'}>{gu}</div>
      </div>
    );
  };

  // Group applicable regulations by Part with balanced rows-per-page limits
  // so every single .pdf-a4-page fits comfortably within A4 (794 x 1122 px) with zero orphans
  const maxRegsPerPage = lang === 'both' ? 6 : 10;
  const partDefs: Array<{
    part: 'I' | 'II' | 'III';
    en: string;
    gu: string;
    items: RegulationSection[];
  }> = [
    {
      part: 'I',
      en: 'Part I - Procedure & Administration',
      gu: 'ભાગ 1 - પ્રક્રિયા અને વહીવટ',
      items: applicable.partI,
    },
    {
      part: 'II',
      en: 'Part II - Planning Regulations',
      gu: 'ભાગ 2 - આયોજન નિયમો',
      items: applicable.partII,
    },
    {
      part: 'III',
      en: 'Part III - Performance & Safety',
      gu: 'ભાગ 3 - કામગીરી અને સલામતી',
      items: applicable.partIII,
    },
  ];

  const regPages: RegulationPageChunk[] = [];
  for (const pd of partDefs) {
    const chunks = balancedChunks(pd.items, maxRegsPerPage);
    chunks.forEach((items, idx) => {
      regPages.push({
        part: pd.part,
        partLabelEn: pd.en,
        partLabelGu: pd.gu,
        chunkIndex: idx + 1,
        totalChunks: chunks.length,
        items,
      });
    });
  }

  const thStyle =
    'border border-slate-400/70 bg-slate-100 px-2.5 py-2 text-left font-semibold text-slate-900 text-[10.5px] leading-[1.35]';
  const thNavyStyle =
    'border border-blue-900/25 bg-[#1e3a8a] px-2.5 py-2 text-left font-semibold text-white text-[10.5px] leading-[1.35]';
  const tdStyle =
    'border border-slate-400/60 px-2.5 py-2 text-slate-900 text-[10.5px] leading-[1.45] align-top';

  const pageFooter = (extra?: string) => (
    <div className="mt-auto pt-3 border-t border-slate-300 text-[9.5px] leading-[1.4] text-slate-700">
      <strong>{label('Note', 'નોંધ')}:</strong> {t(UI_TEXT.disclaimerShort, lang)}
      {extra ? ` | ${extra}` : ''}
    </div>
  );

  const sectionTitle = (en: string, gu: string, subtitle?: React.ReactNode) => (
    <div className="mb-3">
      <h2 className="text-[13.5px] font-bold text-[#1e3a8a] border-b-2 border-[#1e3a8a] pb-1.5 leading-[1.35]">
        {lang === 'both' ? (
          <span>
            {en} <span className="font-semibold text-blue-700">| {gu}</span>
          </span>
        ) : (
          label(en, gu)
        )}
      </h2>
      {subtitle && <div className="text-[10.5px] text-slate-600 mt-1.5 leading-[1.4]">{subtitle}</div>}
    </div>
  );

  return (
    <div id="gujarati-pdf-root">
      {/* PAGE 1: SUMMARY COVER */}
      <div className="pdf-a4-page" data-pdf-page="1">
        <div className="bg-[#1e3a8a] text-white rounded-lg p-4 mb-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-blue-200 font-semibold">
                {label(
                  'Gujarat Comprehensive GDCR (2017 - Dec 2026)',
                  'ગુજરાત વ્યાપક GDCR (2017 - ડિસેમ્બર 2026)'
                )}
              </p>
              <h1 className="text-[18px] font-bold mt-1 leading-[1.25]">
                {options.format === 'summary'
                  ? label('Plot Compliance Summary Report', 'પ્લોટ નિયમ પાલન સારાંશ રિપોર્ટ')
                  : label('Detailed CGDCR Compliance Report', 'વિગતવાર CGDCR નિયમ પાલન રિપોર્ટ')}
              </h1>
              <p className="text-[11px] text-blue-100 mt-1 leading-[1.3]">
                {t(auth.name, lang)} | {t(UI_TEXT.zones[input.zone], lang)}
              </p>
            </div>
            <div className="text-right text-[10px] text-blue-100 shrink-0">
              <div>{today}</div>
              <div className="mt-1 px-2.5 py-0.5 rounded bg-blue-800/80 font-semibold">
                {auth.category}
              </div>
            </div>
          </div>
        </div>

        {/* Project / Plot Metadata */}
        <table className="w-full border-collapse table-fixed mb-3">
          <colgroup>
            <col className="w-[21%]" />
            <col className="w-[29%]" />
            <col className="w-[21%]" />
            <col className="w-[29%]" />
          </colgroup>
          <tbody>
            <tr>
              <th className={thStyle}>{label('Project Name', 'પ્રોજેક્ટનું નામ')}</th>
              <td className={tdStyle}>{meta?.projectName || '-'}</td>
              <th className={thStyle}>{label('Owner / Client', 'માલિક / ક્લાયન્ટ')}</th>
              <td className={tdStyle}>{meta?.ownerName || '-'}</td>
            </tr>
            <tr>
              <th className={thStyle}>{label('Survey / FP No.', 'સર્વે / FP નં.')}</th>
              <td className={tdStyle}>{meta?.surveyOrFpNo || '-'}</td>
              <th className={thStyle}>{label('TP Scheme / City', 'TP સ્કીમ / શહેર')}</th>
              <td className={tdStyle}>
                {[meta?.tpSchemeNo, meta?.villageOrCity].filter(Boolean).join(' | ') || '-'}
              </td>
            </tr>
            <tr>
              <th className={thStyle}>{label('Building Type', 'બાંધકામનો પ્રકાર')}</th>
              <td className={tdStyle}>{t(UI_TEXT.buildingTypes[input.buildingType], lang)}</td>
              <th className={thStyle}>{label('Road Width', 'રોડની પહોળાઈ')}</th>
              <td className={tdStyle}>
                {result.effectiveRoadWidthM} m{input.cornerPlot ? ' (Corner / કોર્નર)' : ''}
              </td>
            </tr>
            <tr>
              <th className={thStyle}>{label('Plot Dimensions', 'પ્લોટ માપ')}</th>
              <td className={tdStyle}>
                {input.widthM} m × {input.depthM} m
              </td>
              <th className={thStyle}>{label('Total Plot Area', 'કુલ પ્લોટ વિસ્તાર')}</th>
              <td className={tdStyle}>
                {result.plotAreaSqm.toLocaleString('en-IN')} sq m ({round2(sqmToSqyd(result.plotAreaSqm)).toLocaleString('en-IN')} sq yd)
              </td>
            </tr>
          </tbody>
        </table>

        {/* KPI Cards */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="border border-slate-300 rounded-md p-2 bg-slate-50">
            <div className="text-[10px] text-slate-600 font-semibold leading-[1.3]">{t(UI_TEXT.kpi.maxBua, lang)}</div>
            <div className="text-[15.5px] font-bold text-blue-900 mt-0.5">
              {result.totalMaxBuaSqm.toLocaleString('en-IN')} sq m
            </div>
            <div className="text-[10px] text-slate-600">
              {round2(sqmToSqft(result.totalMaxBuaSqm)).toLocaleString('en-IN')} sq ft
            </div>
          </div>
          <div className="border border-slate-300 rounded-md p-2 bg-slate-50">
            <div className="text-[10px] text-slate-600 font-semibold leading-[1.3]">{t(UI_TEXT.kpi.maxFsi, lang)}</div>
            <div className="text-[15.5px] font-bold text-blue-900 mt-0.5">{result.totalMaxFsi}</div>
            <div className="text-[10px] text-slate-600">
              Base {result.baseFsi} + Chg. {result.chargeableFsi}
            </div>
          </div>
          <div className="border border-slate-300 rounded-md p-2 bg-slate-50">
            <div className="text-[10px] text-slate-600 font-semibold leading-[1.3]">{t(UI_TEXT.kpi.maxHeight, lang)}</div>
            <div className="text-[15.5px] font-bold text-blue-900 mt-0.5">
              {result.maxPermissibleHeightM} m
            </div>
            <div className="text-[10px] text-slate-600">~{result.estimatedMaxFloors} floors</div>
          </div>
          <div className="border border-slate-300 rounded-md p-2 bg-slate-50">
            <div className="text-[10px] text-slate-600 font-semibold leading-[1.3]">{t(UI_TEXT.kpi.groundCoverage, lang)}</div>
            <div className="text-[15.5px] font-bold text-slate-900 mt-0.5">{result.groundCoveragePct}%</div>
            <div className="text-[10px] text-slate-600">{result.buildableFootprintSqm.toLocaleString('en-IN')} sq m</div>
          </div>
          <div className="border border-slate-300 rounded-md p-2 bg-slate-50">
            <div className="text-[10px] text-slate-600 font-semibold leading-[1.3]">{t(UI_TEXT.kpi.parkingReq, lang)}</div>
            <div className="text-[15.5px] font-bold text-slate-900 mt-0.5">
              {result.parkingAreaSqm.toLocaleString('en-IN')} sq m
            </div>
            <div className="text-[10px] text-slate-600">
              {result.parkingPctRequired}% | ~{result.estimatedCarSpaces} ECS
            </div>
          </div>
          <div className="border border-slate-300 rounded-md p-2 bg-slate-50">
            <div className="text-[10px] text-slate-600 font-semibold leading-[1.3]">{t(UI_TEXT.kpi.staircaseMin, lang)}</div>
            <div className="text-[15.5px] font-bold text-slate-900 mt-0.5">{result.staircaseMinWidthM} m</div>
            <div className="text-[10px] text-slate-600 leading-[1.3]">
              {result.requiresDualStaircase
                ? label('Dual Staircase', 'બે સીડી જરૂરી')
                : label('Single Min (Reg. 15.9.6)', 'એક સીડી (નિયમ 15.9.6)')}
            </div>
          </div>
        </div>

        {/* Diagram & Optional Uploaded Sketch */}
        {(options.includeDiagram && diagramPng) || (options.includeSketchImage && input.geometry?.sketchDataUrl) ? (
          <div className={`grid gap-3 mb-3 ${options.includeSketchImage && input.geometry?.sketchDataUrl ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {options.includeDiagram && diagramPng && (
              <div className="border border-slate-300 rounded-md p-2 bg-white">
                <div className="text-[10px] font-semibold text-slate-600 mb-1">
                  {label('2D Buildable Envelope Diagram', '2D બાંધકામ અને માર્જિન નકશો')}
                </div>
                <img src={diagramPng} alt="Plot Diagram" className="w-full max-h-[210px] object-contain mx-auto" />
              </div>
            )}
            {options.includeSketchImage && input.geometry?.sketchDataUrl && (
              <div className="border border-slate-300 rounded-md p-2 bg-white">
                <div className="text-[10px] font-semibold text-slate-600 mb-1">
                  {label('Uploaded Plot Sketch', 'અપલોડ કરેલો પ્લોટ સ્કેચ')} ({input.geometry.sourceName})
                </div>
                <img
                  src={input.geometry.sketchDataUrl}
                  alt="Uploaded Sketch"
                  className="w-full max-h-[210px] object-contain mx-auto"
                />
              </div>
            )}
          </div>
        ) : null}

        {/* Key Compliance Flags (capped so Page 1 always fits A4 cleanly) */}
        <div className="mb-3">
          <h2 className="text-[11.5px] font-bold text-slate-800 uppercase tracking-wide border-b border-slate-300 pb-1 mb-2">
            {label('Key Compliance Checks & Advisories', 'મુખ્ય નિયમ ચકાસણી અને સૂચનો')}
          </h2>
          <div className="space-y-1.5">
            {result.flags.slice(0, lang === 'both' ? 4 : 6).map((f) => (
              <div
                key={f.code}
                className={`p-2 rounded border text-[10.5px] leading-[1.4] ${
                  f.severity === 'critical'
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : f.severity === 'warning'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : f.severity === 'pass'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-blue-50 border-blue-200 text-blue-900'
                }`}
              >
                <div className="font-bold">
                  {t(f.title, lang)} <span className="font-normal opacity-80">[{f.citation}]</span>
                </div>
                <div className="mt-0.5">{t(f.detail, lang)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Optional Jantri Summary on Page 1 if summary mode */}
        {options.includeJantri && jantriResult && options.format === 'summary' && (
          <table className="w-full border-collapse table-fixed mb-3">
            <colgroup>
              <col className="w-[70%]" />
              <col className="w-[30%]" />
            </colgroup>
            <thead>
              <tr>
                <th className={thNavyStyle} colSpan={2}>
                  {label('Indicative Jantri & Development-Charge Estimate', 'સૂચક જંત્રી અને વિકાસ શુલ્ક અંદાજ')}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={tdStyle}>{label('Stamp Duty + Registration (4.9% + 1%)', 'સ્ટેમ્પ ડ્યુટી + રજીસ્ટ્રેશન')}</td>
                <td className={`${tdStyle} font-semibold text-right`}>{formatInr(jantriResult.totalConveyanceDuty)}</td>
              </tr>
              <tr>
                <td className={tdStyle}>{label('Chargeable FSI + Dev. Charge + Scrutiny', 'ચાર્જેબલ FSI + વિકાસ શુલ્ક + સ્ક્રૂટિની')}</td>
                <td className={`${tdStyle} font-semibold text-right`}>{formatInr(jantriResult.totalPermissionFees)}</td>
              </tr>
              <tr>
                <td className={`${tdStyle} font-bold bg-slate-50`}>{label('Grand Estimated Total', 'કુલ અંદાજિત ખર્ચ')}</td>
                <td className={`${tdStyle} font-bold bg-slate-50 text-right text-blue-900`}>{formatInr(jantriResult.grandTotalOutlay)}</td>
              </tr>
            </tbody>
          </table>
        )}

        {pageFooter()}
      </div>

      {/* DETAILED PAGES */}
      {options.format === 'detailed' && (
        <>
          {/* PAGE 2: FSI, MARGINS, PARKING, STAIRCASE */}
          <div className="pdf-a4-page" data-pdf-page="2">
            {sectionTitle(
              '1. Detailed CGDCR Parameter & Formula Schedule',
              '1. વિગતવાર CGDCR પરિમાણ અને ગણતરી કોષ્ટક',
              `${t(auth.name, lang)} | Zone ${input.zone} | Road ${result.effectiveRoadWidthM} m`
            )}
            <table className="w-full border-collapse table-fixed mb-6">
              <colgroup>
                <col className="w-[24%]" />
                <col className="w-[19%]" />
                <col className="w-[35%]" />
                <col className="w-[22%]" />
              </colgroup>
              <thead>
                <tr>
                  <th className={thNavyStyle}>{label('Parameter', 'પરિમાણ')}</th>
                  <th className={thNavyStyle}>{label('Result', 'પરિણામ')}</th>
                  <th className={thNavyStyle}>{label('Formula / Basis', 'સૂત્ર / આધાર')}</th>
                  <th className={thNavyStyle}>{label('Citation', 'સંદર્ભ')}</th>
                </tr>
              </thead>
              <tbody>
                {result.formulaRows.map((row, idx) => (
                  <tr key={idx}>
                    <td className={`${tdStyle} font-semibold`}>
                      {biText(row.parameter.en, row.parameter.gu, {
                        enClass: 'font-semibold text-slate-900',
                        guClass: 'font-medium text-slate-600',
                      })}
                    </td>
                    <td className={`${tdStyle} font-semibold text-slate-900`}>{row.value}</td>
                    <td className={tdStyle}>{row.formula}</td>
                    <td className={tdStyle}>{row.citation}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {sectionTitle(
              '2. Parking, Basement Ramp & Fire Safety Specifications',
              '2. પાર્કિંગ, બેઝમેન્ટ રેમ્પ અને ફાયર સેફ્ટી વિગતો'
            )}
            <table className="w-full border-collapse table-fixed mb-4">
              <colgroup>
                <col className="w-[26%]" />
                <col className="w-[24%]" />
                <col className="w-[26%]" />
                <col className="w-[24%]" />
              </colgroup>
              <tbody>
                <tr>
                  <th className={thStyle}>{label('Min Parking Clear Height (Reg. 13.2.3)', 'પાર્કિંગ ક્લિયર ઊંચાઈ')}</th>
                  <td className={tdStyle}>{result.parkingClearHeightM} m</td>
                  <th className={thStyle}>{label('Estimated Car Spaces', 'અંદાજિત કાર સ્પેસ')}</th>
                  <td className={tdStyle}>~{result.estimatedCarSpaces} ECS</td>
                </tr>
                <tr>
                  <th className={thStyle}>{label('Basement Ramp (Table 13.5)', 'બેઝમેન્ટ રેમ્પ (ટેબલ 13.5)')}</th>
                  <td className={tdStyle}>
                    Min {result.basementRampSpec.minWidthM} m | Slope {result.basementRampSpec.maxSlope} ({result.basementRampSpec.rampCount} ramp)
                  </td>
                  <th className={thStyle}>{label('Fire NOC / Refuge Area', 'ફાયર NOC / રેફ્યુજ એરિયા')}</th>
                  <td className={tdStyle}>
                    {result.requiresFireNoc ? label('Fire NOC Required', 'ફાયર NOC જરૂરી') : label('Standard', 'સામાન્ય')}
                    {' | '}
                    {result.refugeAreaRequired ? label('Refuge >25m Req.', 'રેફ્યુજ >25મી. જરૂરી') : label('No Refuge', 'જરૂરી નથી')}
                  </td>
                </tr>
              </tbody>
            </table>

            {pageFooter()}
          </div>

          {/* PAGE 3: NEGATIVE LIST & PERMISSIBLE USES */}
          <div className="pdf-a4-page" data-pdf-page="3">
            {sectionTitle(
              '3. Zone-Wise Negative-List & Permissible Uses (Nov 25, 2026)',
              '3. ઝોન-વાઇઝ નેગેટિવ-લિસ્ટ અને માન્ય ઉપયોગો (25 નવે. 2026)',
              label(
                `Evaluated for Zone ${input.zone} on a ${result.effectiveRoadWidthM} m abutting road.`,
                `ઝોન ${input.zone} અને ${result.effectiveRoadWidthM} મી. રોડ માટે મૂલ્યાંકન.`
              )
            )}
            <table className="w-full border-collapse table-fixed mb-4">
              <colgroup>
                <col className="w-[27%]" />
                <col className="w-[18%]" />
                <col className="w-[55%]" />
              </colgroup>
              <thead>
                <tr>
                  <th className={thNavyStyle}>{label('Activity / Use', 'પ્રવૃત્તિ / ઉપયોગ')}</th>
                  <th className={thNavyStyle}>{label('Status', 'સ્થિતિ')}</th>
                  <th className={thNavyStyle}>{label('Condition / Reason', 'શરત / કારણ')}</th>
                </tr>
              </thead>
              <tbody>
                {negList.map((ev) => (
                  <tr key={ev.activity.id}>
                    <td className={tdStyle}>
                      {biText(ev.activity.name.en, ev.activity.name.gu, {
                        enClass: 'font-semibold text-slate-900',
                        guClass: 'font-medium text-slate-600',
                      })}
                    </td>
                    <td
                      className={`${tdStyle} font-semibold ${
                        ev.status === 'permissible'
                          ? 'text-emerald-800 bg-emerald-50/50'
                          : ev.status === 'conditional'
                          ? 'text-amber-800 bg-amber-50/50'
                          : 'text-rose-800 bg-rose-50/50'
                      }`}
                    >
                      {biText(
                        UI_TEXT.permissionLabels[ev.status].en,
                        UI_TEXT.permissionLabels[ev.status].gu,
                        { enClass: 'font-semibold', guClass: 'font-medium opacity-90' }
                      )}
                    </td>
                    <td className={tdStyle}>{biText(ev.reason.en, ev.reason.gu)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {pageFooter()}
          </div>

          {/* PAGE 4: JANTRI/FEES, CHECKLIST, AMENDMENTS & SIGN-OFF */}
          <div className="pdf-a4-page" data-pdf-page="4">
            {options.includeJantri && jantriResult && (
              <div className="mb-4">
                {sectionTitle(
                  '4. Jantri, Chargeable FSI & Development-Charge Estimate',
                  '4. જંત્રી, ચાર્જેબલ FSI અને વિકાસ શુલ્ક અંદાજ'
                )}
                <table className="w-full border-collapse table-fixed mb-1.5">
                  <colgroup>
                    <col className="w-[26%]" />
                    <col className="w-[24%]" />
                    <col className="w-[26%]" />
                    <col className="w-[24%]" />
                  </colgroup>
                  <tbody>
                    <tr>
                      <th className={thStyle}>{label('Jantri Land Value', 'જંત્રી જમીન મૂલ્ય')}</th>
                      <td className={tdStyle}>{formatInr(jantriResult.jantriLandValue)}</td>
                      <th className={thStyle}>{label('Taxable Base', 'કરપાત્ર આધાર')}</th>
                      <td className={tdStyle}>
                        {formatInr(jantriResult.taxableValuationBase)} ({jantriResult.valuationBasisUsed.toUpperCase()})
                      </td>
                    </tr>
                    <tr>
                      <th className={thStyle}>{label(`Stamp Duty (${jantriResult.effectiveStampDutyPercent}%)`, `સ્ટેમ્પ ડ્યુટી (${jantriResult.effectiveStampDutyPercent}%)`)}</th>
                      <td className={tdStyle}>{formatInr(jantriResult.totalStampDuty)}</td>
                      <th className={thStyle}>{label('Registration Fee', 'રજીસ્ટ્રેશન ફી')}</th>
                      <td className={tdStyle}>{formatInr(jantriResult.registrationFee)}</td>
                    </tr>
                    <tr>
                      <th className={thStyle}>{label('Chargeable FSI Cost', 'ચાર્જેબલ FSI કિંમત')}</th>
                      <td className={tdStyle}>{formatInr(jantriResult.chargeableFsiCost)}</td>
                      <th className={thStyle}>{label('Dev. Charge + Scrutiny', 'વિકાસ શુલ્ક + સ્ક્રૂટિની')}</th>
                      <td className={tdStyle}>
                        {formatInr(jantriResult.developmentCharge + jantriResult.scrutinyFee)}
                      </td>
                    </tr>
                    <tr>
                      <th className={thStyle}>{label('Betterment + NA Premium', 'બેટરમેન્ટ + NA પ્રીમિયમ')}</th>
                      <td className={tdStyle}>{formatInr(jantriResult.totalOptionalCharges)}</td>
                      <th className={`${thStyle} bg-blue-50 text-blue-900`}>{label('Grand Total Outlay', 'કુલ અંદાજિત ખર્ચ')}</th>
                      <td className={`${tdStyle} font-bold bg-blue-50 text-blue-900`}>{formatInr(jantriResult.grandTotalOutlay)}</td>
                    </tr>
                  </tbody>
                </table>
                <p className="text-[9.5px] text-slate-600 leading-[1.35]">{t(JANTRI_META.draftStatusNote, lang)}</p>
              </div>
            )}

            <div className="mb-4">
              {sectionTitle(
                '5. Part I Approval & Document Checklist',
                '5. ભાગ-1 મંજૂરી અને દસ્તાવેજ ચેકલિસ્ટ'
              )}
              <table className="w-full border-collapse table-fixed">
                <colgroup>
                  <col className="w-[18%]" />
                  <col className="w-[58%]" />
                  <col className="w-[24%]" />
                </colgroup>
                <thead>
                  <tr>
                    <th className={thNavyStyle}>{label('Stage', 'તબક્કો')}</th>
                    <th className={thNavyStyle}>{label('Requirement', 'જરૂરિયાત')}</th>
                    <th className={thNavyStyle}>{label('Citation', 'સંદર્ભ')}</th>
                  </tr>
                </thead>
                <tbody>
                  {result.applicableChecklist.map((c, idx) => (
                    <tr key={idx}>
                      <td className={`${tdStyle} font-semibold`}>
                        {biText(c.stage.en, c.stage.gu, {
                          enClass: 'font-semibold text-slate-900',
                          guClass: 'font-medium text-slate-600',
                        })}
                      </td>
                      <td className={tdStyle}>{biText(c.item.en, c.item.gu)}</td>
                      <td className={tdStyle}>{c.citation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pageFooter()}
          </div>

          {/* PAGE 5: KEY AMENDMENTS & SIGN-OFF */}
          <div className="pdf-a4-page" data-pdf-page="5">
            <div className="mb-6">
              {sectionTitle(
                '6. Key Recent Amendments Referenced (2017 - Dec 2026)',
                '6. સંદર્ભિત મુખ્ય તાજેતરના સુધારાઓ (2017 - ડિસેમ્બર 2026)'
              )}
              <table className="w-full border-collapse table-fixed">
                <colgroup>
                  <col className="w-[18%]" />
                  <col className="w-[62%]" />
                  <col className="w-[20%]" />
                </colgroup>
                <thead>
                  <tr>
                    <th className={thNavyStyle}>{label('Date', 'તારીખ')}</th>
                    <th className={thNavyStyle}>{label('Amendment', 'સુધારો')}</th>
                    <th className={thNavyStyle}>{label('Status', 'સ્થિતિ')}</th>
                  </tr>
                </thead>
                <tbody>
                  {AMENDMENTS.slice(0, 8).map((a) => (
                    <tr key={a.id}>
                      <td className={`${tdStyle} font-semibold`}>{a.date}</td>
                      <td className={tdStyle}>{biText(a.title.en, a.title.gu)}</td>
                      <td className={tdStyle}>
                        {biText(UI_TEXT.statusLabels[a.status].en, UI_TEXT.statusLabels[a.status].gu)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Sign-off Block */}
            <div className="border border-slate-300 rounded-md p-4 bg-slate-50 grid grid-cols-2 gap-8 text-[10.5px]">
              <div>
                <div className="font-bold text-slate-800">{label('Owner / Applicant Verification', 'માલિક / અરજદાર ચકાસણી')}</div>
                <div className="mt-10 border-t border-slate-400 pt-1.5 text-slate-600">
                  {meta?.ownerName || label('Signature & Date', 'સહી અને તારીખ')}
                </div>
              </div>
              <div>
                <div className="font-bold text-slate-800">{label('Licensed Architect / Engineer (POR)', 'લાયસન્સ ધરાવતા આર્કિટેક્ટ / POR')}</div>
                <div className="mt-10 border-t border-slate-400 pt-1.5 text-slate-600">
                  {[meta?.architectName, meta?.architectLicenseNo].filter(Boolean).join(' | ') ||
                    label('Signature, Seal & License No.', 'સહી, સિક્કો અને લાયસન્સ નં.')}
                </div>
              </div>
            </div>

            {pageFooter()}
          </div>

          {/* PAGES 6+: APPLICABLE CGDCR REGULATIONS — SPLIT BY PART WITH PROPER READABLE FONTS */}
          {regPages.map((chunk, pageIdx) => (
            <div
              key={`${chunk.part}-${chunk.chunkIndex}`}
              className="pdf-a4-page"
              data-pdf-page={6 + pageIdx}
            >
              {sectionTitle(
                `7. Applicable CGDCR Regulations - ${chunk.partLabelEn}${chunk.totalChunks > 1 ? ` (${chunk.chunkIndex}/${chunk.totalChunks})` : ''}`,
                `7. લાગુ પડતા CGDCR નિયમો - ${chunk.partLabelGu}${chunk.totalChunks > 1 ? ` (${chunk.chunkIndex}/${chunk.totalChunks})` : ''}`,
                pageIdx === 0
                  ? label(
                      `Showing ${applicable.partI.length} Part I, ${applicable.partII.length} Part II, and ${applicable.partIII.length} Part III regulations applicable to Zone ${input.zone}, ${result.plotAreaSqm.toLocaleString('en-IN')} sq m, ${result.effectiveRoadWidthM} m road.`,
                      `ઝોન ${input.zone}, ${result.plotAreaSqm.toLocaleString('en-IN')} ચો.મી., ${result.effectiveRoadWidthM} મી. રોડ માટે ભાગ 1 (${applicable.partI.length}), ભાગ 2 (${applicable.partII.length}) અને ભાગ 3 (${applicable.partIII.length}) ના લાગુ નિયમો.`
                    )
                  : label(
                      `Continued — ${applicable.all.length} total applicable regulations across Parts I, II & III.`,
                      `ચાલુ — ભાગ 1, 2 અને 3 હેઠળ કુલ ${applicable.all.length} લાગુ નિયમો.`
                    )
              )}
              <table className="w-full border-collapse table-fixed mb-4">
                <colgroup>
                  <col className="w-[10%]" />
                  <col className="w-[14%]" />
                  <col className="w-[26%]" />
                  <col className="w-[50%]" />
                </colgroup>
                <thead>
                  <tr>
                    <th className={thNavyStyle}>{label('Part', 'ભાગ')}</th>
                    <th className={thNavyStyle}>{label('Clause', 'નિયમ')}</th>
                    <th className={thNavyStyle}>{label('Title', 'શીર્ષક')}</th>
                    <th className={thNavyStyle}>{label('Applicable Summary', 'લાગુ સારાંશ')}</th>
                  </tr>
                </thead>
                <tbody>
                  {chunk.items.map((sec) => (
                    <tr key={sec.id}>
                      <td className={`${tdStyle} font-semibold text-blue-900 bg-blue-50/40`}>
                        {lang === 'gu' ? `ભાગ ${sec.part}` : `Part ${sec.part}`}
                      </td>
                      <td className={`${tdStyle} font-semibold text-slate-900`}>{sec.regNumber}</td>
                      <td className={tdStyle}>
                        {biText(sec.title.en, sec.title.gu, {
                          enClass: 'font-semibold text-slate-900',
                          guClass: 'font-semibold text-slate-800',
                        })}
                      </td>
                      <td className={tdStyle}>
                        {biText(sec.summary.en, sec.summary.gu, {
                          enClass: 'text-slate-900',
                          guClass: 'text-slate-800',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {pageFooter()}
            </div>
          ))}
        </>
      )}
    </div>
  );
}
