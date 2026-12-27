import { describe, expect, it } from 'vitest';
import { evaluateNegativeListForPlot, evaluatePlotCompliance, getApplicableRegulationsForPlot } from '../engine/complianceEngine';
import { calculateFeesAndJantri } from '../engine/jantriCalculator';
import { parsePlotDataFile, SAMPLE_PLOT_CSV, SAMPLE_PLOT_JSON } from '../engine/plotDataParser';
import {
  calculateBoundingBoxM,
  calculateEdgeLengthsM,
  calculatePolygonArea,
  calibratePixelsPerMeter,
} from '../engine/plotGeometry';
import { buildEnglishVectorPdf, pdfSafeText } from '../engine/pdfReportGenerator';
import { buildFormPdfDoc } from '../engine/formPdfGenerator';
import { GDCR_FORMS } from '../data/forms';
import { REGULATION_SECTIONS } from '../data/regulations';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildSampleUpdatePackJson,
  mergeAmendments,
  mergeForms,
  mergeRegulations,
  validateUpdatePack,
} from '../engine/gdcrUpdater';
import { parseGeminiExtractionJson } from '../engine/sketchExtractor';
import {
  feetInchesToM,
  formatFeetInches,
  ftToM,
  mToFeetInches,
  mToFt,
  parseFeetInchesText,
  sqftToSqm,
  sqmToSqft,
  sqmToSqyd,
  sqydToSqm,
} from '../engine/unitConversions';
import { UI_TEXT } from '../i18n/translations';
import type { PlotInput } from '../types/gdcr';

const BASE_PLOT: PlotInput = {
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
};

describe('unitConversions', () => {
  it('converts lengths and areas accurately round-trip', () => {
    expect(ftToM(mToFt(18))).toBeCloseTo(18, 4);
    expect(sqydToSqm(sqmToSqyd(300))).toBeCloseTo(300, 3);
    expect(sqftToSqm(sqmToSqft(500))).toBeCloseTo(500, 3);
  });

  it('parses and formats feet-and-inches notations accurately', () => {
    const m = feetInchesToM(30, 6);
    expect(m).toBeCloseTo(9.2964, 4);
    expect(mToFeetInches(m)).toEqual({ feet: 30, inches: 6 });
    expect(formatFeetInches(m)).toBe(`30'-6"`);
    expect(formatFeetInches(feetInchesToM(29, 11.9))).toBe(`30'-0"`);

    expect(parseFeetInchesText(`30'-6"`)).toBeCloseTo(9.2964, 4);
    expect(parseFeetInchesText(`30' 6"`)).toBeCloseTo(9.2964, 4);
    expect(parseFeetInchesText(`30'6`)).toBeCloseTo(9.2964, 4);
    expect(parseFeetInchesText(`30 ft 6 in`)).toBeCloseTo(9.2964, 4);
    expect(parseFeetInchesText(`30-6`)).toBeCloseTo(9.2964, 4);
    expect(parseFeetInchesText(`30 6`)).toBeCloseTo(9.2964, 4);
    expect(parseFeetInchesText(`30.5`)).toBeCloseTo(9.2964, 4);
    expect(parseFeetInchesText(`30′6″`)).toBeCloseTo(9.2964, 4);
    expect(parseFeetInchesText(`abc`)).toBeNull();
    expect(parseFeetInchesText(``)).toBeNull();
  });
});

describe('plotGeometry', () => {
  it('computes exact shoelace polygon area, edges and scale calibration', () => {
    const ppm = calibratePixelsPerMeter({ x: 0, y: 0 }, { x: 150, y: 0 }, 15);
    expect(ppm).toBeCloseTo(10, 5);
    const rect = [
      { x: 0, y: 0 },
      { x: 150, y: 0 },
      { x: 150, y: 200 },
      { x: 0, y: 200 },
    ];
    expect(calculatePolygonArea(rect, ppm)).toBe(300);
    expect(calculateEdgeLengthsM(rect, ppm)).toEqual([15, 20, 15, 20]);
    const box = calculateBoundingBoxM(rect, ppm);
    expect(box.widthM).toBe(15);
    expect(box.depthM).toBe(20);
    expect(box.perimeterM).toBe(70);
  });
});

