import type { ActivityDefinition, ZoneCode } from '../../types/gdcr';

const ALL_ZONES: ZoneCode[] = ['R1', 'R2', 'R3', 'C1', 'C2', 'C4', 'TOZ', 'GM', 'CW', 'I1', 'I2'];

function makeRules(
  overrides: Partial<ActivityDefinition['zoneRules']>,
  fallback: ActivityDefinition['zoneRules']['R1'] = { defaultStatus: 'prohibited' }
): ActivityDefinition['zoneRules'] {
  const out = {} as ActivityDefinition['zoneRules'];
  for (const z of ALL_ZONES) {
    out[z] = overrides[z] ?? fallback;
  }
  return out;
}

/**
 * Models Gujarat's Nov 25, 2026 shift toward a zone-wise negative-list framework,
 * where road width (especially 18 m and 30 m+) gates non-residential uses in residential zones.
 * Pre-design summary only — always confirm itemized schedules against official gazette annexes.
 */
export const ACTIVITIES: ActivityDefinition[] = [
  {
    id: 'residential-dwelling',
    name: { en: 'Residential (Bungalow / Apartment)', gu: 'રહેણાંક (બંગલો / એપાર્ટમેન્ટ)' },
    category: { en: 'Residential', gu: 'રહેણાંક' },
    description: {
      en: 'Detached houses, semi-detached dwellings, flats & housing schemes.',
      gu: 'સ્વતંત્ર મકાન, ટેનામેન્ટ, ફ્લેટ્સ અને રહેણાંક યોજનાઓ.',
    },
    zoneRules: makeRules({
      R1: { defaultStatus: 'permissible' },
      R2: { defaultStatus: 'permissible' },
      R3: { defaultStatus: 'permissible', conditionNote: { en: 'Low density & strict ground coverage.', gu: 'ઓછી ઘનતા અને કડક ગ્રાઉન્ડ કવરેજ.' } },
      C1: { defaultStatus: 'permissible' },
      C2: { defaultStatus: 'permissible' },
      C4: { defaultStatus: 'permissible' },
      TOZ: { defaultStatus: 'permissible' },
      GM: { defaultStatus: 'permissible' },
      CW: { defaultStatus: 'permissible' },
      I1: { defaultStatus: 'prohibited', conditionNote: { en: 'Negative list in Industrial zone (except caretaker quarters).', gu: 'ઔદ્યોગિક ઝોનમાં પ્રતિબંધિત (કેરટેકર ક્વાર્ટર સિવાય).' } },
      I2: { defaultStatus: 'prohibited' },
    }),
  },
  {
    id: 'retail-shops',
    name: { en: 'Retail Shops / Showrooms', gu: 'છૂટક દુકાનો / શો-રૂમ' },
    category: { en: 'Commercial', gu: 'વાણિજ્યિક' },
    description: {
      en: 'Shops, clinics, salons, grocery & neighbourhood commercial premises.',
      gu: 'દુકાનો, સલૂન, કરિયાણા અને વિસ્તારના વાણિજ્યિક એકમો.',
    },
    zoneRules: makeRules({
      R1: {
        defaultStatus: 'conditional',
        conditionalMinRoadWidthM: 12,
        conditionNote: { en: 'Allowed subject to road width (≥12 m ground/convenience; broader uses ≥18 m under Nov 2026 update).', gu: 'રોડની પહોળાઈ મુજબ માન્ય (≥12 મી. દુકાનો; ≥18 મી. રોડ પર વ્યાપક વાણિજ્યિક ઉપયોગ).' },
      },
      R2: {
        defaultStatus: 'conditional',
        conditionalMinRoadWidthM: 18,
        conditionNote: { en: 'Broader commercial uses permitted along ≥18 m roads (verify local TP scheme).', gu: '≥18 મી. રોડ પર વાણિજ્યિક ઉપયોગ શક્ય (TP સ્કીમ ચકાસો).' },
      },
      R3: { defaultStatus: 'prohibited' },
      C1: { defaultStatus: 'permissible' },
      C2: { defaultStatus: 'permissible' },
      C4: { defaultStatus: 'permissible' },
      TOZ: { defaultStatus: 'permissible' },
      GM: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 9 },
      CW: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 9 },
      I1: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 18, conditionNote: { en: 'Ancillary industrial retail / display only.', gu: 'ઔદ્યોગિક આનુષંગિક પ્રદર્શન / દુકાનો પૂરતું.' } },
      I2: { defaultStatus: 'prohibited' },
    }),
  },
  {
    id: 'corporate-office',
    name: { en: 'Offices / IT & Business Centres', gu: 'ઓફિસ / IT અને બિઝનેસ સેન્ટર' },
    category: { en: 'Commercial', gu: 'વાણિજ્યિક' },
    description: {
      en: 'Professional offices, banks, IT/ITES, GCC offices & co-working.',
      gu: 'વ્યાવસાયિક ઓફિસો, બેંકો, IT/ITES, GCC અને કો-વર્કિંગ સ્પેસ.',
    },
    zoneRules: makeRules({
      R1: {
        defaultStatus: 'conditional',
        conditionalMinRoadWidthM: 18,
        conditionNote: { en: 'Expanded under Nov 25, 2026 CGDCR update along ≥18 m roads.', gu: '25 નવેમ્બર 2026 સુધારા મુજબ ≥18 મી. રોડ પર માન્ય.' },
      },
      R2: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 18 },
      R3: { defaultStatus: 'prohibited' },
      C1: { defaultStatus: 'permissible' },
      C2: { defaultStatus: 'permissible' },
      C4: { defaultStatus: 'permissible' },
      TOZ: { defaultStatus: 'permissible' },
      GM: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 12 },
      CW: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 9 },
      I1: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 18 },
      I2: { defaultStatus: 'prohibited' },
    }),
  },
  {
    id: 'hotel-hospitality',
    name: { en: 'Hotels / Hospitality / Restaurants', gu: 'હોટેલ / હોસ્પિટાલિટી / રેસ્ટોરન્ટ' },
    category: { en: 'Hospitality', gu: 'હોસ્પિટાલિટી' },
    description: {
      en: 'Hotels, guest houses, serviced apartments & dining venues.',
      gu: 'હોટેલો, ગેસ્ટ હાઉસ, સર્વિસ એપાર્ટમેન્ટ અને રેસ્ટોરન્ટ.',
    },
    zoneRules: makeRules({
      R1: {
        defaultStatus: 'conditional',
        conditionalMinRoadWidthM: 18,
        conditionNote: { en: 'Permissible on ≥18 m roads (larger star hotels/banquets may need ≥30 m road).', gu: '≥18 મી. રોડ પર માન્ય (મોટી હોટેલ/બેન્ક્વેટ માટે ≥30 મી. રોડ જરૂરી).' },
      },
      R2: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 18 },
      R3: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 30, conditionNote: { en: 'Resort/eco-hospitality only subject to strict coverage.', gu: 'માત્ર રિસોર્ટ/ઇકો-હોસ્પિટાલિટી, કડક કવરેજ સાથે.' } },
      C1: { defaultStatus: 'permissible', minRoadWidthM: 12 },
      C2: { defaultStatus: 'permissible', minRoadWidthM: 12 },
      C4: { defaultStatus: 'permissible' },
      TOZ: { defaultStatus: 'permissible' },
      GM: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 12 },
      CW: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 12 },
      I1: { defaultStatus: 'prohibited' },
      I2: { defaultStatus: 'prohibited' },
    }),
  },
  {
    id: 'education-school',
    name: { en: 'Educational (School / College / Coaching)', gu: 'શૈક્ષણિક (શાળા / કોલેજ / કોચિંગ)' },
    category: { en: 'Institutional', gu: 'સંસ્થાકીય' },
    description: {
      en: 'Preschools, schools, colleges & training institutions.',
      gu: 'પ્રી-સ્કૂલ, શાળાઓ, કોલેજો અને તાલીમ સંસ્થાઓ.',
    },
    zoneRules: makeRules({
      R1: {
        defaultStatus: 'conditional',
        conditionalMinRoadWidthM: 12,
        conditionNote: { en: 'Preschool on ≥9–12 m; K-12/colleges require ≥18 m road & Fire NOC.', gu: 'પ્રી-સ્કૂલ માટે ≥9–12 મી.; શાળા/કોલેજ માટે ≥18 મી. રોડ અને ફાયર NOC.' },
      },
      R2: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 12 },
      R3: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 18 },
      C1: { defaultStatus: 'permissible', minRoadWidthM: 12 },
      C2: { defaultStatus: 'permissible', minRoadWidthM: 12 },
      C4: { defaultStatus: 'permissible', minRoadWidthM: 18 },
      TOZ: { defaultStatus: 'permissible', minRoadWidthM: 12 },
      GM: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 9 },
      CW: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 9 },
      I1: { defaultStatus: 'prohibited' },
      I2: { defaultStatus: 'prohibited' },
    }),
  },
  {
    id: 'hospital-clinic',
    name: { en: 'Hospital / Nursing Home / Clinic', gu: 'હોસ્પિટલ / નર્સિંગ હોમ / ક્લિનિક' },
    category: { en: 'Healthcare', gu: 'આરોગ્ય' },
    description: {
      en: 'OPD clinics, diagnostic labs, nursing homes & multi-specialty hospitals.',
      gu: 'OPD ક્લિનિક, લેબોરેટરી, નર્સિંગ હોમ અને મલ્ટિ-સ્પેશિયાલિટી હોસ્પિટલ.',
    },
    zoneRules: makeRules({
      R1: {
        defaultStatus: 'conditional',
        conditionalMinRoadWidthM: 12,
        conditionNote: { en: 'Clinics on ≥12 m; multi-specialty hospitals require ≥18 m–30 m road, 2 m staircase & Fire NOC.', gu: 'ક્લિનિક માટે ≥12 મી.; મોટી હોસ્પિટલ માટે ≥18–30 મી. રોડ, 2 મી. સીડી અને ફાયર NOC.' },
      },
      R2: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 18 },
      R3: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 18 },
      C1: { defaultStatus: 'permissible', minRoadWidthM: 12 },
      C2: { defaultStatus: 'permissible', minRoadWidthM: 12 },
      C4: { defaultStatus: 'permissible', minRoadWidthM: 18 },
      TOZ: { defaultStatus: 'permissible', minRoadWidthM: 12 },
      GM: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 12 },
      CW: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 12 },
      I1: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 18, conditionNote: { en: 'Occupational health / emergency centre only.', gu: 'માત્ર ઔદ્યોગિક આરોગ્ય / ઇમરજન્સી સેન્ટર.' } },
      I2: { defaultStatus: 'prohibited' },
    }),
  },
  {
    id: 'mall-assembly',
    name: { en: 'Shopping Mall / Multiplex / Banquet', gu: 'શોપિંગ મોલ / મલ્ટિપ્લેક્સ / બેન્ક્વેટ' },
    category: { en: 'Assembly', gu: 'સભા / એસેમ્બલી' },
    description: {
      en: 'High-footfall malls, cinemas, auditoriums & party plots/banquets.',
      gu: 'વધુ ભીડ ધરાવતા મોલ, સિનેમા, ઓડિટોરિયમ અને પાર્ટી પ્લોટ/બેન્ક્વેટ.',
    },
    zoneRules: makeRules({
      R1: {
        defaultStatus: 'conditional',
        conditionalMinRoadWidthM: 30,
        conditionNote: { en: 'Special building rules apply; strictly gated to ≥30 m arterial roads.', gu: 'સ્પેશિયલ બિલ્ડિંગ નિયમો; માત્ર ≥30 મી. મુખ્ય રોડ પર શક્ય.' },
      },
      R2: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 30 },
      R3: { defaultStatus: 'prohibited' },
      C1: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 18 },
      C2: { defaultStatus: 'permissible', minRoadWidthM: 18 },
      C4: { defaultStatus: 'permissible', minRoadWidthM: 18 },
      TOZ: { defaultStatus: 'permissible', minRoadWidthM: 18 },
      GM: { defaultStatus: 'prohibited' },
      CW: { defaultStatus: 'prohibited' },
      I1: { defaultStatus: 'prohibited' },
      I2: { defaultStatus: 'prohibited' },
    }),
  },
  {
    id: 'warehouse-logistics',
    name: { en: 'Warehouse / Godown / Logistics Hub', gu: 'વેરહાઉસ / ગોડાઉન / લોજિસ્ટિક્સ' },
    category: { en: 'Logistics', gu: 'લોજિસ્ટિક્સ' },
    description: {
      en: 'Non-hazardous storage, cold storage & e-commerce distribution.',
      gu: 'બિન-જોખમી સંગ્રહ, કોલ્ડ સ્ટોરેજ અને વિતરણ કેન્દ્રો.',
    },
    zoneRules: makeRules({
      R1: { defaultStatus: 'prohibited', conditionNote: { en: 'Prohibited on negative list in Residential zones.', gu: 'રહેણાંક ઝોનમાં નેગેટિવ લિસ્ટ હેઠળ પ્રતિબંધિત.' } },
      R2: { defaultStatus: 'prohibited' },
      R3: { defaultStatus: 'prohibited' },
      C1: { defaultStatus: 'prohibited' },
      C2: { defaultStatus: 'conditional', conditionalMinRoadWidthM: 24 },
      C4: { defaultStatus: 'prohibited' },
      TOZ: { defaultStatus: 'prohibited' },
      GM: { defaultStatus: 'prohibited' },
      CW: { defaultStatus: 'prohibited' },
      I1: { defaultStatus: 'permissible', minRoadWidthM: 12 },
      I2: { defaultStatus: 'permissible', minRoadWidthM: 12 },
    }),
  },
  {
    id: 'light-industrial',
    name: { en: 'Light / Non-Polluting Industry', gu: 'હળવો / બિન-પ્રદૂષણકારી ઉદ્યોગ' },
    category: { en: 'Industrial', gu: 'ઔદ્યોગિક' },
    description: {
      en: 'Small workshops, white/green category assembly & packaging.',
      gu: 'નાના વર્કશોપ, ગ્રીન/વ્હાઇટ કેટેગરી એસેમ્બલી અને પેકેજિંગ.',
    },
    zoneRules: makeRules({
      R1: { defaultStatus: 'prohibited', conditionNote: { en: 'Negative list in residential zone (check household cottage exceptions).', gu: 'રહેણાંક ઝોનમાં પ્રતિબંધિત (નાના ગૃહઉદ્યોગ અપવાદ ચકાસો).' } },
      R2: { defaultStatus: 'prohibited' },
      R3: { defaultStatus: 'prohibited' },
      C1: { defaultStatus: 'prohibited' },
      C2: { defaultStatus: 'prohibited' },
      C4: { defaultStatus: 'prohibited' },
      TOZ: { defaultStatus: 'prohibited' },
      GM: { defaultStatus: 'prohibited' },
      CW: { defaultStatus: 'prohibited' },
      I1: { defaultStatus: 'permissible', minRoadWidthM: 9 },
      I2: { defaultStatus: 'permissible', minRoadWidthM: 9 },
    }),
  },
  {
    id: 'heavy-hazardous-industry',
    name: { en: 'Heavy / Chemical / Hazardous Industry', gu: 'ભારે / કેમિકલ / જોખમી ઉદ્યોગ' },
    category: { en: 'Industrial (Hazardous)', gu: 'ઔદ્યોગિક (જોખમી)' },
    description: {
      en: 'Red-category chemical, foundry, noxious or hazardous manufacturing.',
      gu: 'રેડ-કેટેગરી કેમિકલ, ફાઉન્ડ્રી અથવા જોખમી ઉત્પાદન એકમો.',
    },
    zoneRules: makeRules({
      R1: { defaultStatus: 'prohibited' },
      R2: { defaultStatus: 'prohibited' },
      R3: { defaultStatus: 'prohibited' },
      C1: { defaultStatus: 'prohibited' },
      C2: { defaultStatus: 'prohibited' },
      C4: { defaultStatus: 'prohibited' },
      TOZ: { defaultStatus: 'prohibited' },
      GM: { defaultStatus: 'prohibited' },
      CW: { defaultStatus: 'prohibited' },
      I1: { defaultStatus: 'prohibited', conditionNote: { en: 'Allowed only in I2 / designated GIDC chemical estates with GPCB consent.', gu: 'માત્ર I2 / GIDC કેમિકલ એસ્ટેટમાં GPCB મંજૂરી સાથે.' } },
      I2: {
        defaultStatus: 'conditional',
        conditionalMinRoadWidthM: 18,
        conditionNote: { en: 'Requires GPCB CTE/CCA, DISH & Fire NOC clearances.', gu: 'GPCB CTE/CCA, DISH અને ફાયર NOC અનિવાર્ય.' },
      },
    }),
  },
];
