import type { RegulationSection } from '../types/gdcr';

export const REGULATION_SECTIONS: RegulationSection[] = [
  // PART I — PROCEDURE REGULATIONS
  {
    id: 'reg-1',
    part: 'I',
    regNumber: 'Reg. 1',
    title: { en: 'Short Title, Applicability & Commencement', gu: 'ટૂંકું નામ, લાગુપાત્રતા અને અમલ' },
    summary: {
      en: 'Applies across Gujarat urban development areas, municipal corporations (D1–D2), nagarpalikas (D3–D8), and notified areas under the Gujarat Town Planning & Urban Development Act, 1976.',
      gu: 'ગુજરાત ટાઉન પ્લાનિંગ એન્ડ અર્બન ડેવલપમેન્ટ એક્ટ, 1976 હેઠળના તમામ શહેરી વિકાસ સત્તામંડળો, મહાનગરપાલિકાઓ (D1–D2) અને નગરપાલિકાઓ (D3–D8) માં લાગુ.',
    },
    keyPoints: [
      { en: 'Unified framework replacing legacy city-specific GDCRs (with specific local savings clauses).', gu: 'અગાઉના શહેર-મુજબના GDCR ના સ્થાને એકસમાન નિયમો (ચોક્કસ સ્થાનિક અપવાદો સહિત).' },
      { en: 'Original Notification: GH/V/269 of 2017 dt. 12.10.2017.', gu: 'મૂળ જાહેરનામું: GH/V/269 of 2017 તા. 12.10.2017.' },
    ],
    status: 'in_force',
    tags: ['applicability', 'gtpuda', 'categories'],
  },
  {
    id: 'reg-2',
    part: 'I',
    regNumber: 'Reg. 2',
    title: { en: 'Development Permission & BU Permission', gu: 'વિકાસ પરવાનગી અને વપરાશ પરવાનગી (BU)' },
    summary: {
      en: 'No land development, construction, or change of use may begin without a valid Development Permission (Raja Chitthi). Occupation requires a Building Use (BU) Permission.',
      gu: 'માન્ય વિકાસ પરવાનગી (રજા ચિઠ્ઠી) વગર કોઈ પણ બાંધકામ કે ઉપયોગ ફેરફાર થઈ શકતો નથી. વપરાશ માટે BU પરવાનગી અનિવાર્ય છે.',
    },
    keyPoints: [
      { en: 'Water supply & drainage connections require valid BU Permission.', gu: 'પાણી અને ડ્રેનેજ કનેક્શન માટે BU પરવાનગી જરૂરી છે.' },
      { en: 'Unauthorized deviations must be modified or demolished after authority notice.', gu: 'અનધિકૃત ફેરફાર બદલ નોટિસ બાદ સુધારો કે ડિમોલિશન થઈ શકે.' },
    ],
    status: 'in_force',
    tags: ['permission', 'bu', 'raja chitthi'],
  },
  {
    id: 'reg-3',
    part: 'I',
    regNumber: 'Reg. 3',
    title: { en: 'Responsibilities of Owner & Persons on Record (POR)', gu: 'માલિક અને પર્સન ઓન રેકોર્ડ (POR) ની જવાબદારીઓ' },
    summary: {
      en: 'Defines registration and duties of Architects, Engineers, Structural Designers, and Clerks of Works / Supervisors on record from filing to BU completion.',
      gu: 'આર્કિટેક્ટ, એન્જિનિયર, સ્ટ્રક્ચરલ ડિઝાઇનર અને સુપરવાઇઝર (POR) ની નોંધણી અને BU સુધીની જવાબદારીઓ.',
    },
    keyPoints: [
      { en: 'Acknowledged plans must remain available at site for inspection.', gu: 'મંજૂર કરેલા પ્લાનની નકલ સ્થળ પર તપાસ માટે રાખવી ફરજિયાત.' },
      { en: 'Change in POR or ownership requires formal intimation and affidavit.', gu: 'POR કે માલિકીમાં ફેરફાર માટે સત્તાવાર જાણ અને એફિડેવિટ જરૂરી.' },
    ],
    status: 'in_force',
    tags: ['por', 'architect', 'structural'],
  },
  {
    id: 'reg-4-6',
    part: 'I',
    regNumber: 'Regs. 4–6',
    title: { en: 'Application, Construction Stages & BU Procedure', gu: 'અરજી, બાંધકામ તબક્કા અને BU પ્રક્રિયા' },
    summary: {
      en: 'Sets out online ODPS filing, scrutiny fees, plinth-level inspection, revised permissions during construction, and completion certificate verification.',
      gu: 'ઓનલાઇન ODPS અરજી, સ્ક્રૂટિની ફી, પ્લિન્થ ચેક, રિવાઇઝ્ડ પરવાનગી અને પૂર્ણતા પ્રમાણપત્રની પ્રક્રિયા.',
    },
    keyPoints: [
      { en: 'Requires 7/12, 8A, TP F-Form / Final Plot record, NA Order (where non-TP), and Fire NOC where triggered.', gu: '7/12, 8A, TP F-ફોર્મ, NA ઓર્ડર (નોન-TP માટે) અને લાગુ પડ્યે ફાયર NOC જરૂરી.' },
      { en: 'Typical residential sequence: Title Check → Sec. 65 NA → Plan Approval → Plinth → Construction → BU.', gu: 'ક્રમ: ટાઇટલ ચકાસણી → કલમ 65 NA → પ્લાન મંજૂરી → પ્લિન્થ → બાંધકામ → BU.' },
    ],
    status: 'in_force',
    tags: ['odps', 'na', 'scrutiny', 'plinth'],
  },

  // PART II — PLANNING REGULATIONS
  {
    id: 'reg-7-8',
    part: 'II',
    regNumber: 'Regs. 7–8',
    title: { en: 'Use Zones, Negative List, FSI, Height & Margins', gu: 'ઝોન, નેગેટિવ લિસ્ટ, FSI, ઊંચાઈ અને માર્જિન' },
    summary: {
      en: 'Core planning chapter governing permissible uses (updated Nov 25, 2026 to a zone-wise negative-list model), base & chargeable FSI (Tables 6.5–6.20), road-width height bands, and front/side/rear margins.',
      gu: '25 નવેમ્બર 2026 ના સુધારા મુજબ ઝોન-વાઇઝ નેગેટિવ લિસ્ટ, બેઝ અને ચાર્જેબલ FSI (ટેબલ 6.5–6.20), રોડની પહોળાઈ મુજબ ઊંચાઈ અને માર્જિનના મુખ્ય નિયમો.',
    },
    keyPoints: [
      { en: 'Chargeable (Premium) FSI priced at 30% of active Jantri rate since 13.04.2023 amendment (earlier 40%).', gu: '13.04.2023 થી ચાર્જેબલ FSI દર જંત્રીના 30% (અગાઉ 40%).' },
      { en: 'Nov 25, 2026 update opens broader commercial/hospitality/institutional uses along ≥18 m and ≥30 m roads.', gu: '25 નવેમ્બર 2026 સુધારાથી ≥18 મી. અને ≥30 મી. રોડ પર વધુ વાણિજ્યિક/હોસ્પિટાલિટી/સંસ્થાકીય ઉપયોગો શક્ય.' },
    ],
    status: 'in_force',
    updatedDate: '25 Nov 2026',
    tags: ['fsi', 'height', 'margins', 'negative list', 'road width'],
  },
  {
    id: 'reg-9-11',
    part: 'II',
    regNumber: 'Regs. 9–11',
    title: { en: 'Core Walled City (CW), Gamtal (GM) & Extension (GME)', gu: 'કોર વોલ્ડ સિટી (CW), ગામતળ (GM) અને ગામતળ વિસ્તાર (GME)' },
    summary: {
      en: 'Special compact urban fabric rules allowing higher coverage with strict heritage controls, street-line setbacks, and Heritage TDR (§7.6) in Core Walled Cities.',
      gu: 'કોર વોલ્ડ સિટી અને ગામતળ માટે હેરિટેજ નિયંત્રણો, શેરી-લાઇન સેટબેક અને TDR (§7.6) સહિતના વિશેષ નિયમો.',
    },
    keyPoints: [
      { en: 'Building height strictly governed by narrow street widths and heritage precincts.', gu: 'સાંકડા રસ્તા અને હેરિટેજ નિયમો મુજબ ઊંચાઈ મર્યાદિત.' },
    ],
    status: 'in_force',
    tags: ['gamtal', 'core walled city', 'heritage', 'tdr'],
  },
  {
    id: 'reg-12-15',
    part: 'II',
    regNumber: 'Regs. 12–15',
    title: { en: 'RAH, TOZ (SPD4) & Central Business District (CBD / C4)', gu: 'RAH, TOZ (SPD4) અને CBD (C4) ઝોન' },
    summary: {
      en: 'High-density overlay incentives: Residential Affordable Housing (RAH §8.2, up to 2.7 FSI), Transit Oriented Zone (TOZ §8.3, up to 4.0 FSI), and CBD (up to 4.0+ FSI).',
      gu: 'વધુ ઘનતા ધરાવતા ઝોન: RAH (§8.2, 2.7 સુધી FSI), TOZ (§8.3, 4.0 સુધી FSI) અને CBD (4.0+ સુધી FSI).',
    },
    keyPoints: [
      { en: 'TOZ replaces base zone FSI cap along notified BRTS / Metro corridors.', gu: 'નોટિફાઇડ BRTS / મેટ્રો કોરિડોરમાં TOZ બેઝ FSI ને બદલે 4.0 સુધી મંજૂરી આપે છે.' },
    ],
    status: 'in_force',
    tags: ['toz', 'cbd', 'rah', 'affordable housing'],
  },
  {
    id: 'reg-tall',
    part: 'II',
    regNumber: 'Ch. 12.4 / Var. 2021',
    title: { en: 'Tall Buildings (> 70 m / > 100 m STC Route)', gu: 'ઊંચી ઇમારતો (> 70 મી. / > 100 મી. STC મંજૂરી)' },
    summary: {
      en: 'Special approval route introduced on 27.05.2021 enabling towers above 70 m / 100 m subject to Special Technical Committee (STC), wind tunnel testing, and disaster management plans.',
      gu: '27.05.2021 થી 70 મી./100 મી. થી ઊંચા ટાવરો માટે STC મંજૂરી, વિન્ડ ટનલ ટેસ્ટ અને ડિઝાસ્ટર મેનેજમેન્ટ પ્લાન ફરજિયાત.',
    },
    keyPoints: [
      { en: 'Min plot area: 2,500 sq m for 100–150 m; 3,500 sq m for above 150 m.', gu: 'ઓછામાં ઓછો પ્લોટ: 100–150 મી. માટે 2,500 ચો.મી.; 150 મી.+ માટે 3,500 ચો.મી.' },
      { en: 'Requires AAI height clearance & specialized fire/structural vetting.', gu: 'AAI ક્લિયરન્સ અને વિશેષ ફાયર/સ્ટ્રક્ચરલ ચકાસણી જરૂરી.' },
    ],
    status: 'in_force',
    updatedDate: '27 May 2021',
    tags: ['tall building', 'stc', 'wind tunnel', 'high rise'],
  },
  {
    id: 'reg-17-18',
    part: 'II',
    regNumber: 'Regs. 17–18',
    title: { en: 'Special Buildings & Fuelling Stations', gu: 'સ્પેશિયલ બિલ્ડિંગ અને પેટ્રોલ/ફ્યુઅલ સ્ટેશન' },
    summary: {
      en: 'Assembly halls, multiplexes, malls, hospitals, hotels, and educational buildings trigger enhanced roadside margins (min 6.0 m), fire access lanes, and wider egress.',
      gu: 'મોલ, મલ્ટિપ્લેક્સ, હોસ્પિટલ, હોટેલ અને શાળા જેવા સ્પેશિયલ બિલ્ડિંગ માટે વધારાનું માર્જિન (ઓછામાં ઓછું 6.0 મી.) અને ફાયર એક્સેસ.',
    },
    keyPoints: [
      { en: 'Mandatory all-around fire tender movement lane & Fire Prevention NOC.', gu: 'ચારે બાજુ ફાયર ટેન્ડર ફરવાનો રસ્તો અને ફાયર NOC ફરજિયાત.' },
    ],
    status: 'in_force',
    tags: ['special building', 'hospital', 'assembly', 'mall'],
  },

  // PART III — PERFORMANCE REGULATIONS
  {
    id: 'reg-13-parking',
    part: 'III',
    regNumber: 'Reg. 13.2 & Table 13.5',
    title: { en: 'Parking, Clear Height, Basement Ramps & EV Readiness', gu: 'પાર્કિંગ, ઊંચાઈ, બેઝમેન્ટ રેમ્પ અને EV ચાર્જિંગ' },
    summary: {
      en: 'Specifies minimum parking percentages of BUA, 2.6 m clear height, Table 13.5 ramp widths/slopes, and EV charging readiness across new developments.',
      gu: 'બિલ્ટ-અપ એરિયાના ટકા મુજબ પાર્કિંગ, 2.6 મી. ક્લિયર ઊંચાઈ, ટેબલ 13.5 રેમ્પ માપ અને નવા બાંધકામમાં EV ચાર્જિંગની જોગવાઈ.',
    },
    keyPoints: [
      { en: 'Min clear height: 2.6 m at all points in parking & access lanes (Reg. 13.2.3).', gu: 'પાર્કિંગ અને લેનમાં દરેક જગ્યાએ ઓછામાં ઓછી 2.6 મી. ઊંચાઈ.' },
      { en: 'Typical ratios: Residential 20%, Commercial 50%, Hospital 40%, Institutional 30%.', gu: 'સૂચક દર: રહેણાંક 20%, વાણિજ્યિક 50%, હોસ્પિટલ 40%, સંસ્થાકીય 30%.' },
    ],
    status: 'in_force',
    tags: ['parking', 'basement', 'ramp', 'ev'],
  },
  {
    id: 'reg-15-staircase',
    part: 'III',
    regNumber: 'Reg. 15.9.6 / 19.1',
    title: { en: 'Staircases, Dual Egress & Fire Safety', gu: 'સીડીની પહોળાઈ, બે સીડી અને ફાયર સેફ્ટી' },
    summary: {
      en: 'Governs internal staircase widths (1.2 m residential ≤ 25 m; 1.5 m low-rise > 6 units/floor; 2.0 m above 25 m) and dual staircase triggers (travel distance / > 3,000 sq m floor area).',
      gu: 'આંતરિક સીડીની પહોળાઈ (રહેણાંક ≤ 25 મી.: 1.2 મી.; > 6 એકમ/માળ: 1.5 મી.; 25 મી.+: 2.0 મી.) અને બે સીડીના નિયમો.',
    },
    keyPoints: [
      { en: 'UPDATE (Dec 2026): Proposed mandatory 2 m commercial staircase for all heights was WITHDRAWN; existing Reg. 15.9.6 continues to apply.', gu: 'અપડેટ (ડિસેમ્બર 2026): તમામ વાણિજ્યિક ઇમારતો માટે 2 મી. સીડીનો સૂચિત નિયમ પાછો ખેંચાયો; જૂનો નિયમ 15.9.6 લાગુ રહેશે.' },
      { en: 'Cross-referenced with Gujarat Fire Prevention & Life Safety Measures (Amendment) Regulations, Oct 2026.', gu: 'ઓક્ટોબર 2026 ના ગુજરાત ફાયર સેફ્ટી સુધારા નિયમો સાથે સુસંગત.' },
    ],
    status: 'in_force',
    updatedDate: 'Dec 2026',
    tags: ['staircase', 'fire', 'egress', 'noc'],
  },
  {
    id: 'reg-env',
    part: 'III',
    regNumber: 'Regs. 27–29',
    title: { en: 'Rainwater Harvesting, Solar & Green Provisions', gu: 'વરસાદી પાણી સંગ્રહ, સોલાર અને પર્યાવરણ' },
    summary: {
      en: 'Requires rainwater harvesting/percolation pits, solar rooftop / hot-water provisions on eligible plots, tree plantation norms, and GPCB drainage compliance.',
      gu: 'વરસાદી પાણી સંગ્રહ (પરકોલેશન વેલ), સોલાર રૂફટોપ, વૃક્ષારોપણ અને GPCB ડ્રેનેજ નિયમોનું પાલન.',
    },
    keyPoints: [
      { en: 'Paving in margins must remain permeable where required for groundwater recharge.', gu: 'ભૂગર્ભજળ રિચાર્જ માટે માર્જિન પેવિંગમાં જરૂરી પરમીએબલ વિસ્તાર રાખવો.' },
    ],
    status: 'in_force',
    tags: ['rainwater', 'solar', 'green', 'gpcb'],
  },

  // KEY DEFINITIONS
  {
    id: 'def-fsi',
    part: 'DEF',
    regNumber: 'Def. FSI',
    title: { en: 'Floor Space Index (FSI / એફ.એસ.આઈ.)', gu: 'ફ્લોર સ્પેસ ઇન્ડેક્સ (FSI)' },
    summary: {
      en: 'Ratio of total permissible covered built-up area on all floors (excluding exempted spaces like hollow plinth parking, stair/lift shafts as specified) divided by the net Building-Unit area.',
      gu: 'બિલ્ડિંગ-યુનિટના કુલ વિસ્તારની સામે તમામ માળના માન્ય બિલ્ટ-અપ એરિયાનો ગુણોત્તર (હોલો પ્લિન્થ પાર્કિંગ વગેરે છૂટ સિવાય).',
    },
    keyPoints: [
      { en: 'Max BUA = Plot Area × (Base FSI + Chargeable FSI).', gu: 'મહત્તમ BUA = પ્લોટ વિસ્તાર × (બેઝ FSI + ચાર્જેબલ FSI).' },
    ],
    status: 'in_force',
    tags: ['fsi', 'bua', 'definition'],
  },
  {
    id: 'def-margin',
    part: 'DEF',
    regNumber: 'Def. Margin / Setback',
    title: { en: 'Margin / Setback (માર્જિન / સેટબેક)', gu: 'માર્જિન / સેટબેક' },
    summary: {
      en: 'Open space required to be left permanently open to sky between the plot boundary (or road line) and the building facade.',
      gu: 'પ્લોટની હદ (કે રોડ લાઇન) અને ઇમારતની દીવાલ વચ્ચે કાયમી ખુલ્લી રાખવાની જગ્યા.',
    },
    keyPoints: [
      { en: 'Must not be obstructed by storage or permanent structures; fire tender access maintained.', gu: 'માર્જિનમાં કાયમી બાંધકામ કે સામાન સંગ્રહ પ્રતિબંધિત; ફાયર એક્સેસ ખુલ્લો રાખવો.' },
    ],
    status: 'in_force',
    tags: ['margin', 'setback', 'definition'],
  },
  {
    id: 'def-common-plot',
    part: 'DEF',
    regNumber: 'Def. Common Plot',
    title: { en: 'Common Plot (કોમન પ્લોટ)', gu: 'કોમન પ્લોટ' },
    summary: {
      en: 'Shared open amenity space reserved within larger residential/commercial building-units (typically 10% for plots ≥ 2,000 sq m) for recreation and light/ventilation.',
      gu: 'મોટા પ્લોટ (સામાન્ય રીતે ≥ 2,000 ચો.મી.) માં હવા-ઉજાસ અને સહિયારી સુવિધા માટે રાખવામાં આવતી 10% ખુલ્લી જગ્યા.',
    },
    keyPoints: [
      { en: 'Verify exact threshold by authority & zone (some schemes trigger at 1,500–2,000 sq m).', gu: 'સત્તામંડળ અને ઝોન મુજબ સચોટ મર્યાદા ચકાસો.' },
    ],
    status: 'authority_specific',
    tags: ['common plot', 'open space', 'definition'],
  },
];