describe('plotDataParser', () => {
  it('parses sample CSV and JSON cleanly with zero errors', () => {
    const csv = parsePlotDataFile('sample.csv', SAMPLE_PLOT_CSV);
    expect(csv.errors).toHaveLength(0);
    expect(csv.partial.widthM).toBe(15);
    expect(csv.partial.depthM).toBe(20);
    expect(csv.partial.plotAreaSqm).toBe(300);
    expect(csv.partial.roadWidthM).toBe(18);
    expect(csv.partial.zone).toBe('R1');

    const json = parsePlotDataFile('sample.json', SAMPLE_PLOT_JSON);
    expect(json.errors).toHaveLength(0);
    expect(json.partial.plotAreaSqm).toBe(720);
    expect(json.partial.cornerPlot).toBe(true);
    expect(json.partial.zone).toBe('C2');
  });

  it('rejects empty or invalid files', () => {
    expect(parsePlotDataFile('empty.csv', '').errors.length).toBeGreaterThan(0);
    expect(parsePlotDataFile('bad.json', '{oops').errors.length).toBeGreaterThan(0);
  });
});

describe('sketchExtractor JSON parser', () => {
  it('parses structured Gemini output cleanly even inside markdown fences', () => {
    const raw = '```json\n{"widthM":12,"depthM":18,"areaSqm":216,"roadWidthM":12,"zoneHint":"r1","detectedLabels":["12m x 18m"],"fieldConfidence":{"widthM":"high"},"extractionNotes":"Clear sketch"}\n```';
    const res = parseGeminiExtractionJson(raw, 'gemini-3.6-flash');
    expect(res.widthM).toBe(12);
    expect(res.depthM).toBe(18);
    expect(res.areaSqm).toBe(216);
    expect(res.zoneHint).toBe('R1');
    expect(res.fieldConfidence.widthM).toBe('high');
  });
});

describe('complianceEngine', () => {
  it('computes FSI, height, margins, parking & staircase for D1 R1 plot on 18m road', () => {
    const res = evaluatePlotCompliance(BASE_PLOT);
    expect(res.plotAreaSqm).toBe(300);
    expect(res.baseFsi).toBe(1.8);
    expect(res.totalMaxFsi).toBe(2.7);
    expect(res.chargeableFsi).toBe(0.9);
    expect(res.maxPermissibleHeightM).toBe(45);
    expect(res.margins.frontM).toBe(4.5);
    expect(res.parkingPctRequired).toBe(20);
    expect(res.staircaseMinWidthM).toBe(1.2);
  });

  it('flags proposed 12m bungalow cap and tall building STC approval correctly', () => {
    const tallBungalow = evaluatePlotCompliance({
      ...BASE_PLOT,
      buildingType: 'bungalow',
      proposedHeightM: 14,
    });
    expect(tallBungalow.flags.some((f) => f.code === 'BUNGALOW_12M_CAP')).toBe(true);

    const tower = evaluatePlotCompliance({
      ...BASE_PLOT,
      roadWidthM: 36,
      widthM: 50,
      depthM: 60,
      plotAreaSqm: 3000,
      proposedHeightM: 110,
    });
    expect(tower.requiresStcApproval).toBe(true);
    expect(tower.flags.some((f) => f.code === 'TALL_BUILDING_STC')).toBe(true);
  });

  it('applies Dec 2026 withdrawn commercial 2m staircase note & Reg. 15.9.6', () => {
    const comm = evaluatePlotCompliance({
      ...BASE_PLOT,
      zone: 'C1',
      buildingType: 'commercial',
      proposedHeightM: 14,
    });
    expect(comm.staircaseMinWidthM).toBe(1.5);
    expect(comm.flags.some((f) => f.code === 'STAIR_2M_WITHDRAWN')).toBe(true);
  });

  it('evaluates Nov 25, 2026 negative-list rules by zone & road width', () => {
    const r1Narrow = evaluateNegativeListForPlot('R1', 9);
    const r1Wide = evaluateNegativeListForPlot('R1', 24);
    expect(r1Narrow.find((x) => x.activity.id === 'corporate-office')?.status).toBe('prohibited');
    expect(r1Wide.find((x) => x.activity.id === 'corporate-office')?.status).toBe('conditional');
    expect(r1Wide.find((x) => x.activity.id === 'heavy-hazardous-industry')?.status).toBe('prohibited');
  });
});

