import type { LanguageMode, LocalizedText, RegulationStatus } from '../types/gdcr';

export function pickText(text: LocalizedText, lang: LanguageMode): string {
  if (lang === 'en') return text.en;
  if (lang === 'gu') return text.gu;
  if (text.en === text.gu) return text.en;
  return `${text.en} / ${text.gu}`;
}

export const UI_TEXT = {
  appName: { en: 'Gujarat CGDCR Studio', gu: 'ગુજરાત CGDCR સ્ટુડિયો' },
  appSubtitle: {
    en: 'Updated GDCR 2017–2026 Compliance Suite',
    gu: 'અપડેટેડ GDCR 2017–2026 પાલન સ્યુટ',
  },
  statusStrip: {
    en: 'Updated through Dec 2026 • Includes Nov 25, 2026 Negative-List Amendment & Apr 2023 30% Chargeable FSI',
    gu: 'ડિસેમ્બર 2026 સુધી અપડેટેડ • 25 નવેમ્બર 2026 નેગેટિવ-લિસ્ટ સુધારો અને એપ્રિલ 2023 30% ચાર્જેબલ FSI સહિત',
  },
  disclaimerShort: {
    en: 'Pre-design reference only. Confirm final FSI, margins, Jantri & TP scheme rules with the local authority / licensed architect before submission.',
    gu: 'માત્ર પ્રાથમિક આયોજનના સંદર્ભ માટે. અંતિમ રજૂઆત પહેલાં સ્થાનિક સત્તામંડળ / લાયસન્સ ધરાવતા આર્કિટેક્ટ પાસેથી FSI, માર્જિન, જંત્રી અને TP સ્કીમના નિયમો ચકાસી લો.',
  },
  tabs: {
    calculator: { en: 'Calculator', gu: 'કેલ્ક્યુલેટર' },
    upload: { en: 'Upload & Sketch', gu: 'અપલોડ / સ્કેચ' },
    jantri: { en: 'Jantri & Fees', gu: 'જંત્રી / ફી' },
    negativeList: { en: 'Negative List', gu: 'નેગેટિવ લિસ્ટ' },
    library: { en: 'GDCR Library', gu: 'GDCR લાયબ્રેરી' },
    forms: { en: 'Forms', gu: 'ફોર્મ્સ' },
    timeline: { en: 'Amendments', gu: 'સુધારાઓ' },
    compare: { en: 'Compare', gu: 'તુલના' },
  },
  common: {
    searchBtn: { en: 'Search GDCR', gu: 'GDCR શોધો' },
    searchModalTitle: { en: 'Search CGDCR Part I, II, III, Forms & Amendments', gu: 'CGDCR ભાગ 1, 2, 3, ફોર્મ્સ અને સુધારાઓમાં શોધો' },
    authority: { en: 'Authority', gu: 'સત્તામંડળ' },
    simple: { en: 'Simple', gu: 'સરળ' },
    pro: { en: 'Pro', gu: 'પ્રો' },
    metric: { en: 'm / sq m', gu: 'મી. / ચો.મી.' },
    gujarat: { en: 'ft / sq yd', gu: 'ફૂટ / ચો.વાર' },
    save: { en: 'Save Plot', gu: 'પ્લોટ સાચવો' },
    saved: { en: 'Saved!', gu: 'સાચવેલ!' },
    exportPdf: { en: 'Export PDF Report', gu: 'PDF રિપોર્ટ ડાઉનલોડ' },
    printVector: { en: 'Print / Vector PDF', gu: 'પ્રિન્ટ / વેક્ટર PDF' },
    applyToCalc: { en: 'Apply to Calculator', gu: 'કેલ્ક્યુલેટરમાં લાગુ કરો' },
    search: { en: 'Search regulations, terms, or activities...', gu: 'નિયમો, શબ્દો અથવા પ્રવૃત્તિ શોધો...' },
    zone: { en: 'Use Zone', gu: 'ઉપયોગ ઝોન' },
    buildingType: { en: 'Building Type', gu: 'બાંધકામનો પ્રકાર' },
    roadWidth: { en: 'Abutting Road Width', gu: 'જોડાયેલ રોડની પહોળાઈ' },
    secondaryRoad: { en: 'Secondary Road Width', gu: 'બીજા રોડની પહોળાઈ' },
    cornerPlot: { en: 'Corner Plot (2 Roads)', gu: 'કોર્નર પ્લોટ (2 રોડ)' },
    inTpScheme: { en: 'Inside Finalized TP Scheme', gu: 'TP સ્કીમ હેઠળનો પ્લોટ' },
    plotWidth: { en: 'Plot Width (Frontage)', gu: 'પ્લોટની પહોળાઈ (ફ્રન્ટેજ)' },
    plotDepth: { en: 'Plot Depth', gu: 'પ્લોટની ઊંડાઈ' },
    plotArea: { en: 'Total Plot Area', gu: 'કુલ પ્લોટ વિસ્તાર' },
    proposedHeight: { en: 'Proposed Building Height', gu: 'સૂચિત ઇમારતની ઊંચાઈ' },
    proposedFloors: { en: 'Proposed Floors', gu: 'સૂચિત માળ' },
    unitsPerFloor: { en: 'Units / Floor', gu: 'એકમો / માળ' },
    hasBasement: { en: 'Includes Basement Parking', gu: 'બેઝમેન્ટ પાર્કિંગ છે' },
    aiSettings: { en: 'AI Settings', gu: 'AI સેટિંગ્સ' },
    downloadSummaryPdf: { en: 'Download Summary PDF', gu: 'સારાંશ PDF ડાઉનલોડ' },
    downloadDetailedPdf: { en: 'Download Detailed PDF', gu: 'વિગતવાર PDF ડાઉનલોડ' },
    close: { en: 'Close', gu: 'બંધ કરો' },
    reset: { en: 'Reset', gu: 'રીસેટ' },
    optional: { en: 'Optional', gu: 'વૈકલ્પિક' },
    citation: { en: 'Citation', gu: 'નિયમ સંદર્ભ' },
    status: { en: 'Status', gu: 'સ્થિતિ' },
    yes: { en: 'Yes', gu: 'હા' },
    no: { en: 'No', gu: 'ના' },
    all: { en: 'All', gu: 'બધા' },
    copyCitation: { en: 'Copy Citation', gu: 'સંદર્ભ કોપી કરો' },
    copied: { en: 'Copied', gu: 'કોપી થયું' },
  },
  kpi: {
    maxBua: { en: 'Max Permissible BUA', gu: 'મહત્તમ માન્ય બિલ્ટ-અપ એરિયા' },
    maxFsi: { en: 'Total Max FSI', gu: 'કુલ મહત્તમ FSI' },
    baseChargeable: { en: 'Base + Chargeable', gu: 'બેઝ + ચાર્જેબલ' },
    maxHeight: { en: 'Max Building Height', gu: 'મહત્તમ ઇમારત ઊંચાઈ' },
    groundCoverage: { en: 'Ground Coverage', gu: 'ગ્રાઉન્ડ કવરેજ' },
    parkingReq: { en: 'Parking Required', gu: 'જરૂરી પાર્કિંગ' },
    staircaseMin: { en: 'Min Staircase Width', gu: 'ઓછામાં ઓછી સીડીની પહોળાઈ' },
    commonPlot: { en: 'Common Plot', gu: 'કોમન પ્લોટ' },
  },
  statusLabels: {
    in_force: { en: 'In Force', gu: 'અમલમાં' },
    proposed: { en: 'Proposed / Draft', gu: 'સૂચિત / ડ્રાફ્ટ' },
    withdrawn: { en: 'Withdrawn', gu: 'પાછું ખેંચાયેલ' },
    authority_specific: { en: 'Authority-Specific', gu: 'સત્તામંડળ મુજબ' },
  } satisfies Record<RegulationStatus, LocalizedText>,
  permissionLabels: {
    permissible: { en: 'Permissible', gu: 'માન્ય (Permissible)' },
    conditional: { en: 'Conditional', gu: 'શરતી માન્ય (Conditional)' },
    prohibited: { en: 'Prohibited (Negative List)', gu: 'પ્રતિબંધિત (નેગેટિવ લિસ્ટ)' },
  },
  zones: {
    R1: { en: 'R1 — Residential Zone 1', gu: 'R1 — રહેણાંક ઝોન 1' },
    R2: { en: 'R2 — Residential Zone 2', gu: 'R2 — રહેણાંક ઝોન 2' },
    R3: { en: 'R3 — Residential Zone 3', gu: 'R3 — રહેણાંક ઝોન 3' },
    C1: { en: 'C1 — Commercial / Core Comm.', gu: 'C1 — વાણિજ્યિક ઝોન 1' },
    C2: { en: 'C2 — General Commercial', gu: 'C2 — સામાન્ય વાણિજ્યિક ઝોન 2' },
    C4: { en: 'C4 — Central Business District (CBD)', gu: 'C4 — સેન્ટ્રલ બિઝનેસ ડિસ્ટ્રિક્ટ (CBD)' },
    TOZ: { en: 'TOZ — Transit Oriented Zone', gu: 'TOZ — ટ્રાન્ઝિટ ઓરિએન્ટેડ ઝોન' },
    GM: { en: 'GM — Gamtal Area', gu: 'GM — ગામતળ વિસ્તાર' },
    CW: { en: 'CW — Core Walled City', gu: 'CW — કોર વોલ્ડ સિટી' },
    I1: { en: 'I1 — Light / General Industrial', gu: 'I1 — હળવો / સામાન્ય ઔદ્યોગિક' },
    I2: { en: 'I2 — Heavy / Special Industrial', gu: 'I2 — ભારે / વિશેષ ઔદ્યોગિક' },
  },
  buildingTypes: {
    bungalow: { en: 'Bungalow / Detached Dwelling', gu: 'બંગલો / સ્વતંત્ર રહેણાંક' },
    apartment: { en: 'Apartment / Flats (Residential)', gu: 'એપાર્ટમેન્ટ / ફ્લેટ્સ (રહેણાંક)' },
    commercial: { en: 'Commercial (Offices / Retail)', gu: 'વાણિજ્યિક (ઓફિસ / દુકાનો)' },
    mixed: { en: 'Mixed Use (Comm. + Res.)', gu: 'મિશ્ર ઉપયોગ (વાણિજ્યિક + રહેણાંક)' },
    institutional: { en: 'Institutional / School / College', gu: 'સંસ્થાકીય / શાળા / કોલેજ' },
    hospital: { en: 'Hospital / Healthcare', gu: 'હોસ્પિટલ / આરોગ્ય કેન્દ્ર' },
    industrial: { en: 'Industrial / Warehouse', gu: 'ઔદ્યોગિક / વેરહાઉસ' },
  },
  units: {
    m: { en: 'm', gu: 'મી.' },
    ft: { en: 'ft', gu: 'ફૂટ' },
    sqm: { en: 'sq m', gu: 'ચો.મી.' },
    sqyd: { en: 'sq yd', gu: 'ચો.વાર' },
    sqft: { en: 'sq ft', gu: 'ચો.ફૂટ' },
  },
};

export function t(item: LocalizedText, lang: LanguageMode): string {
  return pickText(item, lang);
}
