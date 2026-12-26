import type { JantriFeeInput, JantriFeeResult } from '../types/gdcr';
import { round2 } from './unitConversions';

export function calculateFeesAndJantri(input: JantriFeeInput): JantriFeeResult {
  const plotArea = Math.max(0, input.plotAreaSqm);
  const bua = Math.max(0, input.totalBuaSqm);
  const chargeableArea = Math.max(0, input.chargeableFsiAreaSqm);
  const jantriRate = Math.max(0, input.jantriLandRatePerSqm);

  const jantriLandValue = Math.round(plotArea * jantriRate);
  const totalJantriValue = Math.round(jantriLandValue + Math.max(0, input.existingConstructionValue));
  const deedPrice = Math.max(0, input.deedPrice);
  const valuationBasisUsed: 'jantri' | 'deed' = deedPrice > totalJantriValue ? 'deed' : 'jantri';
  const taxableValuationBase = Math.max(totalJantriValue, deedPrice);

  const basePct = Math.max(0, input.stampDutyBasePercent);
  const surchargePct = Math.max(0, input.surchargePercentOfBase);
  const effectiveStampDutyPercent = round2(basePct * (1 + surchargePct / 100));

  const baseStampDuty = input.includeStampDuty
    ? Math.round((taxableValuationBase * basePct) / 100)
    : 0;
  const stampDutySurcharge = input.includeStampDuty
    ? Math.round((baseStampDuty * surchargePct) / 100)
    : 0;
  const totalStampDuty = baseStampDuty + stampDutySurcharge;

  const registrationFee =
    input.includeStampDuty && !input.isWomanBuyerExemptReg
      ? Math.round((taxableValuationBase * Math.max(0, input.registrationFeePercent)) / 100)
      : 0;

  const totalConveyanceDuty = totalStampDuty + registrationFee;

  // Chargeable (Premium) FSI cost: area × Jantri rate × premium% (30% since 13.04.2023 CGDCR variation)
  const chargeableFsiCost = Math.round(
    (chargeableArea * jantriRate * Math.max(0, input.chargeableFsiPercent)) / 100
  );
  const developmentCharge = Math.round(bua * Math.max(0, input.devChargeRatePerSqm));
  const scrutinyFee = Math.round(bua * Math.max(0, input.scrutinyFeeRatePerSqm));
  const totalPermissionFees = chargeableFsiCost + developmentCharge + scrutinyFee;

  const bettermentLevy = input.includeBettermentLevy
    ? Math.round(
        (Math.max(0, input.bettermentValueIncrease) * Math.max(0, input.bettermentLevyPercent)) / 100
      )
    : 0;

  const naConversionPremium = input.includeNaPremium
    ? Math.round((jantriLandValue * Math.max(0, input.naPremiumPercent)) / 100)
    : 0;

  const totalOptionalCharges = bettermentLevy + naConversionPremium;
  const grandTotalOutlay = totalConveyanceDuty + totalPermissionFees + totalOptionalCharges;

  return {
    jantriLandValue,
    totalJantriValue,
    taxableValuationBase,
    valuationBasisUsed,
    baseStampDuty,
    stampDutySurcharge,
    totalStampDuty,
    effectiveStampDutyPercent,
    registrationFee,
    totalConveyanceDuty,
    chargeableFsiCost,
    developmentCharge,
    scrutinyFee,
    totalPermissionFees,
    bettermentLevy,
    naConversionPremium,
    totalOptionalCharges,
    grandTotalOutlay,
  };
}