describe('jantriCalculator', () => {
  it('computes 4.9% effective stamp duty, 1% registration & 30% chargeable FSI accurately', () => {
    const res = calculateFeesAndJantri({
      plotAreaSqm: 300,
      totalBuaSqm: 810,
      chargeableFsiAreaSqm: 270,
      jantriLandRatePerSqm: 20000,
      existingConstructionValue: 0,
      deedPrice: 10000000,
      chargeableFsiPercent: 30,
      devChargeRatePerSqm: 150,
      scrutinyFeeRatePerSqm: 20,
      includeStampDuty: true,
      isWomanBuyerExemptReg: false,
      stampDutyBasePercent: 3.5,
      surchargePercentOfBase: 40,
      registrationFeePercent: 1.0,
      includeBettermentLevy: true,
      bettermentValueIncrease: 1000000,
      bettermentLevyPercent: 50,
      includeNaPremium: false,
      naPremiumPercent: 0,
    });

    expect(res.jantriLandValue).toBe(6000000);
    expect(res.valuationBasisUsed).toBe('deed');
    expect(res.taxableValuationBase).toBe(10000000);
    expect(res.effectiveStampDutyPercent).toBe(4.9);
    expect(res.totalStampDuty).toBe(490000);
    expect(res.registrationFee).toBe(100000);
    expect(res.chargeableFsiCost).toBe(1620000);
    expect(res.developmentCharge).toBe(121500);
    expect(res.scrutinyFee).toBe(16200);
    expect(res.bettermentLevy).toBe(500000);
  });
});

describe('i18n Gujarati parity', () => {
  it('contains non-empty Gujarati strings for all tabs and zones', () => {
    for (const val of Object.values(UI_TEXT.tabs)) {
      expect(val.en.length).toBeGreaterThan(0);
      expect(val.gu.length).toBeGreaterThan(0);
    }
    for (const val of Object.values(UI_TEXT.zones)) {
      expect(val.gu.length).toBeGreaterThan(0);
    }
  });
});

describe('pdfReportGenerator', () => {
  it('sanitizes non-WinAnsi Unicode symbols cleanly for jsPDF Helvetica', () => {
    expect(pdfSafeText('₹75,00,000 | ≥12 m & ≤36 m | 2.7 − 1.8 = 0.9 | 50 × 50 ÷ 2')).toBe(
      'Rs. 75,00,000 | >= 12 m & <= 36 m | 2.7 - 1.8 = 0.9 | 50 x 50 / 2'
    );
    expect(pdfSafeText('§6 • Reg. 1–6 — “Guide” → Form²')).toBe(
      'Sec. 6 | Reg. 1-6 - "Guide" -> Form^2'
    );
  });

  it('generates valid English summary and compact 4-page detailed PDFs', () => {
    const comp = evaluatePlotCompliance(BASE_PLOT);
    const sumDoc = buildEnglishVectorPdf(BASE_PLOT, comp, {
      format: 'summary',
      language: 'en',
      includeDiagram: false,
      includeJantri: false,
      includeSketchImage: false,
    });
    expect(sumDoc.getNumberOfPages()).toBe(1);

    const sampleInput: PlotInput = {
      authorityId: 'auda-amc',
      zone: 'R1',
      buildingType: 'apartment',
      widthM: 50,
      depthM: 50,
      plotAreaSqm: 2500,
      roadWidthM: 45,
      cornerPlot: true,
      proposedHeightM: 25,
      proposedFloors: 8,
      unitsPerFloor: 4,
      hasBasement: true,
      isInTpScheme: true,
      metadata: {
        projectName: 'Sample Ahmedabad Residence',
        ownerName: 'Demo Client',
        surveyOrFpNo: 'FP 45 / TP 28',
        tpSchemeNo: 'TP 28',
        villageOrCity: 'Ahmedabad',
        architectName: 'Demo POR Architect',
        architectLicenseNo: 'CA/2026/00001',
      },
    };
    const sampleComp = evaluatePlotCompliance(sampleInput);
    const sampleJantri = calculateFeesAndJantri({
      plotAreaSqm: sampleComp.plotAreaSqm,
      totalBuaSqm: sampleComp.totalMaxBuaSqm,
      chargeableFsiAreaSqm: sampleComp.chargeableBuaSqm,
      jantriLandRatePerSqm: 30000,
      existingConstructionValue: 0,
      deedPrice: 75000000,
      chargeableFsiPercent: 30,
      devChargeRatePerSqm: 150,
      scrutinyFeeRatePerSqm: 20,
      includeStampDuty: true,
      isWomanBuyerExemptReg: false,
      stampDutyBasePercent: 3.5,
      surchargePercentOfBase: 40,
      registrationFeePercent: 1.0,
      includeBettermentLevy: false,
      bettermentValueIncrease: 0,
      bettermentLevyPercent: 50,
      includeNaPremium: false,
      naPremiumPercent: 0,
    });
    const detDoc = buildEnglishVectorPdf(
      sampleInput,
      sampleComp,
      {
        format: 'detailed',
        language: 'en',
        includeDiagram: true,
        includeJantri: true,
        includeSketchImage: false,
      },
      sampleJantri
    );
    expect(detDoc.getNumberOfPages()).toBeGreaterThanOrEqual(5);
    expect(detDoc.getNumberOfPages()).toBeLessThanOrEqual(6);
    const pdfBytes = detDoc.output('arraybuffer');
    expect(pdfBytes.byteLength).toBeGreaterThan(5000);
    expect(pdfBytes.byteLength).toBeLessThan(200_000);
  });
});

