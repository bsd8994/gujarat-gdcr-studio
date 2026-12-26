import type { LocalizedText, ZoneCode } from '../../types/gdcr';

export const JANTRI_META = {
  activeEffectiveDate: '15 April 2023',
  activeEffectiveDateGu: '15 એપ્રિલ 2023',
  portalUrl: 'https://garvi.gujarat.gov.in',
  draftStatusNote: {
    en: 'Active Jantri rates in Gujarat are the 15 April 2023 doubled rates (lookup exact Survey/FP rate on garvi.gujarat.gov.in). The November 2024 draft revision remains unnotified as of Dec 2026.',
    gu: 'ગુજરાતમાં હાલમાં 15 એપ્રિલ 2023 થી અમલી જંત્રી દરો લાગુ છે (garvi.gujarat.gov.in પર સચોટ સર્વે/FP દર જુઓ). નવેમ્બર 2024 નો ડ્રાફ્ટ સુધારો ડિસેમ્બર 2026 સુધી અમલમાં આવ્યો નથી.',
  } satisfies LocalizedText,
  chargeableFsiNote: {
    en: 'Chargeable (Premium) FSI is defaulted to 30% of Jantri rate per the 13 April 2023 CGDCR variation (reduced from 40%). Toggle to 40% or enter a custom % for special overlays.',
    gu: '13 એપ્રિલ 2023 ના CGDCR સુધારા મુજબ ચાર્જેબલ (પ્રીમિયમ) FSI દર જંત્રીના 30% રાખવામાં આવ્યો છે (અગાઉ 40% હતો). વિશેષ ઝોન માટે કસ્ટમ % બદલી શકાય.',
  } satisfies LocalizedText,
  stampDutyNote: {
    en: 'Gujarat conveyance stamp duty: 3.5% base + 40% surcharge = 4.9% effective, plus 1.0% registration fee (5.9% total), charged on max(Jantri Value, Deed Price). Enforced under the Gujarat Stamp (Amendment) Act, 2025.',
    gu: 'ગુજરાતમાં સ્ટેમ્પ ડ્યુટી: 3.5% બેઝ + 40% સરચાર્જ = 4.9% અસરકારક, ઉપરાંત 1.0% રજીસ્ટ્રેશન ફી (કુલ 5.9%), જે જંત્રી મૂલ્ય અથવા દસ્તાવેજ કિંમતમાંથી જે વધુ હોય તેના પર લાગુ પડે છે.',
  } satisfies LocalizedText,
};

export interface DevChargeRange {
  min: number;
  defaultRate: number;
  max: number;
  label: LocalizedText;
}

export const INDICATIVE_DEV_CHARGE_BY_ZONE: Record<ZoneCode, DevChargeRange> = {
  R1: { min: 50, defaultRate: 150, max: 500, label: { en: 'Residential indicative (₹50–₹500/sq m)', gu: 'રહેણાંક સૂચક (₹50–₹500/ચો.મી.)' } },
  R2: { min: 50, defaultRate: 120, max: 400, label: { en: 'Residential R2 indicative (₹50–₹400/sq m)', gu: 'રહેણાંક R2 સૂચક (₹50–₹400/ચો.મી.)' } },
  R3: { min: 50, defaultRate: 100, max: 300, label: { en: 'Low-density indicative (₹50–₹300/sq m)', gu: 'ઓછી ઘનતા સૂચક (₹50–₹300/ચો.મી.)' } },
  C1: { min: 200, defaultRate: 350, max: 1000, label: { en: 'Commercial indicative (₹200–₹1,000/sq m)', gu: 'વાણિજ્યિક સૂચક (₹200–₹1,000/ચો.મી.)' } },
  C2: { min: 200, defaultRate: 450, max: 1000, label: { en: 'Commercial C2 indicative (₹200–₹1,000/sq m)', gu: 'વાણિજ્યિક C2 સૂચક (₹200–₹1,000/ચો.મી.)' } },
  C4: { min: 300, defaultRate: 600, max: 1200, label: { en: 'CBD indicative (₹300–₹1,200/sq m)', gu: 'CBD સૂચક (₹300–₹1,200/ચો.મી.)' } },
  TOZ: { min: 200, defaultRate: 400, max: 1000, label: { en: 'TOZ indicative (₹200–₹1,000/sq m)', gu: 'TOZ સૂચક (₹200–₹1,000/ચો.મી.)' } },
  GM: { min: 50, defaultRate: 100, max: 300, label: { en: 'Gamtal indicative (₹50–₹300/sq m)', gu: 'ગામતળ સૂચક (₹50–₹300/ચો.મી.)' } },
  CW: { min: 50, defaultRate: 150, max: 400, label: { en: 'Core Walled City indicative (₹50–₹400/sq m)', gu: 'કોર વોલ્ડ સિટી સૂચક (₹50–₹400/ચો.મી.)' } },
  I1: { min: 100, defaultRate: 250, max: 700, label: { en: 'Industrial I1 indicative (₹100–₹700/sq m)', gu: 'ઔદ્યોગિક I1 સૂચક (₹100–₹700/ચો.મી.)' } },
  I2: { min: 150, defaultRate: 300, max: 800, label: { en: 'Industrial I2 indicative (₹150–₹800/sq m)', gu: 'ઔદ્યોગિક I2 સૂચક (₹150–₹800/ચો.મી.)' } },
};

export const DEFAULT_STAMP_DUTY = {
  basePercent: 3.5,
  surchargePercentOfBase: 40, // Effective = 3.5% * 1.4 = 4.9%
  registrationPercent: 1.0,
  chargeableFsiPercent: 30, // Apr 13, 2023 CGDCR variation
  scrutinyFeePerSqm: 20,
  bettermentLevyPercent: 50,
  naPremiumPercent: 0,
};
