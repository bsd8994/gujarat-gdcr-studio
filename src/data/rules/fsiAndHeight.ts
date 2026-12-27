import type { ZoneCode, LocalizedText } from '../../types/gdcr';

export interface RoadHeightBand {
  minRoadM: number;
  maxRoadM: number | null;
  label: LocalizedText;
  maxHeightM: number;
  typicalFloors: string;
  maxFsiMultiplier: number; // Relative ceiling for standard zones (before TOZ/CBD/STC overrides)
  citation: string;
}

/**
 * CGDCR 2017 Table 8.1 / 6.23 indicative road-width to maximum building height bands
 * (outside Core Walled City & Gamtal; verify local authority & AAI clearance).
 */
export const ROAD_HEIGHT_BANDS: RoadHeightBand[] = [
  {
    minRoadM: 0,
    maxRoadM: 9,
    label: { en: 'Below 9 m (< 30 ft)', gu: '9 મી. થી ઓછો (< 30 ફૂટ)' },
    maxHeightM: 10.0,
    typicalFloors: 'G + 2',
    maxFsiMultiplier: 1.8,
    citation: 'CGDCR Table 6.23 / 8.1',
  },
  {
    minRoadM: 9,
    maxRoadM: 12,
    label: { en: '9 m to < 12 m (30–40 ft)', gu: '9 થી < 12 મી. (30–40 ફૂટ)' },
    maxHeightM: 16.5,
    typicalFloors: 'G + 4 / HP + 4',
    maxFsiMultiplier: 1.8,
    citation: 'CGDCR Table 6.23 / 8.1',
  },
  {
    minRoadM: 12,
    maxRoadM: 18,
    label: { en: '12 m to < 18 m (40–60 ft)', gu: '12 થી < 18 મી. (40–60 ફૂટ)' },
    maxHeightM: 25.0,
    typicalFloors: 'HP + 7',
    maxFsiMultiplier: 2.2,
    citation: 'CGDCR Table 6.23 / 8.1',
  },
  {
    minRoadM: 18,
    maxRoadM: 30,
    label: { en: '18 m to < 30 m (60–100 ft)', gu: '18 થી < 30 મી. (60–100 ફૂટ)' },
    maxHeightM: 45.0,
    typicalFloors: 'HP + 13',
    maxFsiMultiplier: 2.7,
    citation: 'CGDCR Table 6.23 / 8.1',
  },
  {
    minRoadM: 30,
    maxRoadM: 36,
    label: { en: '30 m to < 36 m (100–120 ft)', gu: '30 થી < 36 મી. (100–120 ફૂટ)' },
    maxHeightM: 70.0,
    typicalFloors: 'HP + 21',
    maxFsiMultiplier: 3.6,
    citation: 'CGDCR Tall Building 2021',
  },
  {
    minRoadM: 36,
    maxRoadM: null,
    label: { en: '36 m & above (≥ 120 ft)', gu: '36 મી. અને વધુ (≥ 120 ફૂટ)' },
    maxHeightM: 100.0,
    typicalFloors: '31 flr; STC above 70/100m',
    maxFsiMultiplier: 4.0,
    citation: 'CGDCR Tall Building Var. 27.05.2021',
  },
];

export interface ZoneFsiProfile {
  baseFsi: number;
  chargeableFsiMax: number;
  totalCap: number;
  defaultGroundCoveragePct: number;
  note: LocalizedText;
  citation: string;
}

