import type { RegulationSection } from '../types/gdcr';

/**
 * Comprehensive Gujarat CGDCR 2017 (Consolidated through Dec 2026) Library
 * Covers full Part I (Procedure), Part II (Planning), Part III (Performance), and Glossary.
 * Applicability flags power dynamic inclusion inside Detailed PDF Compliance Reports.
 */
export const REGULATION_SECTIONS: RegulationSection[] = [
  // =========================================================================
  // PART I — PROCEDURE REGULATIONS (Regs. 1–6)
  // =========================================================================
  {
    id: 'p1-reg-1',
    part: 'I',
    regNumber: 'Reg. 1',
    chapter: { en: 'Part I • Procedure', gu: 'ભાગ 1 • કાર્યપદ્ધતિ' },
    title: { en: 'Short Title, Extent, Applicability & Saving', gu: 'ટૂંકું નામ, વ્યાપ, લાગુપાત્રતા અને અપવાદ' },
    summary: {
      en: 'Applies across all Gujarat urban development authorities, municipal corporations (D1–D2), nagarpalikas (D3–D8), and notified areas under the Gujarat Town Planning & Urban Development Act, 1976. Supersedes conflicting legacy city-specific GDCRs while preserving prior valid permissions.',
      gu: 'ગુજરાત ટાઉન પ્લાનિંગ એન્ડ અર્બન ડેવલપમેન્ટ એક્ટ, 1976 હેઠળના તમામ શહેરી વિકાસ સત્તામંડળો, મહાનગરપાલિકાઓ (D1–D2) અને નગરપાલિકાઓ (D3–D8) માં લાગુ પડે છે. અગાઉની માન્ય પરવાનગીઓ યથાવત્ રહે છે.',
    },
    keyPoints: [
      { en: 'Original Notification: GH/V/269 of 2017/EDB-102016-3629-L dt. 12.10.2017.', gu: 'મૂળ જાહેરનામું: GH/V/269 of 2017/EDB-102016-3629-L તા. 12.10.2017.' },
      { en: 'Specific Saving clause applies to Bhavnagar "City Area E" (GO dt. 09.10.2017).', gu: 'ભાવનગર "સિટી એરિયા E" માટે વિશેષ બચાવ કલમ લાગુ (તા. 09.10.2017).' },
      { en: 'Categorises Gujarat Competent Authorities into D1 to D10 tiers.', gu: 'સક્ષમ સત્તામંડળોને D1 થી D10 શ્રેણીમાં વર્ગીકૃત કરે છે.' },
    ],
    status: 'in_force',
    alwaysApplicable: true,
    tags: ['part 1', 'applicability', 'gtpuda', 'categories', 'd1', 'd2', 'saving', 'bhavnagar'],
  },
  {
    id: 'p1-reg-2',
    part: 'I',
    regNumber: 'Reg. 2',
    chapter: { en: 'Part I • Procedure', gu: 'ભાગ 1 • કાર્યપદ્ધતિ' },
    title: { en: 'Definitions & Interpretation', gu: 'વ્યાખ્યાઓ અને અર્થઘટન' },
    summary: {
      en: 'Defines 60+ statutory town-planning terms governing plan scrutiny, FSI computation, setbacks, building height, plinth, dwelling units, low-rise/high-rise classification, and special buildings across Gujarat.',
      gu: 'પ્લાન સ્ક્રૂટિની, FSI ગણતરી, સેટબેક, ઇમારત ઊંચાઈ, પ્લિન્થ, રહેણાંક એકમ અને લો-રાઇઝ/હાઇ-રાઇઝ વર્ગીકરણ માટે 60+ વૈધાનિક વ્યાખ્યાઓ.',
    },
    keyPoints: [
      { en: 'Cross-references Act, Building-Unit, Additions/Alterations, Clear Height (2.6 m parking), Common Plot & Refuge Area.', gu: 'બિલ્ડિંગ-યુનિટ, વધારા-ઘટાડા, ક્લિયર હાઇટ, કોમન પ્લોટ અને રેફ્યુજ એરિયાની વ્યાખ્યા.' },
      { en: 'Where a term conflicts with older rules, CGDCR 2017 (as amended through Nov 2026) prevails.', gu: 'જૂના નિયમો સાથે વિરોધાભાસ હોય તો અદ્યતન CGDCR 2017 લાગુ પડે છે.' },
    ],
    status: 'in_force',
    alwaysApplicable: true,
    tags: ['part 1', 'definitions', 'interpretation', 'terminology'],
  },
  {
    id: 'p1-reg-3',
    part: 'I',
    regNumber: 'Reg. 3',
    chapter: { en: 'Part I • Procedure', gu: 'ભાગ 1 • કાર્યપદ્ધતિ' },
    title: { en: 'Development Permission & Mandatory BU Permission', gu: 'વિકાસ પરવાનગી અને ફરજિયાત BU પરવાનગી' },
    summary: {
      en: 'Prohibits any development, construction, demolition, sub-division, or change of use without prior Development Permission (Raja Chitthi). Under Reg. 3.8, occupying any building without Building Use (BU) Permission is unauthorised use.',
      gu: 'અગાઉથી વિકાસ પરવાનગી (રજા ચિઠ્ઠી) વગર કોઈ પણ બાંધકામ, ડિમોલિશન, પ્લોટ વિભાજન કે ઉપયોગ ફેરફાર કરી શકાતો નથી. નિયમ 3.8 મુજબ BU વગર વપરાશ અનધિકૃત ગણાય છે.',
    },
    keyPoints: [
      { en: 'Reg. 3.9.1: Authority inspects within 21 days of completion notice (Form 12) & decides BU in Form 14.', gu: 'નિયમ 3.9.1: પૂર્ણતા નોટિસ (ફોર્મ 12) બાદ 21 દિવસમાં તપાસ અને ફોર્મ 14 માં BU નિર્ણય.' },
      { en: 'Reg. 3.9.4: Change of use after BU requires fresh application in Form 13 with Schedule 2C documents.', gu: 'નિયમ 3.9.4: BU પછી ઉપયોગ ફેરફાર માટે ફોર્મ 13 માં નવી મંજૂરી ફરજિયાત.' },
      { en: 'Water supply & drainage connections require valid BU Permission.', gu: 'પાણી અને ડ્રેનેજ જોડાણ માટે માન્ય BU પરવાનગી અનિવાર્ય.' },
    ],
    status: 'in_force',
    alwaysApplicable: true,
    tags: ['part 1', 'development permission', 'bu', 'raja chitthi', 'change of use', 'form 12', 'form 13', 'form 14'],
  },
  {
    id: 'p1-reg-4',
    part: 'I',
    regNumber: 'Reg. 4',
    chapter: { en: 'Part I • Procedure', gu: 'ભાગ 1 • કાર્યપદ્ધતિ' },
    title: { en: 'Responsibilities of Owner, Developer & Persons on Record (POR)', gu: 'માલિક, ડેવલપર અને પર્સન ઓન રેકોર્ડ (POR) ની જવાબદારીઓ' },
    summary: {
      en: 'Mandates registration and accountability of Architects, Engineers, Structural Designers, Clerks of Works/Supervisors, and Fire Safety Professionals (POR) from plan filing through BU issuance.',
      gu: 'પ્લાન દાખલ કરવાથી BU મંજૂરી સુધી આર્કિટેક્ટ, એન્જિનિયર, સ્ટ્રક્ચરલ ડિઝાઇનર, સુપરવાઇઝર અને ફાયર પ્રોફેશનલ (POR) ની નોંધણી અને જવાબદારી.',
    },
    keyPoints: [
      { en: 'POR registration uses Form 1; owner appointment uses Form 2; POR consent uses Form 4.', gu: 'POR નોંધણી માટે ફોર્મ 1; માલિક નિમણૂક ફોર્મ 2; POR સંમતિ ફોર્મ 4.' },
      { en: 'Change in ownership or POR pauses permission until Form 3 / affidavit is filed.', gu: 'માલિકી કે POR બદલાય ત્યારે ફોર્મ 3 / એફિડેવિટ રજૂ ન થાય ત્યાં સુધી પરવાનગી સ્થગિત.' },
      { en: 'Misrepresentation may trigger revocation of permission & de-registration of POR.', gu: 'ખોટી માહિતી બદલ પરવાનગી રદ અને POR ડી-રજીસ્ટર થઈ શકે.' },
    ],
    status: 'in_force',
    alwaysApplicable: true,
    tags: ['part 1', 'por', 'architect', 'structural engineer', 'owner', 'affidavit', 'revocation'],
  },
  {
    id: 'p1-reg-5',
    part: 'I',
    regNumber: 'Reg. 5',
    chapter: { en: 'Part I • Procedure', gu: 'ભાગ 1 • કાર્યપદ્ધતિ' },
    title: { en: 'Obtaining, Revising & Revalidating Development Permission', gu: 'વિકાસ પરવાનગી મેળવવાની, સુધારવાની અને રિન્યુ કરવાની પ્રક્રિયા' },
    summary: {
      en: 'Details online ODPS filing, scrutiny fee payment, required drawings/documents (7/12, 8A, Sale Deed, TP F-Form, Part Plan, NA Order), validity period, Revised Permission (Form 8), and Revalidation (Form 9).',
      gu: 'ઓનલાઇન ODPS અરજી, સ્ક્રૂટિની ફી, જરૂરી દસ્તાવેજો (7/12, 8A, દસ્તાવેજ, TP F-ફોર્મ, પાર્ટ પ્લાન, NA ઓર્ડર), માન્યતા અવધિ, રિવાઇઝ્ડ પરવાનગી (ફોર્મ 8) અને રીવેલિડેશન (ફોર્મ 9).',
    },
    keyPoints: [
      { en: 'Government/Authority developments notify Competent Authority with Schedule 20 drawings (Reg. 2.16).', gu: 'સરકારી બાંધકામ માટે શેડ્યૂલ 20 મુજબ લેખિત જાણ કરવી જરૂરી.' },
      { en: 'Scrutiny timelines target up to 90 days for complete applications (faster under ODPS self-cert).', gu: 'સંપૂર્ણ અરજી માટે 90 દિવસ સુધીની મંજૂરી સમયમર્યાદા.' },
      { en: 'Non-TP plots require Collector Section 65 NA Order before plan approval.', gu: 'નોન-TP પ્લોટ માટે પ્લાન મંજૂરી પહેલાં કલેક્ટર કલમ 65 NA ઓર્ડર ફરજિયાત.' },
    ],
    status: 'in_force',
    alwaysApplicable: true,
    tags: ['part 1', 'odps', 'scrutiny fee', 'revalidation', 'revised permission', 'na', '7/12', '8a', 'schedule 20'],
  },
  {
    id: 'p1-reg-6',
    part: 'I',
    regNumber: 'Reg. 6',
    chapter: { en: 'Part I • Procedure', gu: 'ભાગ 1 • કાર્યપદ્ધતિ' },
    title: { en: 'Procedure During Construction & BU Filing', gu: 'બાંધકામ દરમિયાનની પ્રક્રિયા અને BU અરજી' },
    summary: {
      en: 'Requires site copy of sanctioned plan, notice of commencement & plinth-level inspection (Form 10), safety during excavation/demolition, completion notice (Form 12), BU application (Form 13), and structural inspection report (Form 15).',
      gu: 'સાઇટ પર મંજૂર પ્લાનની નકલ, કામ શરૂ કરવાની અને પ્લિન્થ ચેક નોટિસ (ફોર્મ 10), ખોદકામ સુરક્ષા, પૂર્ણતા નોટિસ (ફોર્મ 12), BU અરજી (ફોર્મ 13) અને સ્ટ્રક્ચરલ રિપોર્ટ (ફોર્મ 15).',
    },
    keyPoints: [
      { en: 'Deviations noticed on site may attract 7-day rectification/demolition notice.', gu: 'નિયમભંગ બાંધકામ બદલ 7 દિવસની સુધારા/ડિમોલિશન નોટિસ મળી શકે.' },
      { en: 'BU grant does not waive Fire Safety NOC, Lift Licence, or other statutory NOCs (Reg. 3.9.2).', gu: 'BU પરવાનગી અન્ય વિભાગોની NOC (ફાયર, લિફ્ટ વગેરે) ની અવેજી નથી.' },
    ],
    status: 'in_force',
    alwaysApplicable: true,
    tags: ['part 1', 'plinth', 'construction', 'inspection', 'bu', 'completion', 'form 10', 'form 15'],
  },

  // =========================================================================
  // PART II — PLANNING REGULATIONS (Regs. 7–22)
  // =========================================================================
  {
    id: 'p2-reg-7',
    part: 'II',
    regNumber: 'Reg. 7',
    chapter: { en: 'Part II • Planning', gu: 'ભાગ 2 • આયોજન' },
    title: { en: 'Use Zones, Negative List & Road-Width Controls', gu: 'ઉપયોગ ઝોન, નેગેટિવ લિસ્ટ અને રોડ-પહોળાઈ નિયંત્રણો' },
    summary: {
      en: 'Defines all land-use zones (R1–R3, C1–C4, TOZ, GM, CW, I1–I2, AG) and permissible/prohibited uses. Updated on 25 Nov 2026 toward a zone-wise negative-list model opening broader commercial, hotel & institutional uses on ≥18 m and ≥30 m roads.',
      gu: 'તમામ ઝોન (R1–R3, C1–C4, TOZ, GM, CW, I1–I2, AG) અને માન્ય/પ્રતિબંધિત ઉપયોગો. 25 નવેમ્બર 2026 થી ઝોન-વાઇઝ નેગેટિવ-લિસ્ટ પદ્ધતિ અને ≥18 મી./≥30 મી. રોડ પર વ્યાપક ઉપયોગોની છૂટ.',
    },
    keyPoints: [
      { en: 'Use permissibility depends on BOTH zone code AND abutting road width.', gu: 'ઉપયોગની મંજૂરી ઝોન અને રોડની પહોળાઈ બંને પર આધારિત છે.' },
      { en: 'Replaces positive-only zoning with restricted/negative-list approach (25.11.2026).', gu: 'માત્ર માન્ય યાદીના બદલે પ્રતિબંધિત (નેગેટિવ) યાદી અભિગમ (25.11.2026).' },
    ],
    status: 'in_force',
    updatedDate: '25 Nov 2026',
    alwaysApplicable: true,
    tags: ['part 2', 'zoning', 'negative list', 'road width', 'r1', 'r2', 'c1', 'c2', 'commercial', 'permissible use'],
  },
  {
    id: 'p2-reg-8',
    part: 'II',
    regNumber: 'Reg. 8',
    chapter: { en: 'Part II • Planning', gu: 'ભાગ 2 • આયોજન' },
    title: { en: 'FSI, Building Height, Margins & Common Plot', gu: 'FSI, ઇમારત ઊંચાઈ, માર્જિન અને કોમન પ્લોટ' },
    summary: {
      en: 'Core quantitative chapter covering Base & Chargeable FSI (Tables 6.5–6.20), maximum height by road width (Table 6.23 / 8.1), front/side/rear margins by authority tier (D1–D10), corner-plot dual road-side margins, and common plots (typically 10% for ≥2,000 sq m).',
      gu: 'બેઝ અને ચાર્જેબલ FSI (ટેબલ 6.5–6.20), રોડની પહોળાઈ મુજબ ઊંચાઈ (ટેબલ 6.23 / 8.1), D1–D10 માર્જિન, કોર્નર પ્લોટ બેવડા માર્જિન અને કોમન પ્લોટ (≥2,000 ચો.મી. માટે 10%).',
    },
    keyPoints: [
      { en: 'Chargeable FSI priced at 30% of active Jantri rate since 13.04.2023 variation (earlier 40%).', gu: '13.04.2023 થી ચાર્જેબલ FSI દર જંત્રીના 30% (અગાઉ 40%).' },
      { en: 'Draft Jul/Aug 2026 proposes capping detached bungalows at 12 m (3 storeys); verify final status.', gu: 'જુલાઈ/ઓગસ્ટ 2026 ડ્રાફ્ટ મુજબ બંગલા માટે 12 મી. (3 માળ) મર્યાદા સૂચિત છે.' },
      { en: 'GMC sector plots read Table 6.6 (height & coverage) rather than FSI ratio.', gu: 'GMC સેક્ટર પ્લોટમાં FSI ના બદલે ટેબલ 6.6 (ઊંચાઈ અને કવરેજ) લાગુ.' },
    ],
    status: 'in_force',
    updatedDate: '13 Apr 2023',
    alwaysApplicable: true,
    tags: ['part 2', 'fsi', 'chargeable fsi', 'height', 'margins', 'setback', 'common plot', 'ground coverage', 'corner plot', 'table 6.5'],
  },
  {
    id: 'p2-reg-9',
    part: 'II',
    regNumber: 'Reg. 9',
    chapter: { en: 'Part II • Planning', gu: 'ભાગ 2 • આયોજન' },
    title: { en: 'Core Walled City (CW) & Heritage TDR', gu: 'કોર વોલ્ડ સિટી (CW) અને હેરિટેજ TDR' },
    summary: {
      en: 'Compact historic city regulations balancing higher ground coverage with heritage conservation, narrow-street setbacks, and Transferable Development Rights (Heritage TDR §7.6).',
      gu: 'ઐતિહાસિક કોર વોલ્ડ સિટી માટે હેરિટેજ સંરક્ષણ, સાંકડી શેરીના સેટબેક અને હેરિટેજ TDR (§7.6) સહિતના નિયમો.',
    },
    keyPoints: [
      { en: 'Strict height caps aligned with heritage precinct rules and street width.', gu: 'હેરિટેજ વિસ્તાર અને શેરીની પહોળાઈ મુજબ કડક ઊંચાઈ મર્યાદા.' },
      { en: 'Conservation permissions require Heritage Cell NOC where listed.', gu: 'સૂચિબદ્ધ હેરિટેજ મિલકત માટે હેરિટેજ સેલની NOC જરૂરી.' },
    ],
    status: 'in_force',
    appliesToZones: ['CW'],
    tags: ['part 2', 'cw', 'core walled city', 'heritage', 'tdr'],
  },
  {
    id: 'p2-reg-10-11',
    part: 'II',
    regNumber: 'Regs. 10–11',
    chapter: { en: 'Part II • Planning', gu: 'ભાગ 2 • આયોજન' },
    title: { en: 'Gamtal Area (GM) & Gamtal Extension (GME)', gu: 'ગામતળ વિસ્તાર (GM) અને ગામતળ વિસ્તરણ (GME)' },
    summary: {
      en: 'Village-settlement norms allowing compact residential footprints with street-line setbacks, open-space considerations, and restricted non-compatible industrial activity.',
      gu: 'ગામતળ અને ગામતળ વિસ્તરણ માટે શેરી-લાઇન સેટબેક સાથે કોમ્પેક્ટ રહેણાંક બાંધકામના નિયમો અને પ્રદૂષણકારી ઉદ્યોગ પર પ્રતિબંધ.',
    },
    keyPoints: [
      { en: 'Verify regular street line setback from local authority / Taluka survey.', gu: 'સ્થાનિક સત્તામંડળ / તાલુકા સર્વે મુજબ શેરી-લાઇન સેટબેક ચકાસો.' },
    ],
    status: 'in_force',
    appliesToZones: ['GM'],
    tags: ['part 2', 'gamtal', 'gm', 'gme', 'village'],
  },
  {
    id: 'p2-reg-12',
    part: 'II',
    regNumber: 'Reg. 12',
    chapter: { en: 'Part II • Planning', gu: 'ભાગ 2 • આયોજન' },
    title: { en: 'Residential Affordable Housing (RAH §8.2)', gu: 'રેસિડેન્શિયલ એફોર્ડેબલ હાઉસિંગ (RAH §8.2)' },
    summary: {
      en: 'Incentive overlay supporting affordable dwelling units with permissible FSI up to 2.7 and unit-size pricing schedule (Table 8.2) for chargeable FSI.',
      gu: 'સસ્તા આવાસો માટે 2.7 સુધી FSI અને ટેબલ 8.2 મુજબના ચાર્જેબલ FSI દરની પ્રોત્સાહક જોગવાઈ.',
    },
    keyPoints: [
      { en: 'Maximum dwelling unit carpet area caps apply to qualify for RAH incentives.', gu: 'RAH લાભ માટે રહેણાંક એકમના મહત્તમ કાર્પેટ એરિયાની મર્યાદા લાગુ.' },
    ],
    status: 'in_force',
    appliesToZones: ['R1', 'R2'],
    appliesToTypes: ['apartment'],
    tags: ['part 2', 'rah', 'affordable housing', 'ews', 'lig', 'fsi 2.7'],
  },
  {
    id: 'p2-reg-13',
    part: 'II',
    regNumber: 'Reg. 13',
    chapter: { en: 'Part II • Planning', gu: 'ભાગ 2 • આયોજન' },
    title: { en: 'Transit Oriented Zone (TOZ / SPD4 §8.3)', gu: 'ટ્રાન્ઝિટ ઓરિએન્ટેડ ઝોન (TOZ / SPD4 §8.3)' },
    summary: {
      en: 'High-density overlay along notified BRTS / Metro / Transport nodes replacing base zone FSI with up to 4.0 max FSI, promoting pedestrian access and mixed-use development.',
      gu: 'BRTS / મેટ્રો કોરિડોરમાં 4.0 સુધી FSI આપતો ઝોન, જે પગપાળા સુવિધા અને મિશ્ર ઉપયોગને પ્રોત્સાહન આપે છે.',
    },
    keyPoints: [
      { en: 'Chargeable FSI above base applies only inside officially delineated TOZ boundary.', gu: 'સત્તાવાર TOZ હદમાં જ 4.0 સુધી FSI માન્ય.' },
    ],
    status: 'in_force',
    appliesToZones: ['TOZ'],
    tags: ['part 2', 'toz', 'spd4', 'metro', 'brts', 'fsi 4.0'],
  },
  {
    id: 'p2-reg-14',
    part: 'II',
    regNumber: 'Reg. 14',
    chapter: { en: 'Part II • Planning', gu: 'ભાગ 2 • આયોજન' },
    title: { en: 'Restricted Zone (RZ), Water Bodies & Buffer Norms', gu: 'પ્રતિબંધિત ઝોન (RZ), જળાશય અને બફર નિયમો' },
    summary: {
      en: 'Protects lakes, rivers, canals, nallas, railway corridors, defence areas, and high-tension power lines with mandatory no-development buffer distances (Table 6.1).',
      gu: 'તળાવ, નદી, કેનાલ, રેલવે, ડિફેન્સ અને હાઇ-ટેન્શન વીજ લાઇન નજીક ફરજિયાત બફર અંતર અને બાંધકામ પ્રતિબંધ (ટેબલ 6.1).',
    },
    keyPoints: [
      { en: 'Minimum setback from notified water-body edge & HT electrical lines strictly verified.', gu: 'જળાશય અને HT લાઇનથી લઘુતમ અંતર ફરજિયાત ચકાસવું.' },
    ],
    status: 'in_force',
    alwaysApplicable: true,
    tags: ['part 2', 'restricted zone', 'buffer', 'lake', 'river', 'canal', 'ht line', 'railway'],
  },
  {
    id: 'p2-reg-15',
    part: 'II',
    regNumber: 'Reg. 15',
    chapter: { en: 'Part II • Planning', gu: 'ભાગ 2 • આયોજન' },
    title: { en: 'Central Business District (CBD / C4)', gu: 'સેન્ટ્રલ બિઝનેસ ડિસ્ટ્રિક્ટ (CBD / C4)' },
    summary: {
      en: 'Dedicated high-intensity core commercial zone permitting up to 4.0+ FSI and tall iconic towers with active ground-floor frontages and strict traffic/parking compliance.',
      gu: '4.0+ FSI અને ઊંચા આઇકોનિક ટાવર માટેનો વિશેષ મુખ્ય વાણિજ્યિક ઝોન, કડક પાર્કિંગ અને ટ્રાફિક નિયમો સાથે.',
    },
    keyPoints: [
      { en: 'Supports corporate HQs, retail, hospitality & high-density mixed uses.', gu: 'કોર્પોરેટ ઓફિસ, રિટેલ, હોટેલ અને મિશ્ર ઉપયોગ માટે યોગ્ય.' },
    ],
    status: 'in_force',
    appliesToZones: ['C4'],
    tags: ['part 2', 'cbd', 'c4', 'central business district', 'fsi 4.0'],
  },
  {
    id: 'p2-reg-16-17',
    part: 'II',
    regNumber: 'Regs. 16–17',
    chapter: { en: 'Part II • Planning', gu: 'ભાગ 2 • આયોજન' },
    title: { en: 'Agricultural Zones & Mining / Quarrying / Brick Kiln', gu: 'ખેતીવાડી ઝોન અને માઇનિંગ / ક્વોરી / ઈંટ ભઠ્ઠા' },
    summary: {
      en: 'Governs permissible farmhouses, agro-processing, cold storage, and regulated mining/quarry/brick-kiln operations (Table 6.20) outside urbanizable zones.',
      gu: 'ખેતીવાડી ઝોનમાં ફાર્મહાઉસ, એગ્રો-પ્રોસેસિંગ અને માઇનિંગ/ક્વોરી/ઈંટ ભઠ્ઠાના નિયમો (ટેબલ 6.20).',
    },
    keyPoints: [
      { en: 'Residential/commercial conversion outside TP requires Sec. 65 NA permission & zone clearance.', gu: 'બિન-ખેતી ઉપયોગ માટે કલમ 65 NA અને ઝોન ક્લિયરન્સ જરૂરી.' },
    ],
    status: 'in_force',
    requiresNonTp: true,
    tags: ['part 2', 'agriculture', 'farmhouse', 'mining', 'quarry', 'brick kiln', 'na'],
  },
  {
    id: 'p2-reg-18',
    part: 'II',
    regNumber: 'Reg. 18',
    chapter: { en: 'Part II • Planning', gu: 'ભાગ 2 • આયોજન' },
    title: { en: 'Special Buildings (Malls, Hospitals, Schools, Hotels)', gu: 'સ્પેશિયલ બિલ્ડિંગ (મોલ, હોસ્પિટલ, શાળા, હોટેલ)' },
    summary: {
      en: 'Triggers enhanced roadside margins (min 6.0 m), wider approach roads, unobstructed all-around fire tender movement lane, and mandatory Fire NOC for high-footfall occupancies.',
      gu: 'વધુ અવરજવર ધરાવતી ઇમારતો માટે ઓછામાં ઓછું 6.0 મી. માર્જિન, પહોળો રોડ, ચારે બાજુ ફાયર ટેન્ડર માર્ગ અને ફરજિયાત ફાયર NOC.',
    },
    keyPoints: [
      { en: 'Applies to assembly halls, cinemas, malls, hospitals, nursing homes, hotels & institutions.', gu: 'મોલ, સિનેમા, હોસ્પિટલ, હોટેલ અને શૈક્ષણિક સંસ્થાઓને લાગુ.' },
    ],
    status: 'in_force',
    appliesToTypes: ['hospital', 'institutional', 'commercial', 'mixed'],
    tags: ['part 2', 'special building', 'mall', 'hospital', 'school', 'hotel', 'assembly', 'margin 6m'],
  },
  {
    id: 'p2-reg-19-20',
    part: 'II',
    regNumber: 'Regs. 19–20',
    chapter: { en: 'Part II • Planning', gu: 'ભાગ 2 • આયોજન' },
    title: { en: 'Fuelling Stations, Hoardings & Telecom Towers', gu: 'પેટ્રોલ પંપ, હોર્ડિંગ્સ અને ટેલિકોમ ટાવર' },
    summary: {
      en: 'Minimum plot area, frontage, setback & explosive-safety rules for petrol/CNG/EV stations, plus structural safety and height limits for outdoor advertising & mobile towers.',
      gu: 'પેટ્રોલ/CNG/EV સ્ટેશન માટે લઘુતમ પ્લોટ/ફ્રન્ટેજ તથા હોર્ડિંગ્સ અને મોબાઇલ ટાવર માટે સ્ટ્રક્ચરલ સુરક્ષાના નિયમો.',
    },
    keyPoints: [
      { en: 'PESO & Fire NOC mandatory for fuelling/CNG stations.', gu: 'પેટ્રોલ/CNG સ્ટેશન માટે PESO અને ફાયર NOC ફરજિયાત.' },
    ],
    status: 'authority_specific',
    tags: ['part 2', 'petrol pump', 'fuelling station', 'cng', 'hoarding', 'signage', 'telecom tower'],
  },
  {
    id: 'p2-reg-21',
    part: 'II',
    regNumber: 'Reg. 21 / Ch. 12.4',
    chapter: { en: 'Part II • Planning', gu: 'ભાગ 2 • આયોજન' },
    title: { en: 'Tall Buildings (> 70 m / > 100 m STC) & Special Developments', gu: 'ઊંચી ઇમારતો (> 70 મી. / > 100 મી. STC) અને વિશેષ વિકાસ' },
    summary: {
      en: 'Statewide Tall Building Variations (27.05.2021) allow skyscrapers >70 m / >100 m via Special Technical Committee (STC), wind tunnel test, disaster management plan, and min plot 2,500–3,500 sq m. Also covers special precinct plans (e.g., Gandhi Ashram area).',
      gu: '27.05.2021 ના સુધારાથી STC મંજૂરી, વિન્ડ ટનલ ટેસ્ટ, ડિઝાસ્ટર પ્લાન અને 2,500–3,500 ચો.મી. લઘુતમ પ્લોટ સાથે 70/100 મી.+ ઊંચા ટાવરોને મંજૂરી.',
    },
    keyPoints: [
      { en: '100–150 m height requires min 2,500 sq m plot; >150 m requires min 3,500 sq m plot.', gu: '100–150 મી.: 2,500 ચો.મી.; 150 મી.+: 3,500 ચો.મી. લઘુતમ પ્લોટ.' },
      { en: 'Mandatory AAI height clearance & third-party structural peer review.', gu: 'AAI ક્લિયરન્સ અને થર્ડ-પાર્ટી સ્ટ્રક્ચરલ રિવ્યુ ફરજિયાત.' },
    ],
    status: 'in_force',
    updatedDate: '27 May 2021',
    requiresTallBuilding: true,
    tags: ['part 2', 'tall building', 'stc', 'wind tunnel', 'skyscraper', '100m', '70m', 'gandhi ashram'],
  },
  {
    id: 'p2-reg-22',
    part: 'II',
    regNumber: 'Reg. 22',
    chapter: { en: 'Part II • Planning', gu: 'ભાગ 2 • આયોજન' },
    title: { en: 'Industrial Zones (I1/I2) & Plot Layout / Sub-Division', gu: 'ઔદ્યોગિક ઝોન (I1/I2) અને પ્લોટ લેઆઉટ / વિભાજન' },
    summary: {
      en: 'Controls internal road widths (min 9 m), loading/unloading bays, amalgamation, sub-division, and industrial margins in non-GIDC estates (GIDC estates apply GIDC GDCR + circulars).',
      gu: 'નોન-GIDC ઔદ્યોગિક ઝોનમાં આંતરિક રોડ (ઓછામાં ઓછો 9 મી.), લોડિંગ બે, પ્લોટ એકત્રીકરણ/વિભાજન અને માર્જિન નિયમો.',
    },
    keyPoints: [
      { en: 'Hazardous/Red-category industry restricted strictly to I2 / GIDC chemical estates.', gu: 'જોખમી/રેડ-કેટેગરી ઉદ્યોગ માત્ર I2 / GIDC કેમિકલ એસ્ટેટમાં માન્ય.' },
    ],
    status: 'in_force',
    appliesToZones: ['I1', 'I2'],
    appliesToTypes: ['industrial'],
    tags: ['part 2', 'industrial', 'i1', 'i2', 'gidc', 'layout', 'subdivision', 'amalgamation'],
  },

  // =========================================================================
  // PART III — PERFORMANCE REGULATIONS (Regs. 23–30)
  // =========================================================================
  {
    id: 'p3-reg-23',
    part: 'III',
    regNumber: 'Reg. 23',
    chapter: { en: 'Part III • Performance', gu: 'ભાગ 3 • કાર્યક્ષમતા' },
    title: { en: 'Buildings & Infrastructure (Rooms, Ventilation, Lifts, Accessibility)', gu: 'ઇમારત અને માળખાગત સુવિધા (ઓરડા, હવા-ઉજાસ, લિફ્ટ, દિવ્યાંગ સુવિધા)' },
    summary: {
      en: 'Prescribes compound wall height (max 2.0 m), plinth level, habitable room dimensions, ceiling heights, natural light/ventilation shafts, sanitation, electrical substation safety, lifts/elevators (>15 m height), and barrier-free wheelchair access ramps/toilets.',
      gu: 'કમ્પાઉન્ડ વોલ ઊંચાઈ (2.0 મી.), પ્લિન્થ, ઓરડાના માપ, હવા-ઉજાસ, સેનિટેશન, ઇલેક્ટ્રિકલ સબ-સ્ટેશન, લિફ્ટ (15 મી.+) અને દિવ્યાંગો માટે રેમ્પ/ટોઇલેટની સુવિધા.',
    },
    keyPoints: [
      { en: 'Lift Licence required from Inspector of Lifts for buildings taller than 15 m.', gu: '15 મી. થી ઊંચી ઇમારતોમાં લિફ્ટ ઇન્સ્પેક્ટરનું લાયસન્સ ફરજિયાત.' },
      { en: 'Universal accessibility ramps, handrails & tactile strips required in public/commercial buildings.', gu: 'જાહેર/વાણિજ્યિક ઇમારતોમાં વ્હીલચેર રેમ્પ અને હેન્ડરેલ ફરજિયાત.' },
    ],
    status: 'in_force',
    alwaysApplicable: true,
    tags: ['part 3', 'compound wall', 'ventilation', 'lighting', 'lift', 'elevator', 'accessibility', 'ramp', 'sanitation'],
  },
  {
    id: 'p3-reg-23-parking',
    part: 'III',
    regNumber: 'Reg. 13.2 & Table 13.5',
    chapter: { en: 'Part III • Performance', gu: 'ભાગ 3 • કાર્યક્ષમતા' },
    title: { en: 'Parking Area, Basement Ramps & EV-Ready Provisions', gu: 'પાર્કિંગ, બેઝમેન્ટ રેમ્પ અને EV-રેડી ચાર્જિંગ' },
    summary: {
      en: 'Sets minimum parking area (% of BUA: Res 20%, Comm 50%, Hospital 40%, Inst 30%), 2.6 m clear height at all points (Reg. 13.2.3), basement ramp widths/slopes (Table 13.5), and EV charging infrastructure readiness.',
      gu: 'BUA ના ટકા મુજબ પાર્કિંગ (રહેણાંક 20%, વાણિજ્યિક 50%, હોસ્પિટલ 40%), 2.6 મી. ક્લિયર હાઇટ, બેઝમેન્ટ રેમ્પ (ટેબલ 13.5) અને EV ચાર્જિંગ સુવિધા.',
    },
    keyPoints: [
      { en: 'Table 13.5 ramps: 3.5 m (≤500 sq m), 4.5 m (≤1,500), 5.5 m (≤3,000), dual 6.0 m (>3,000 sq m).', gu: 'ટેબલ 13.5 રેમ્પ: 3.5 / 4.5 / 5.5 / બે 6.0 મી. (>3,000 ચો.મી.).' },
      { en: 'Dedicated EV charging bays & electrical load conduits recommended/mandated in new schemes.', gu: 'નવી સ્કીમમાં EV ચાર્જિંગ પોઇન્ટ અને કેબલ કન્ડ્યુઇટની જોગવાઈ.' },
    ],
    status: 'in_force',
    alwaysApplicable: true,
    tags: ['part 3', 'parking', 'basement', 'ramp', 'table 13.5', 'ev', 'charging', 'clear height'],
  },
  {
    id: 'p3-reg-24',
    part: 'III',
    regNumber: 'Reg. 24 / 15.9.6 / 19.1',
    chapter: { en: 'Part III • Performance', gu: 'ભાગ 3 • કાર્યક્ષમતા' },
    title: { en: 'Fire Prevention, Staircases, Dual Egress & Refuge Areas', gu: 'ફાયર સેફ્ટી, સીડીની પહોળાઈ, બે સીડી અને રેફ્યુજ એરિયા' },
    summary: {
      en: 'Comprehensive fire-safety chapter covering Fire Safety Professionals, travel distance (25 m / 30 m), dual staircases (>25 m or >3,000 sq m floor area), internal staircase widths (Reg. 15.9.6), service ducts/shafts, and Refuge Areas (>25 m). Cross-referenced with Gujarat Fire Amendment 2026 (Oct 23, 2026).',
      gu: 'ફાયર પ્રોફેશનલ, ટ્રાવેલ ડિસ્ટન્સ (25/30 મી.), બે સીડી (>25 મી. કે >3,000 ચો.મી.), સીડીની પહોળાઈ (15.9.6), સર્વિસ શાફ્ટ અને રેફ્યુજ એરિયા (>25 મી.). ઓક્ટોબર 2026 ફાયર સુધારા સાથે સુસંગત.',
    },
    keyPoints: [
      { en: 'DEC 2026 UPDATE: Proposed mandatory 2.0 m staircase for all commercial buildings was WITHDRAWN; existing Reg. 15.9.6 applies.', gu: 'ડિસે. 2026 અપડેટ: તમામ વાણિજ્યિક ઇમારતો માટે 2.0 મી. સીડીનો પ્રસ્તાવ પાછો ખેંચાયો; નિયમ 15.9.6 ચાલુ રહેશે.' },
      { en: 'Fire NOC & periodic renewal managed via GujFireSafetyCoP portal.', gu: 'ફાયર NOC અને રિન્યુઅલ GujFireSafetyCoP પોર્ટલ દ્વારા.' },
    ],
    status: 'in_force',
    updatedDate: 'Dec 2026',
    alwaysApplicable: true,
    tags: ['part 3', 'fire', 'noc', 'staircase', 'egress', 'refuge area', '15.9.6', 'gujfiresafetycop', 'oct 2026'],
  },
  {
    id: 'p3-reg-25',
    part: 'III',
    regNumber: 'Reg. 25',
    chapter: { en: 'Part III • Performance', gu: 'ભાગ 3 • કાર્યક્ષમતા' },
    title: { en: 'Special Buildings Performance (Visibility, Acoustics, Exits)', gu: 'સ્પેશિયલ બિલ્ડિંગ કાર્યક્ષમતા (દૃશ્યતા, અવાજ, નિકાસ)' },
    summary: {
      en: 'Additional performance rules for theatres, auditoriums, malls, hospitals, and schools covering clear sightlines, aisle widths, exit signage, backup power, and crowd evacuation safety.',
      gu: 'થિયેટર, ઓડિટોરિયમ, મોલ, હોસ્પિટલ અને શાળા માટે સ્પષ્ટ દૃશ્યતા, પેસેજ પહોળાઈ, એક્ઝિટ સાઇન અને ઇમરજન્સી પાવર બેકઅપ.',
    },
    keyPoints: [
      { en: 'Illuminated emergency exit signage & PA/alarm integration mandatory for assembly use.', gu: 'એસેમ્બલી ઇમારતમાં ઇમરજન્સી એક્ઝિટ સાઇન અને એલાર્મ સિસ્ટમ ફરજિયાત.' },
    ],
    status: 'in_force',
    appliesToTypes: ['hospital', 'institutional', 'commercial', 'mixed'],
    tags: ['part 3', 'special building', 'visibility', 'acoustics', 'evacuation', 'assembly'],
  },
  {
    id: 'p3-reg-26',
    part: 'III',
    regNumber: 'Reg. 26',
    chapter: { en: 'Part III • Performance', gu: 'ભાગ 3 • કાર્યક્ષમતા' },
    title: { en: 'Structural Safety (Seismic IS 1893, Cyclone & Audits)', gu: 'સ્ટ્રક્ચરલ સુરક્ષા (ભૂકંપ IS 1893, વાવાઝોડું અને ઓડિટ)' },
    summary: {
      en: 'Requires earthquake-resistant design per BIS IS 1893 / IS 456, cyclone-resistant guidelines for coastal Gujarat, GSDMA guidelines (Kachchh), geotechnical soil testing, and structural certification before additions or change of use.',
      gu: 'BIS IS 1893 / IS 456 મુજબ ભૂકંપ-પ્રતિરોધક ડિઝાઇન, દરિયાકાંઠા માટે વાવાઝોડા માર્ગદર્શિકા, માટી પરીક્ષણ અને વધારા-ઘટાડા માટે સ્ટ્રક્ચરલ સર્ટિફિકેટ.',
    },
    keyPoints: [
      { en: 'Form 11 (Structural Safety Certificate) & Form 15 (Inspection Report) signed by SEOR.', gu: 'SEOR દ્વારા સહી કરેલ ફોર્મ 11 અને ફોર્મ 15 જરૂરી.' },
    ],
    status: 'in_force',
    alwaysApplicable: true,
    tags: ['part 3', 'structural safety', 'seismic', 'earthquake', 'is 1893', 'is 456', 'cyclone', 'gsdma', 'soil'],
  },
  {
    id: 'p3-reg-27',
    part: 'III',
    regNumber: 'Reg. 27',
    chapter: { en: 'Part III • Performance', gu: 'ભાગ 3 • કાર્યક્ષમતા' },
    title: { en: 'Environmental Management (Rainwater Harvesting, Solar, Trees)', gu: 'પર્યાવરણ વ્યવસ્થાપન (વરસાદી પાણી સંગ્રહ, સોલાર, વૃક્ષારોપણ)' },
    summary: {
      en: 'Mandates rainwater harvesting / percolation pits, permeable margin paving, rooftop solar water-heating / PV provisions on eligible buildings, and tree plantation ratios per plot area.',
      gu: 'વરસાદી પાણી સંગ્રહ (પરકોલેશન વેલ), પરમીએબલ પેવિંગ, સોલાર રૂફટોપ અને પ્લોટ વિસ્તાર મુજબ વૃક્ષારોપણ.',
    },
    keyPoints: [
      { en: 'Submit Form 18 self-declaration with BU application confirming RWH & solar compliance.', gu: 'BU અરજી સાથે RWH અને સોલાર પાલનનું ફોર્મ 18 રજૂ કરવું.' },
    ],
    status: 'in_force',
    alwaysApplicable: true,
    tags: ['part 3', 'rainwater harvesting', 'solar', 'trees', 'permeable', 'environment', 'green'],
  },
  {
    id: 'p3-reg-28',
    part: 'III',
    regNumber: 'Reg. 28',
    chapter: { en: 'Part III • Performance', gu: 'ભાગ 3 • કાર્યક્ષમતા' },
    title: { en: 'Pollution Control (GPCB, STP/CETP, Dust & Solid Waste)', gu: 'પ્રદૂષણ નિયંત્રણ (GPCB, STP/CETP, ધૂળ અને કચરો)' },
    summary: {
      en: 'Aligns drains, sewers, wastewater treatment (STP/CETP), solid waste segregation, and construction dust control with Gujarat Pollution Control Board (GPCB) norms.',
      gu: 'ગટર, ડ્રેનેજ, STP/CETP, ઘન કચરા વ્યવસ્થાપન અને બાંધકામ ધૂળ નિયંત્રણ માટે GPCB ના ધોરણોનું પાલન.',
    },
    keyPoints: [
      { en: 'Industrial/hospital projects require GPCB CTE/CCA consent before operation.', gu: 'ઔદ્યોગિક/હોસ્પિટલ માટે GPCB CTE/CCA મંજૂરી ફરજિયાત.' },
    ],
    status: 'in_force',
    appliesToTypes: ['industrial', 'hospital', 'commercial', 'apartment', 'mixed'],
    tags: ['part 3', 'pollution', 'gpcb', 'stp', 'cetp', 'sewage', 'solid waste', 'dust'],
  },
  {
    id: 'p3-reg-29',
    part: 'III',
    regNumber: 'Reg. 29',
    chapter: { en: 'Part III • Performance', gu: 'ભાગ 3 • કાર્યક્ષમતા' },
    title: { en: 'Maintenance & Periodic Upgradation', gu: 'જાળવણી અને સમયાંતરે નવીનીકરણ' },
    summary: {
      en: 'Obligates owners/housing societies to maintain structural stability, lifts, fire-safety equipment, open margins, and sanitation in safe working order throughout building life.',
      gu: 'માલિક/સોસાયટીએ ઇમારતની મજબૂતાઈ, લિફ્ટ, ફાયર સાધનો, ખુલ્લું માર્જિન અને સ્વચ્છતા જાળવવી ફરજિયાત.',
    },
    keyPoints: [
      { en: 'Periodic fire safety certificate renewal by registered Fire Safety Officer (FSO).', gu: 'નોંધાયેલ FSO દ્વારા સમયાંતરે ફાયર સેફ્ટી સર્ટિફિકેટ રિન્યુઅલ.' },
    ],
    status: 'in_force',
    alwaysApplicable: true,
    tags: ['part 3', 'maintenance', 'fso', 'renewal', 'audit', 'society'],
  },
  {
    id: 'p3-reg-30',
    part: 'III',
    regNumber: 'Reg. 30',
    chapter: { en: 'Part III • Performance', gu: 'ભાગ 3 • કાર્યક્ષમતા' },
    title: { en: 'Conformity to Other Acts & Statutory NOCs', gu: 'અન્ય કાયદાઓ અને વૈધાનિક NOC સાથે સુસંગતતા' },
    summary: {
      en: 'Requires parallel compliance with GujRERA (>500 sq m or >8 units), AAI Airport Height NOC, DISH Factories/OSH Rules, CRZ, National Highways, Railways, and Heritage Acts where applicable.',
      gu: 'GujRERA (>500 ચો.મી. કે >8 એકમ), AAI એરપોર્ટ NOC, DISH ફેક્ટરી નિયમો, CRZ, હાઇવે, રેલવે અને હેરિટેજ કાયદાઓનું સમાંતર પાલન.',
    },
    keyPoints: [
      { en: 'CGDCR permission does not override central/state environmental, aviation, or RERA registrations.', gu: 'CGDCR મંજૂરી RERA, એવિએશન કે પર્યાવરણ મંજૂરીનો વિકલ્પ નથી.' },
    ],
    status: 'in_force',
    alwaysApplicable: true,
    tags: ['part 3', 'rera', 'gujrera', 'aai', 'airport', 'dish', 'crz', 'highway', 'noc'],
  },

  // =========================================================================
  // GLOSSARY / KEY DEFINITIONS
  // =========================================================================
  {
    id: 'def-fsi',
    part: 'DEF',
    regNumber: 'Def. FSI',
    title: { en: 'Floor Space Index (FSI / એફ.એસ.આઈ.)', gu: 'ફ્લોર સ્પેસ ઇન્ડેક્સ (FSI)' },
    summary: {
      en: 'Ratio of total permissible covered built-up area on all floors (excluding exempted areas like hollow plinth parking & shafts) divided by net Building-Unit area.',
      gu: 'બિલ્ડિંગ-યુનિટના કુલ વિસ્તારની સામે તમામ માળના માન્ય બિલ્ટ-અપ એરિયાનો ગુણોત્તર (હોલો પ્લિન્થ પાર્કિંગ વગેરે છૂટ સિવાય).',
    },
    keyPoints: [
      { en: 'Max BUA = Plot Area × (Base FSI + Chargeable FSI).', gu: 'મહત્તમ BUA = પ્લોટ વિસ્તાર × (બેઝ FSI + ચાર્જેબલ FSI).' },
    ],
    status: 'in_force',
    tags: ['definition', 'fsi', 'bua', 'far'],
  },
  {
    id: 'def-margin',
    part: 'DEF',
    regNumber: 'Def. Margin / Setback',
    title: { en: 'Margin / Setback (માર્જિન / સેટબેક)', gu: 'માર્જિન / સેટબેક' },
    summary: {
      en: 'Open space required to be left permanently open to sky between the plot boundary (or road line) and the building wall.',
      gu: 'પ્લોટની હદ (કે રોડ લાઇન) અને ઇમારતની દીવાલ વચ્ચે કાયમી ખુલ્લી રાખવાની જગ્યા.',
    },
    keyPoints: [
      { en: 'No permanent structure or material storage allowed in required margins.', gu: 'જરૂરી માર્જિનમાં કાયમી બાંધકામ કે સામાન સંગ્રહ પ્રતિબંધિત.' },
    ],
    status: 'in_force',
    tags: ['definition', 'margin', 'setback', 'open space'],
  },
  {
    id: 'def-common-plot',
    part: 'DEF',
    regNumber: 'Def. Common Plot',
    title: { en: 'Common Plot (કોમન પ્લોટ)', gu: 'કોમન પ્લોટ' },
    summary: {
      en: 'Shared open amenity space reserved within larger building-units (typically 10% for plots ≥ 2,000 sq m) for recreation and ventilation.',
      gu: 'મોટા પ્લોટ (સામાન્ય રીતે ≥ 2,000 ચો.મી.) માં હવા-ઉજાસ અને સહિયારી સુવિધા માટે રાખવામાં આવતી 10% ખુલ્લી જગ્યા.',
    },
    keyPoints: [
      { en: 'Threshold varies slightly by zone/authority (1,500–2,000 sq m).', gu: 'ઝોન/સત્તામંડળ મુજબ મર્યાદા થોડી બદલાઈ શકે.' },
    ],
    status: 'authority_specific',
    tags: ['definition', 'common plot', 'amenity'],
  },
  {
    id: 'def-hollow-plinth',
    part: 'DEF',
    regNumber: 'Def. Hollow Plinth',
    title: { en: 'Hollow Plinth (હોલો પ્લિન્થ)', gu: 'હોલો પ્લિન્થ' },
    summary: {
      en: 'Open stilt floor at ground level reserved exclusively for vehicle parking & circulation, typically exempted from FSI up to prescribed clear height.',
      gu: 'વાહન પાર્કિંગ માટે ખુલ્લો ગ્રાઉન્ડ ફ્લોર (સ્ટિલ્ટ), જે નિર્ધારિત ક્લિયર ઊંચાઈ સુધી FSI માંથી મુક્ત રહે છે.',
    },
    keyPoints: [
      { en: 'Cannot be enclosed or converted to shops/rooms without violation.', gu: 'હોલો પ્લિન્થ બંધ કરી દુકાન કે રૂમ બનાવી શકાય નહીં.' },
    ],
    status: 'in_force',
    tags: ['definition', 'hollow plinth', 'stilt', 'parking'],
  },
  {
    id: 'def-refuge-area',
    part: 'DEF',
    regNumber: 'Def. Refuge Area',
    title: { en: 'Refuge Area (રેફ્યુજ એરિયા)', gu: 'રેફ્યુજ એરિયા' },
    summary: {
      en: 'Designated fire-protected open/ventilated floor space in high-rise buildings (> 25 m height) allowing occupants temporary shelter during evacuation.',
      gu: '25 મી. થી ઊંચી ઇમારતોમાં આગની સ્થિતિમાં કામચલાઉ આશ્રય માટેનો સુરક્ષિત અને હવા-ઉજાસવાળો વિસ્તાર.',
    },
    keyPoints: [
      { en: 'Must remain unlocked and free of obstructions at all times.', gu: 'કાયમ તાળા વગર અને અવરોધમુક્ત રાખવો જરૂરી.' },
    ],
    status: 'in_force',
    tags: ['definition', 'refuge area', 'fire', 'high rise'],
  },
];