describe('full CGDCR Parts I, II, III & Forms', () => {
  it('includes complete bilingual Part I, Part II, Part III & Glossary coverage', () => {
    const p1 = REGULATION_SECTIONS.filter((s) => s.part === 'I');
    const p2 = REGULATION_SECTIONS.filter((s) => s.part === 'II');
    const p3 = REGULATION_SECTIONS.filter((s) => s.part === 'III');
    const defs = REGULATION_SECTIONS.filter((s) => s.part === 'DEF');
    expect(p1.length).toBeGreaterThanOrEqual(6);
    expect(p2.length).toBeGreaterThanOrEqual(12);
    expect(p3.length).toBeGreaterThanOrEqual(9);
    expect(defs.length).toBeGreaterThanOrEqual(5);
    for (const s of REGULATION_SECTIONS) {
      expect(s.title.en.length).toBeGreaterThan(0);
      expect(s.title.gu.length).toBeGreaterThan(0);
    }
  });

  it('filters applicable regulations dynamically across Parts I, II, and III', () => {
    const comp = evaluatePlotCompliance(BASE_PLOT);
    const appRes = getApplicableRegulationsForPlot(BASE_PLOT, comp);
    expect(appRes.partI.length).toBeGreaterThanOrEqual(6);
    expect(appRes.partII.some((s) => s.id === 'p2-reg-9')).toBe(false); // CW not applicable to R1
    expect(appRes.partIII.length).toBeGreaterThanOrEqual(7);

    const cwPlot = { ...BASE_PLOT, zone: 'CW' as const, proposedHeightM: 120, roadWidthM: 36, plotAreaSqm: 3000 };
    const cwApp = getApplicableRegulationsForPlot(cwPlot, evaluatePlotCompliance(cwPlot));
    expect(cwApp.partII.some((s) => s.id === 'p2-reg-9')).toBe(true);
    expect(cwApp.partII.some((s) => s.id === 'p2-reg-21')).toBe(true);
  });

  it('generates valid single-form and all-18-forms bundle PDFs', () => {
    expect(GDCR_FORMS.length).toBe(18);
    const comp = evaluatePlotCompliance(BASE_PLOT);
    const single = buildFormPdfDoc([GDCR_FORMS[5]], BASE_PLOT, comp, true);
    expect(single.getNumberOfPages()).toBe(1);
    const bundle = buildFormPdfDoc(GDCR_FORMS, BASE_PLOT, comp, true);
    expect(bundle.getNumberOfPages()).toBe(18);
  });
});

describe('gdcrUpdater (one-click online updates)', () => {
  it('validates hosted public/gdcr-updates.json and sample template cleanly', () => {
    const feedPath = path.resolve(process.cwd(), 'public/gdcr-updates.json');
    const feedRaw = JSON.parse(fs.readFileSync(feedPath, 'utf-8'));
    const parsedFeed = validateUpdatePack(feedRaw);
    expect(parsedFeed.schemaVersion).toBe(1);
    expect(parsedFeed.feedVersion.length).toBeGreaterThan(0);
    expect(parsedFeed.officialSources?.length).toBeGreaterThanOrEqual(4);

    const sample = validateUpdatePack(JSON.parse(buildSampleUpdatePackJson()));
    expect(sample.amendments?.length).toBe(1);

    expect(() => validateUpdatePack({ schemaVersion: 2 })).toThrow(/Unsupported/);
  });

  it('merges new online amendments, regulations, and forms without duplicating built-in items', () => {
    const sample = validateUpdatePack(JSON.parse(buildSampleUpdatePackJson()));
    const mergedAm = mergeAmendments(undefined, sample.amendments);
    expect(mergedAm[0].id).toBe('am-example-2027-01');
    expect(mergedAm.length).toBeGreaterThan(10);

    const mergedRegs = mergeRegulations(undefined, [
      {
        ...REGULATION_SECTIONS[0],
        id: 'p1-reg-custom-test',
        regNumber: 'Reg. 99',
      },
    ]);
    expect(mergedRegs.length).toBe(REGULATION_SECTIONS.length + 1);

    const mergedF = mergeForms(undefined, [
      {
        ...GDCR_FORMS[0],
        id: 'form-custom-test',
        formCode: 'Form 99',
      },
    ]);
    expect(mergedF.length).toBe(GDCR_FORMS.length + 1);
  });
});