export const ZONE_FSI_TABLE: Record<ZoneCode, ZoneFsiProfile> = {
  R1: {
    baseFsi: 1.8,
    chargeableFsiMax: 0.9,
    totalCap: 2.7,
    defaultGroundCoveragePct: 45,
    note: {
      en: 'Standard Residential Zone 1. Chargeable FSI above 1.8 depends on abutting road width & authority.',
      gu: 'સામાન્ય રહેણાંક ઝોન 1. 1.8 થી વધુ ચાર્જેબલ FSI રોડની પહોળાઈ અને સત્તામંડળ પર આધારિત.',
    },
    citation: 'CGDCR Table 6.5 (R1)',
  },
  R2: {
    baseFsi: 1.2,
    chargeableFsiMax: 0.6,
    totalCap: 1.8,
    defaultGroundCoveragePct: 40,
    note: {
      en: 'Low-density / peripheral residential zone; verify TP scheme & local density caps.',
      gu: 'ઓછી ઘનતા ધરાવતો રહેણાંક ઝોન; TP સ્કીમ અને સ્થાનિક નિયમો ચકાસો.',
    },
    citation: 'CGDCR Table 6.5 (R2)',
  },
  R3: {
    baseFsi: 0.3,
    chargeableFsiMax: 0.0,
    totalCap: 0.3,
    defaultGroundCoveragePct: 15,
    note: {
      en: 'Low-density / residential green belt zone with strict ground coverage.',
      gu: 'હરિયાળો / ઓછી ઘનતાવાળો ઝોન; કડક ગ્રાઉન્ડ કવરેજ મર્યાદા.',
    },
    citation: 'CGDCR Table 6.5 (R3)',
  },
  C1: {
    baseFsi: 1.8,
    chargeableFsiMax: 0.9,
    totalCap: 2.7,
    defaultGroundCoveragePct: 50,
    note: {
      en: 'Commercial Zone 1. Parking, fire safety & road-width gates strictly enforced.',
      gu: 'વાણિજ્યિક ઝોન 1. પાર્કિંગ, ફાયર સેફ્ટી અને રોડ-પહોળાઈના નિયમો કડક.',
    },
    citation: 'CGDCR Table 6.5 (C1)',
  },
  C2: {
    baseFsi: 1.8,
    chargeableFsiMax: 1.8,
    totalCap: 3.6,
    defaultGroundCoveragePct: 50,
    note: {
      en: 'General Commercial Zone. Higher chargeable FSI unlocked on 18m–36m+ corridors.',
      gu: 'સામાન્ય વાણિજ્યિક ઝોન. 18–36 મી.+ રોડ પર વધુ ચાર્જેબલ FSI શક્ય.',
    },
    citation: 'CGDCR Table 6.5 (C2)',
  },
  C4: {
    baseFsi: 1.8,
    chargeableFsiMax: 2.2,
    totalCap: 4.0,
    defaultGroundCoveragePct: 50,
    note: {
      en: 'Central Business District (CBD). Flat up to 4.0 FSI (+ Tall Building route on eligible plots).',
      gu: 'સેન્ટ્રલ બિઝનેસ ડિસ્ટ્રિક્ટ (CBD). 4.0 સુધી FSI (+ પાત્ર પ્લોટ પર ઊંચી ઇમારત મંજૂરી).',
    },
    citation: 'CGDCR Reg. 15 / CBD (C4)',
  },
  TOZ: {
    baseFsi: 1.8,
    chargeableFsiMax: 2.2,
    totalCap: 4.0,
    defaultGroundCoveragePct: 50,
    note: {
      en: 'Transit Oriented Zone (BRTS/Metro corridor): replaces base zone FSI with up to 4.0 max.',
      gu: 'ટ્રાન્ઝિટ ઓરિએન્ટેડ ઝોન (BRTS/મેટ્રો કોરિડોર): મહત્તમ 4.0 સુધી FSI.',
    },
    citation: 'CGDCR Reg. 13 / §8.3 (TOZ)',
  },
  GM: {
    baseFsi: 1.8,
    chargeableFsiMax: 0.0,
    totalCap: 1.8,
    defaultGroundCoveragePct: 75,
    note: {
      en: 'Gamtal Area: heritage/compact village norms apply; verify street-line setback locally.',
      gu: 'ગામતળ વિસ્તાર: કોમ્પેક્ટ ગામતળ નિયમો લાગુ; શેરી-લાઇન સેટબેક સ્થાનિક રીતે ચકાસો.',
    },
    citation: 'CGDCR Reg. 10 (GM)',
  },
  CW: {
    baseFsi: 2.0,
    chargeableFsiMax: 0.0,
    totalCap: 2.0,
    defaultGroundCoveragePct: 80,
    note: {
      en: 'Core Walled City: special heritage controls & TDR (§7.6) may apply; height strictly capped.',
      gu: 'કોર વોલ્ડ સિટી: હેરિટેજ નિયંત્રણો અને TDR (§7.6) લાગુ પડી શકે; ઊંચાઈ મર્યાદિત.',
    },
    citation: 'CGDCR Reg. 9 (CW)',
  },
  I1: {
    baseFsi: 1.0,
    chargeableFsiMax: 0.6,
    totalCap: 1.6,
    defaultGroundCoveragePct: 50,
    note: {
      en: 'Light/General Industrial Zone (non-GIDC). Check GPCB consent & industrial fire norms.',
      gu: 'હળવો/સામાન્ય ઔદ્યોગિક ઝોન (નોન-GIDC). GPCB મંજૂરી અને ફાયર નિયમો ચકાસો.',
    },
    citation: 'CGDCR Table 6.5 (I1)',
  },
  I2: {
    baseFsi: 1.0,
    chargeableFsiMax: 0.2,
    totalCap: 1.2,
    defaultGroundCoveragePct: 45,
    note: {
      en: 'Heavy/Special Industrial Zone. Mandatory GPCB, DISH & buffer/setback clearances.',
      gu: 'ભારે/વિશેષ ઔદ્યોગિક ઝોન. GPCB, DISH અને બફર સેટબેક મંજૂરી અનિવાર્ય.',
    },
    citation: 'CGDCR Table 6.5 (I2)',
  },
};

export const TALL_BUILDING_THRESHOLDS = {
  tallHeightM: 70,
  stcHeightM: 100,
  minPlot100To150Sqm: 2500,
  minPlotAbove150Sqm: 3500,
  citation: 'CGDCR Tall Building Variations (27.05.2021)',
};
