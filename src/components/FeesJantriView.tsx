import { ExternalLink, FileDown, IndianRupee, Info, RefreshCcw } from 'lucide-react';
import { INDICATIVE_DEV_CHARGE_BY_ZONE, JANTRI_META } from '../data/rules/feesAndJantri';
import { formatInr, formatInrCompact, round2, sqmToSqyd } from '../engine/unitConversions';
import { t } from '../i18n/translations';
import type {
  ComplianceResult,
  JantriFeeInput,
  JantriFeeResult,
  LanguageMode,
  PlotInput,
} from '../types/gdcr';

interface FeesJantriViewProps {
  plotInput: PlotInput;
  compliance: ComplianceResult;
  feeInput: JantriFeeInput;
  feeResult: JantriFeeResult;
  lang: LanguageMode;
  onChangeFeeInput: (patch: Partial<JantriFeeInput>) => void;
  onSyncFromPlot: () => void;
  onOpenExport: () => void;
}

export function FeesJantriView({
  plotInput,
  compliance,
  feeInput,
  feeResult,
  lang,
  onChangeFeeInput,
  onSyncFromPlot,
  onOpenExport,
}: FeesJantriViewProps) {
  const devRange = INDICATIVE_DEV_CHARGE_BY_ZONE[plotInput.zone];
  const lbl = (en: string, gu: string) =>
    lang === 'en' ? en : lang === 'gu' ? gu : `${en} / ${gu}`;

  return (
    <div className="space-y-5">
      {/* Status Banner */}
      <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 text-xs text-teal-950">
          <Info className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">
              {lbl(
                `Active Jantri Rates: ${JANTRI_META.activeEffectiveDate} (Nov 2024 Draft Unnotified)`,
                `અમલી જંત્રી દરો: ${JANTRI_META.activeEffectiveDateGu} (નવેમ્બર 2024 ડ્રાફ્ટ અમલમાં નથી)`
              )}
            </div>
            <p className="mt-0.5 text-teal-900/90 leading-relaxed">{t(JANTRI_META.draftStatusNote, lang)}</p>
          </div>
        </div>
        <a
          href={JANTRI_META.portalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-teal-300 text-teal-900 text-xs font-semibold hover:bg-teal-100 shrink-0"
        >
          GARVI Portal <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: INPUTS */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-teal-700" />
              {lbl('Jantri & Development-Charge Inputs', 'જંત્રી અને વિકાસ શુલ્ક વિગતો')}
            </h2>
            <button
              onClick={onSyncFromPlot}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            >
              <RefreshCcw className="w-3 h-3" />
              {lbl('Sync from Plot', 'પ્લોટમાંથી લો')}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {lbl('Plot Area (sq m)', 'પ્લોટ વિસ્તાર (ચો.મી.)')}
              </label>
              <input
                type="number"
                value={feeInput.plotAreaSqm}
                onChange={(e) => onChangeFeeInput({ plotAreaSqm: Math.max(0, Number(e.target.value) || 0) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-num text-xs"
              />
              <span className="text-[10px] text-slate-400">
                {round2(sqmToSqyd(feeInput.plotAreaSqm))} sq yd
              </span>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {lbl('Total BUA (sq m)', 'કુલ BUA (ચો.મી.)')}
              </label>
              <input
                type="number"
                value={feeInput.totalBuaSqm}
                onChange={(e) => onChangeFeeInput({ totalBuaSqm: Math.max(0, Number(e.target.value) || 0) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-num text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {lbl('Chargeable FSI (sq m)', 'ચાર્જેબલ FSI (ચો.મી.)')}
              </label>
              <input
                type="number"
                value={feeInput.chargeableFsiAreaSqm}
                onChange={(e) =>
                  onChangeFeeInput({ chargeableFsiAreaSqm: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-num text-xs"
              />
              <span className="text-[10px] text-slate-400">
                Plot Chg: {compliance.chargeableBuaSqm} sq m
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                {lbl('Jantri Land Rate (₹ / sq m)', 'જંત્રી જમીન દર (₹ / ચો.મી.)')}
              </label>
              <input
                type="number"
                min={0}
                step={500}
                value={feeInput.jantriLandRatePerSqm}
                onChange={(e) =>
                  onChangeFeeInput({ jantriLandRatePerSqm: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-num text-sm focus:ring-2 focus:ring-teal-600 outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                {lbl('Deed / Market Price (₹)', 'દસ્તાવેજ / બજાર કિંમત (₹)')}
              </label>
              <input
                type="number"
                min={0}
                step={100000}
                value={feeInput.deedPrice}
                onChange={(e) => onChangeFeeInput({ deedPrice: Math.max(0, Number(e.target.value) || 0) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-num text-sm focus:ring-2 focus:ring-teal-600 outline-none"
              />
            </div>
          </div>

          {/* Chargeable FSI % */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">
                {lbl('Chargeable FSI Premium (% of Jantri)', 'ચાર્જેબલ FSI પ્રીમિયમ (જંત્રીના %)')}
              </span>
              <div className="flex gap-1.5">
                {[30, 40].map((pct) => (
                  <button
                    key={pct}
                    onClick={() => onChangeFeeInput({ chargeableFsiPercent: pct })}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold border ${
                      feeInput.chargeableFsiPercent === pct
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-600 border-slate-300'
                    }`}
                  >
                    {pct}%{pct === 30 ? ' (2023)' : ' (old)'}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="number"
              min={0}
              max={100}
              value={feeInput.chargeableFsiPercent}
              onChange={(e) =>
                onChangeFeeInput({ chargeableFsiPercent: Math.max(0, Number(e.target.value) || 0) })
              }
              className="w-28 px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono-num text-xs bg-white"
            />
            <p className="text-[10.5px] text-slate-500">{t(JANTRI_META.chargeableFsiNote, lang)}</p>
          </div>

          {/* Dev Charges & Scrutiny */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                {lbl('Development Charge (₹ / sq m BUA)', 'વિકાસ શુલ્ક (₹ / ચો.મી. BUA)')}
              </label>
              <input
                type="number"
                min={0}
                step={25}
                value={feeInput.devChargeRatePerSqm}
                onChange={(e) =>
                  onChangeFeeInput({ devChargeRatePerSqm: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-num text-xs"
              />
              <div className="flex flex-wrap gap-1 mt-1.5">
                {[devRange.min, devRange.defaultRate, devRange.max].map((r) => (
                  <button
                    key={r}
                    onClick={() => onChangeFeeInput({ devChargeRatePerSqm: r })}
                    className="px-2 py-0.5 text-[10px] rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono"
                  >
                    ₹{r}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-400 mt-1">{t(devRange.label, lang)}</p>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                {lbl('Scrutiny Fee (₹ / sq m BUA)', 'સ્ક્રૂટિની ફી (₹ / ચો.મી. BUA)')}
              </label>
              <input
                type="number"
                min={0}
                step={5}
                value={feeInput.scrutinyFeeRatePerSqm}
                onChange={(e) =>
                  onChangeFeeInput({ scrutinyFeeRatePerSqm: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-num text-xs"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={feeInput.includeStampDuty}
                onChange={(e) => onChangeFeeInput({ includeStampDuty: e.target.checked })}
                className="accent-teal-700"
              />
              {lbl('Include Stamp Duty (4.9%) & Registration (1.0%)', 'સ્ટેમ્પ ડ્યુટી (4.9%) અને રજીસ્ટ્રેશન (1.0%) ઉમેરો')}
            </label>
            {feeInput.includeStampDuty && (
              <label className="flex items-center gap-2 pl-6 cursor-pointer text-slate-600">
                <input
                  type="checkbox"
                  checked={feeInput.isWomanBuyerExemptReg}
                  onChange={(e) => onChangeFeeInput({ isWomanBuyerExemptReg: e.target.checked })}
                  className="accent-teal-700"
                />
                {lbl('Woman sole owner — Registration fee exemption (0%)', 'મહિલા ખરીદદાર — રજીસ્ટ્રેશન ફી મુક્તિ (0%)')}
              </label>
            )}

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={feeInput.includeBettermentLevy}
                onChange={(e) => onChangeFeeInput({ includeBettermentLevy: e.target.checked })}
                className="accent-teal-700"
              />
              {lbl('Include TP Scheme Betterment Levy', 'TP સ્કીમ બેટરમેન્ટ લેવી ઉમેરો')}
            </label>
            {feeInput.includeBettermentLevy && (
              <div className="pl-6 grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Value increase (₹)"
                  value={feeInput.bettermentValueIncrease}
                  onChange={(e) =>
                    onChangeFeeInput({ bettermentValueIncrease: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono-num text-xs"
                />
                <input
                  type="number"
                  placeholder="Levy %"
                  value={feeInput.bettermentLevyPercent}
                  onChange={(e) =>
                    onChangeFeeInput({ bettermentLevyPercent: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono-num text-xs"
                />
              </div>
            )}

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={feeInput.includeNaPremium}
                onChange={(e) => onChangeFeeInput({ includeNaPremium: e.target.checked })}
                className="accent-teal-700"
              />
              {lbl('Include NA Conversion Premium (% of Jantri)', 'NA પ્રીમિયમ ઉમેરો (જંત્રીના %)')}
            </label>
            {feeInput.includeNaPremium && (
              <div className="pl-6">
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={feeInput.naPremiumPercent}
                  onChange={(e) =>
                    onChangeFeeInput({ naPremiumPercent: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="w-32 px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono-num text-xs"
                />
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: BREAKDOWN */}
        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <div className="text-[11px] font-medium text-slate-500">
                {lbl('Jantri Land Value', 'જંત્રી જમીન મૂલ્ય')}
              </div>
              <div className="text-xl font-bold text-slate-900 font-mono-num mt-1">
                {formatInrCompact(feeResult.jantriLandValue)}
              </div>
              <div className="text-[11px] text-slate-500 font-mono-num">
                {formatInr(feeResult.jantriLandValue)}
              </div>
            </div>

            <div className="bg-teal-900 rounded-2xl p-4 shadow-sm text-white">
              <div className="text-[11px] font-medium text-teal-200">
                {lbl('Grand Estimated Outlay', 'કુલ અંદાજિત ખર્ચ')}
              </div>
              <div className="text-xl font-bold font-mono-num mt-1">
                {formatInrCompact(feeResult.grandTotalOutlay)}
              </div>
              <div className="text-[11px] text-teal-200 font-mono-num">
                {formatInr(feeResult.grandTotalOutlay)}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="px-4 py-2.5 text-left">{lbl('Fee Component', 'ફી વિગત')}</th>
                  <th className="px-4 py-2.5 text-right">{lbl('Amount (₹)', 'રકમ (₹)')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-4 py-2.5 text-slate-700">
                    {lbl('Taxable Valuation Base', 'કરપાત્ર મૂલ્યાંકન આધાર')}{' '}
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 font-mono ml-1">
                      {feeResult.valuationBasisUsed.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono-num font-semibold">
                    {formatInr(feeResult.taxableValuationBase)}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-slate-700">
                    {lbl(`Base Stamp Duty (${feeInput.stampDutyBasePercent}%)`, `બેઝ સ્ટેમ્પ ડ્યુટી (${feeInput.stampDutyBasePercent}%)`)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono-num">{formatInr(feeResult.baseStampDuty)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-slate-700">
                    {lbl(`Surcharge (${feeInput.surchargePercentOfBase}% of base)`, `સરચાર્જ (બેઝના ${feeInput.surchargePercentOfBase}%)`)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono-num">{formatInr(feeResult.stampDutySurcharge)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-slate-700">
                    {lbl(`Registration Fee (${feeInput.isWomanBuyerExemptReg ? '0%' : `${feeInput.registrationFeePercent}%`})`, `રજીસ્ટ્રેશન ફી (${feeInput.isWomanBuyerExemptReg ? '0%' : `${feeInput.registrationFeePercent}%`})`)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono-num">{formatInr(feeResult.registrationFee)}</td>
                </tr>
                <tr className="bg-slate-50 font-semibold">
                  <td className="px-4 py-2.5 text-slate-800">
                    {lbl('Subtotal — Govt. Stamp & Registration', 'પેટા-કુલ — સ્ટેમ્પ અને રજીસ્ટ્રેશન')}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono-num text-slate-900">
                    {formatInr(feeResult.totalConveyanceDuty)}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-slate-700">
                    {lbl(`Chargeable FSI Cost (${feeInput.chargeableFsiPercent}% Jantri)`, `ચાર્જેબલ FSI કિંમત (જંત્રીના ${feeInput.chargeableFsiPercent}%)`)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono-num">{formatInr(feeResult.chargeableFsiCost)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-slate-700">
                    {lbl('Development Charge', 'વિકાસ શુલ્ક')}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono-num">{formatInr(feeResult.developmentCharge)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-slate-700">
                    {lbl('Plan Scrutiny Fee', 'પ્લાન સ્ક્રૂટિની ફી')}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono-num">{formatInr(feeResult.scrutinyFee)}</td>
                </tr>
                <tr className="bg-slate-50 font-semibold">
                  <td className="px-4 py-2.5 text-slate-800">
                    {lbl('Subtotal — Permission & FSI Fees', 'પેટા-કુલ — પરવાનગી અને FSI ફી')}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono-num text-slate-900">
                    {formatInr(feeResult.totalPermissionFees)}
                  </td>
                </tr>
                {(feeInput.includeBettermentLevy || feeInput.includeNaPremium) && (
                  <>
                    {feeInput.includeBettermentLevy && (
                      <tr>
                        <td className="px-4 py-2.5 text-slate-700">{lbl('Betterment Levy', 'બેટરમેન્ટ લેવી')}</td>
                        <td className="px-4 py-2.5 text-right font-mono-num">{formatInr(feeResult.bettermentLevy)}</td>
                      </tr>
                    )}
                    {feeInput.includeNaPremium && (
                      <tr>
                        <td className="px-4 py-2.5 text-slate-700">{lbl('NA Conversion Premium', 'NA પ્રીમિયમ')}</td>
                        <td className="px-4 py-2.5 text-right font-mono-num">{formatInr(feeResult.naConversionPremium)}</td>
                      </tr>
                    )}
                  </>
                )}
              </tbody>
            </table>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 text-[11px] text-slate-600 space-y-2">
            <p>{t(JANTRI_META.stampDutyNote, lang)}</p>
            <button
              onClick={onOpenExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-800 text-white text-xs font-semibold hover:bg-blue-900"
            >
              <FileDown className="w-4 h-4" />
              {lbl('Include in PDF Report', 'PDF રિપોર્ટમાં ઉમેરો')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
