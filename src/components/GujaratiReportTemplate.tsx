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

  const thStyle =
    'border border-slate-300 bg-slate-100 px-2.5 py-1.5 text-left font-semibold text-slate-800 text-[11px]';
  const tdStyle = 'border border-slate-300 px-2.5 py-1.5 text-slate-800 text-[11px] align-top';

  return (
    <div id="gujarati-pdf-root" className="font-gu">
      {/* PAGE 1: SUMMARY COVER */}
      <div className="pdf-a4-page" data-pdf-page="1">
        <div className="bg-[#1e3a8a] text-white rounded-lg p-5 mb-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-blue-200 font-semibold">
                {label(
                  'Gujarat Comprehensive GDCR (2017–Dec 2026)',
                  'ગુજરાત વ્યાપક GDCR (2017–ડિસેમ્બર 2026)'
                )}
              </p>
              <h1 className="text-xl font-bold mt-1">
                {options.format === 'summary'
                  ? label('Plot Compliance Summary Report', 'પ્લોટ નિયમ પાલન સારાંશ રિપોર્ટ')
                  : label('Detailed CGDCR Compliance Report', 'વિગતવાર CGDCR નિયમ પાલન રિપોર્ટ')}
              </h1>
              <p className="text-xs text-blue-100 mt-1">
                {t(auth.name, lang)} • {t(UI_TEXT.zones[input.zone], lang)}
              </p>
            </div>
            <div className="text-right text-[10px] text-blue-100 shrink-0">
              <div>{today}</div>
              <div className="mt-1 px-2 py-0.5 rounded bg-blue-800/80 font-semibold">
                {auth.category}
              </div>
            </div>
          </div>
        </div>

        {/* Project / Plot Metadata */}
        <table className="w-full border-collapse mb-4">
          <tbody>
            <tr>
              <th className={thStyle}>{label('Project Name', 'પ્રોજેક્ટનું નામ')}</th>
              <td className={tdStyle}>{meta?.projectName || '—'}</td>
              <th className={thStyle}>{label('Owner / Client', 'માલિક / ક્લાયન્ટ')}</th>
              <td className={tdStyle}>{meta?.ownerName || '—'}</td>
            </tr>
            <tr>
              <th className={thStyle}>{label('Survey / FP No.', 'સર્વે / FP નં.')}</th>
              <td className={tdStyle}>{meta?.surveyOrFpNo || '—'}</td>
              <th className={thStyle}>{label('TP Scheme / City', 'TP સ્કીમ / શહેર')}</th>
              <td className={tdStyle}>
                {[meta?.tpSchemeNo, meta?.villageOrCity].filter(Boolean).join(' • ') || '—'}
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
                {result.plotAreaSqm} sq m ({round2(sqmToSqyd(result.plotAreaSqm))} sq yd /{' '}
                {round2(sqmToSqft(result.plotAreaSqm))} sq ft)
              </td>
            </tr>
          </tbody>
        </table>

        {/* KPI Cards */}
        <div className="grid grid-cols-3 gap-2.5 mb-4">
          <div className="border border-slate-300 rounded-md p-2.5 bg-slate-50">
            <div className="text-[10px] text-slate-500 font-semibold">{t(UI_TEXT.kpi.maxBua, lang)}</div>
            <div className="text-base font-bold text-blue-900 mt-0.5">
              {result.totalMaxBuaSqm.toLocaleString('en-IN')} sq m
            </div>
            <div className="text-[9.5px] text-slate-600">
              {round2(sqmToSqft(result.totalMaxBuaSqm)).toLocaleString('en-IN')} sq ft
            </div>
          </div>
          <div className="border border-slate-300 rounded-md p-2.5 bg-slate-50">
            <div className="text-[10px] text-slate-500 font-semibold">{t(UI_TEXT.kpi.maxFsi, lang)}</div>
            <div className="text-base font-bold text-blue-900 mt-0.5">{result.totalMaxFsi}</div>
            <div className="text-[9.5px] text-slate-600">
              Base {result.baseFsi} + Chg. {result.chargeableFsi}
            </div>
          </div>
          <div className="border border-slate-300 rounded-md p-2.5 bg-slate-50">
            <div className="text-[10px] text-slate-500 font-semibold">{t(UI_TEXT.kpi.maxHeight, lang)}</div>
            <div className="text-base font-bold text-blue-900 mt-0.5">
              {result.maxPermissibleHeightM} m
            </div>
            <div className="text-[9.5px] text-slate-600">~{result.estimatedMaxFloors} floors</div>
          </div>
          <div className="border border-slate-300 rounded-md p-2.5 bg-slate-50">
            <div className="text-[10px] text-slate-500 font-semibold">{t(UI_TEXT.kpi.groundCoverage, lang)}</div>
            <div className="text-base font-bold text-slate-900 mt-0.5">{result.groundCoveragePct}%</div>
            <div className="text-[9.5px] text-slate-600">{result.buildableFootprintSqm} sq m</div>
          </div>
          <div className="border border-slate-300 rounded-md p-2.5 bg-slate-50">
            <div className="text-[10px] text-slate-500 font-semibold">{t(UI_TEXT.kpi.parkingReq, lang)}</div>
            <div className="text-base font-bold text-slate-900 mt-0.5">
              {result.parkingAreaSqm.toLocaleString('en-IN')} sq m
            </div>
            <div className="text-[9.5px] text-slate-600">
              {result.parkingPctRequired}% • ~{result.estimatedCarSpaces} ECS
            </div>
          </div>
          <div className="border border-slate-300 rounded-md p-2.5 bg-slate-50">
            <div className="text-[10px] text-slate-500 font-semibold">{t(UI_TEXT.kpi.staircaseMin, lang)}</div>
            <div className="text-base font-bold text-slate-900 mt-0.5">{result.staircaseMinWidthM} m</div>
            <div className="text-[9.5px] text-slate-600">
              {result.requiresDualStaircase
                ? label('Dual Staircase', 'બે સીડી જરૂરી')
                : label('Single Min (Reg. 15.9.6)', 'એક સીડી (નિયમ 15.9.6)')}
            </div>
          </div>
        </div>

        {/* Diagram & Optional Uploaded Sketch */}
        <div className={`grid gap-3 mb-4 ${options.includeSketchImage && input.geometry?.sketchDataUrl ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {options.includeDiagram && diagramPng && (
            <div className="border border-slate-300 rounded-md p-2 bg-white">
              <div className="text-[10px] font-semibold text-slate-600 mb-1">
                {label('2D Buildable Envelope Diagram', '2D બાંધકામ અને માર્જિન નકશો')}
              </div>
              <img src={diagramPng} alt="Plot Diagram" className="w-full max-h-[260px] object-contain" />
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
                className="w-full max-h-[260px] object-contain"
              />
            </div>
          )}
        </div>

        {/* Key Compliance Flags */}
        <div className="mb-3">
          <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-300 pb-1 mb-2">
            {label('Key Compliance Checks & Advisories', 'મુખ્ય નિયમ ચકાસણી અને સૂચનો')}
          </h2>
          <div className="space-y-1.5">
            {result.flags.slice(0, options.format === 'summary' ? 5 : 10).map((f) => (
              <div
                key={f.code}
                className={`p-2 rounded border text-[10.5px] ${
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
                  {t(f.title, lang)} <span className="font-normal opacity-75">[{f.citation}]</span>
                </div>
                <div className="mt-0.5">{t(f.detail, lang)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Optional Jantri Summary on Page 1 if summary mode */}
        {options.includeJantri && jantriResult && options.format === 'summary' && (
          <table className="w-full border-collapse mb-3">
            <thead>
              <tr>
                <th className={thStyle} colSpan={2}>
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

        <div className="mt-4 pt-2 border-t border-slate-200 text-[9.5px] text-slate-500">
          <strong>{label('Disclaimer', 'અસ્વીકરણ')}:</strong> {t(UI_TEXT.disclaimerShort, lang)}
        </div>
      </div>

      {/* DETAILED PAGES */}
      {options.format === 'detailed' && (
        <>
          {/* PAGE 2: FSI, MARGINS, PARKING, STAIRCASE */}
          <div className="pdf-a4-page" data-pdf-page="2">
            <h2 className="text-sm font-bold text-[#1e3a8a] border-b-2 border-[#1e3a8a] pb-1 mb-3">
              {label(
                '1. Detailed CGDCR Parameter & Formula Schedule',
                '1. વિગતવાર CGDCR પરિમાણ અને ગણતરી કોષ્ટક'
              )}
            </h2>
            <table className="w-full border-collapse mb-5">
              <thead>
                <tr>
                  <th className={thStyle}>{label('Parameter', 'પરિમાણ')}</th>
                  <th className={thStyle}>{label('Result', 'પરિણામ')}</th>
                  <th className={thStyle}>{label('Formula / Basis', 'સૂત્ર / આધાર')}</th>
                  <th className={thStyle}>{label('Citation', 'સંદર્ભ')}</th>
                </tr>
              </thead>
              <tbody>
                {result.formulaRows.map((row, idx) => (
                  <tr key={idx}>
                    <td className={`${tdStyle} font-semibold`}>{t(row.parameter, lang)}</td>
                    <td className={tdStyle}>{row.value}</td>
                    <td className={tdStyle}>{row.formula}</td>
                    <td className={tdStyle}>{row.citation}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h2 className="text-sm font-bold text-[#1e3a8a] border-b-2 border-[#1e3a8a] pb-1 mb-3">
              {label(
                '2. Parking, Basement Ramp & Fire Safety Specifications',
                '2. પાર્કિંગ, બેઝમેન્ટ રેમ્પ અને ફાયર સેફ્ટી વિગતો'
              )}
            </h2>
            <table className="w-full border-collapse mb-5">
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
                    Min {result.basementRampSpec.minWidthM} m • Slope {result.basementRampSpec.maxSlope} ({result.basementRampSpec.rampCount} ramp)
                  </td>
                  <th className={thStyle}>{label('Fire NOC / Refuge Area', 'ફાયર NOC / રેફ્યુજ એરિયા')}</th>
                  <td className={tdStyle}>
                    {result.requiresFireNoc ? label('Fire NOC Required', 'ફાયર NOC જરૂરી') : label('Standard', 'સામાન્ય')}
                    {' • '}
                    {result.refugeAreaRequired ? label('Refuge >25m Req.', 'રેફ્યુજ >25મી. જરૂરી') : label('No Refuge', 'જરૂરી નથી')}
                  </td>
                </tr>
              </tbody>
            </table>

            <h2 className="text-sm font-bold text-[#1e3a8a] border-b-2 border-[#1e3a8a] pb-1 mb-3">
              {label(
                '3. Zone-Wise Negative-List & Permissible Uses (Nov 25, 2026)',
                '3. ઝોન-વાઇઝ નેગેટિવ-લિસ્ટ અને માન્ય ઉપયોગો (25 નવે. 2026)'
              )}
            </h2>
            <table className="w-full border-collapse mb-4">
              <thead>
                <tr>
                  <th className={thStyle}>{label('Activity / Use', 'પ્રવૃત્તિ / ઉપયોગ')}</th>
                  <th className={thStyle}>{label('Status', 'સ્થિતિ')}</th>
                  <th className={thStyle}>{label('Condition / Reason', 'શરત / કારણ')}</th>
                </tr>
              </thead>
              <tbody>
                {negList.map((ev) => (
                  <tr key={ev.activity.id}>
                    <td className={`${tdStyle} font-medium`}>{t(ev.activity.name, lang)}</td>
                    <td
                      className={`${tdStyle} font-semibold ${
                        ev.status === 'permissible'
                          ? 'text-emerald-800'
                          : ev.status === 'conditional'
                          ? 'text-amber-800'
                          : 'text-rose-800'
                      }`}
                    >
                      {t(UI_TEXT.permissionLabels[ev.status], lang)}
                    </td>
                    <td className={tdStyle}>{t(ev.reason, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* PAGE 3: JANTRI/FEES, AMENDMENTS, CHECKLIST, SIGN-OFF */}
          <div className="pdf-a4-page" data-pdf-page="3">
            {options.includeJantri && jantriResult && (
              <>
                <h2 className="text-sm font-bold text-[#1e3a8a] border-b-2 border-[#1e3a8a] pb-1 mb-3">
                  {label(
                    '4. Jantri, Chargeable FSI & Development-Charge Estimate',
                    '4. જંત્રી, ચાર્જેબલ FSI અને વિકાસ શુલ્ક અંદાજ'
                  )}
                </h2>
                <table className="w-full border-collapse mb-2">
                  <tbody>
                    <tr>
                      <th className={thStyle}>{label('Jantri Land Value', 'જંત્રી જમીન મૂલ્ય')}</th>
                      <td className={tdStyle}>{formatInr(jantriResult.jantriLandValue)}</td>
                      <th className={thStyle}>{label('Taxable Valuation Base', 'કરપાત્ર મૂલ્યાંકન આધાર')}</th>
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
                      <th className={thStyle}>{label('Development Charge + Scrutiny', 'વિકાસ શુલ્ક + સ્ક્રૂટિની')}</th>
                      <td className={tdStyle}>
                        {formatInr(jantriResult.developmentCharge + jantriResult.scrutinyFee)}
                      </td>
                    </tr>
                    <tr>
                      <th className={thStyle}>{label('Betterment + NA Premium', 'બેટરમેન્ટ + NA પ્રીમિયમ')}</th>
                      <td className={tdStyle}>{formatInr(jantriResult.totalOptionalCharges)}</td>
                      <th className={`${thStyle} bg-blue-50 text-blue-900`}>{label('Grand Estimated Outlay', 'કુલ અંદાજિત ખર્ચ')}</th>
                      <td className={`${tdStyle} font-bold bg-blue-50 text-blue-900`}>{formatInr(jantriResult.grandTotalOutlay)}</td>
                    </tr>
                  </tbody>
                </table>
                <p className="text-[9.5px] text-slate-600 mb-5">{t(JANTRI_META.draftStatusNote, lang)}</p>
              </>
            )}

            <h2 className="text-sm font-bold text-[#1e3a8a] border-b-2 border-[#1e3a8a] pb-1 mb-3">
              {label(
                '5. Part I Approval & Document Checklist',
                '5. ભાગ-1 મંજૂરી અને દસ્તાવેજ ચેકલિસ્ટ'
              )}
            </h2>
            <table className="w-full border-collapse mb-5">
              <thead>
                <tr>
                  <th className={thStyle}>{label('Stage', 'તબક્કો')}</th>
                  <th className={thStyle}>{label('Requirement', 'જરૂરિયાત')}</th>
                  <th className={thStyle}>{label('Citation', 'સંદર્ભ')}</th>
                </tr>
              </thead>
              <tbody>
                {result.applicableChecklist.map((c, idx) => (
                  <tr key={idx}>
                    <td className={`${tdStyle} font-semibold`}>{t(c.stage, lang)}</td>
                    <td className={tdStyle}>{t(c.item, lang)}</td>
                    <td className={tdStyle}>{c.citation}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h2 className="text-sm font-bold text-[#1e3a8a] border-b-2 border-[#1e3a8a] pb-1 mb-3">
              {label(
                '6. Key Recent Amendments Referenced',
                '6. સંદર્ભિત મુખ્ય તાજેતરના સુધારાઓ'
              )}
            </h2>
            <table className="w-full border-collapse mb-5">
              <thead>
                <tr>
                  <th className={thStyle}>{label('Date', 'તારીખ')}</th>
                  <th className={thStyle}>{label('Amendment', 'સુધારો')}</th>
                  <th className={thStyle}>{label('Status', 'સ્થિતિ')}</th>
                </tr>
              </thead>
              <tbody>
                {AMENDMENTS.slice(0, 6).map((a) => (
                  <tr key={a.id}>
                    <td className={`${tdStyle} whitespace-nowrap font-medium`}>{a.date}</td>
                    <td className={tdStyle}>{t(a.title, lang)}</td>
                    <td className={tdStyle}>{t(UI_TEXT.statusLabels[a.status], lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Sign-off Block */}
            <div className="border border-slate-300 rounded-md p-3 bg-slate-50 grid grid-cols-2 gap-6 text-[10.5px] mt-4">
              <div>
                <div className="font-bold text-slate-800">{label('Owner / Applicant', 'માલિક / અરજદાર')}</div>
                <div className="mt-6 border-t border-slate-400 pt-1 text-slate-600">
                  {meta?.ownerName || label('Signature & Date', 'સહી અને તારીખ')}
                </div>
              </div>
              <div>
                <div className="font-bold text-slate-800">{label('Licensed Architect / Engineer (POR)', 'લાયસન્સ ધરાવતા આર્કિટેક્ટ / POR')}</div>
                <div className="mt-6 border-t border-slate-400 pt-1 text-slate-600">
                  {[meta?.architectName, meta?.architectLicenseNo].filter(Boolean).join(' • ') ||
                    label('Signature, Seal & License No.', 'સહી, સિક્કો અને લાયસન્સ નં.')}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-2 border-t border-slate-200 text-[9px] text-slate-500">
              {t(UI_TEXT.disclaimerShort, lang)} • {label('Citations', 'સંદર્ભો')}: {result.citations.join(', ')}
            </div>
          </div>

          {/* PAGE 4: APPLICABLE CGDCR REGULATIONS — PARTS I, II & III */}
          <div className="pdf-a4-page" data-pdf-page="4">
            <h2 className="text-sm font-bold text-[#1e3a8a] border-b-2 border-[#1e3a8a] pb-1 mb-2">
              {label(
                '7. Applicable CGDCR Regulations — Parts I, II & III',
                '7. લાગુ પડતા CGDCR નિયમો — ભાગ 1, 2 અને 3'
              )}
            </h2>
            <p className="text-[10px] text-slate-600 mb-3">
              {label(
                `Showing ${applicable.partI.length} Part I (Procedure), ${applicable.partII.length} Part II (Planning), and ${applicable.partIII.length} Part III (Performance) regulations applicable to Zone ${input.zone}, ${result.plotAreaSqm} sq m, ${result.effectiveRoadWidthM} m road.`,
                `આ પ્લોટ (ઝોન ${input.zone}, ${result.plotAreaSqm} ચો.મી., ${result.effectiveRoadWidthM} મી. રોડ) માટે ભાગ 1 (${applicable.partI.length}), ભાગ 2 (${applicable.partII.length}) અને ભાગ 3 (${applicable.partIII.length}) ના લાગુ નિયમો.`
              )}
            </p>
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className={thStyle}>{label('Part', 'ભાગ')}</th>
                  <th className={thStyle}>{label('Clause', 'નિયમ')}</th>
                  <th className={thStyle}>{label('Title', 'શીર્ષક')}</th>
                  <th className={thStyle}>{label('Applicable Summary', 'લાગુ સારાંશ')}</th>
                </tr>
              </thead>
              <tbody>
                {applicable.all.map((sec) => (
                  <tr key={sec.id}>
                    <td className={`${tdStyle} whitespace-nowrap font-semibold text-blue-900`}>
                      {lang === 'gu' ? `ભાગ ${sec.part}` : `Part ${sec.part}`}
                    </td>
                    <td className={`${tdStyle} whitespace-nowrap font-mono text-[9.5px]`}>{sec.regNumber}</td>
                    <td className={`${tdStyle} font-semibold text-[10px]`}>{t(sec.title, lang)}</td>
                    <td className={`${tdStyle} text-[9.5px] leading-snug`}>{t(sec.summary, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 pt-2 border-t border-slate-200 text-[9px] text-slate-500">
              {t(UI_TEXT.disclaimerShort, lang)}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
