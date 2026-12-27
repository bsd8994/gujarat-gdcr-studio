import type { GdcrFormDefinition } from '../types/gdcr';

/**
 * Standard Gujarat CGDCR 2017 Forms & Schedules (Pre-design fillable reference templates).
 * Always verify authority-specific ODPS electronic format before final submission.
 */
export const GDCR_FORMS: GdcrFormDefinition[] = [
  {
    id: 'form-1',
    formCode: 'Form 1',
    scheduleRef: 'CGDCR Part I • Reg. 4 / Sch. 1',
    category: 'por',
    title: { en: 'Application for Registration as Person on Record (POR)', gu: 'પર્સન ઓન રેકોર્ડ (POR) તરીકે નોંધણીની અરજી' },
    purpose: {
      en: 'Used by Architects, Engineers, Structural Designers & Supervisors to register with the Competent Authority.',
      gu: 'આર્કિટેક્ટ, એન્જિનિયર, સ્ટ્રક્ચરલ ડિઝાઇનર અને સુપરવાઇઝરની સત્તામંડળમાં નોંધણી માટે.',
    },
    filedBy: { en: 'Architect / Engineer / Structural Designer', gu: 'આર્કિટેક્ટ / એન્જિનિયર / સ્ટ્રક્ચરલ ડિઝાઇનર' },
    enclosures: [
      { en: 'Degree certificate / Council of Architecture (COA) registration copy', gu: 'ડિગ્રી પ્રમાણપત્ર / COA રજીસ્ટ્રેશન નકલ' },
      { en: 'Experience proof & identity / address proof', gu: 'અનુભવનું પ્રમાણપત્ર અને ઓળખ/સરનામાનો પુરાવો' },
    ],
    fields: [
      { en: 'Full Name of Professional', gu: 'વ્યાવસાયિકનું પૂરું નામ' },
      { en: 'Category (AoR / EoR / SEoR / CoWoR / FSP)', gu: 'શ્રેણી (AoR / EoR / SEoR / CoWoR / FSP)' },
      { en: 'COA / License Number & Validity', gu: 'COA / લાયસન્સ નંબર અને માન્યતા' },
      { en: 'Office Address, Phone & Email', gu: 'ઓફિસનું સરનામું, ફોન અને ઇમેઇલ' },
    ],
  },
  {
    id: 'form-2',
    formCode: 'Form 2',
    scheduleRef: 'CGDCR Part I • Reg. 4',
    category: 'por',
    title: { en: 'Owner / Developer Undertaking for Appointment of POR', gu: 'POR ની નિમણૂક માટે માલિક / ડેવલપરનું બાંહેધરીપત્ર' },
    purpose: {
      en: 'Confirms formal appointment of Architect, Engineer, Structural Designer, and Supervisor for the project.',
      gu: 'પ્રોજેક્ટ માટે આર્કિટેક્ટ, એન્જિનિયર અને સ્ટ્રક્ચરલ ડિઝાઇનરની નિમણૂકની ખાતરી.',
    },
    filedBy: { en: 'Owner / Developer', gu: 'માલિક / ડેવલપર' },
    enclosures: [
      { en: 'Ownership document copy & Owner ID proof', gu: 'માલિકી દસ્તાવેજ અને ઓળખનો પુરાવો' },
    ],
    fields: [
      { en: 'Owner / Developer Name & Address', gu: 'માલિક / ડેવલપરનું નામ અને સરનામું' },
      { en: 'Site Address, Survey / FP / TP No.', gu: 'સાઇટ સરનામું, સર્વે / FP / TP નં.' },
      { en: 'Appointed POR Names & License Nos.', gu: 'નિયુક્ત POR ના નામ અને લાયસન્સ નં.' },
    ],
  },
  {
    id: 'form-3',
    formCode: 'Form 3',
    scheduleRef: 'CGDCR Part I • Reg. 4.6',
    category: 'por',
    title: { en: 'Notice of Change of Ownership or Change in POR', gu: 'માલિકી અથવા POR માં ફેરફાર અંગેની નોટિસ' },
    purpose: {
      en: 'Intimates the authority when ownership transfers or a new Architect/Engineer takes over during construction.',
      gu: 'બાંધકામ દરમિયાન માલિકી બદલાય અથવા નવા POR નિયુક્ત થાય ત્યારે જાણ કરવા માટે.',
    },
    filedBy: { en: 'Outgoing & Incoming Owner / POR', gu: 'જૂના અને નવા માલિક / POR' },
    enclosures: [
      { en: 'Registered Sale Deed (if ownership changed)', gu: 'રજીસ્ટર્ડ વેચાણ દસ્તાવેજ (માલિકી ફેરફાર માટે)' },
      { en: 'NOC / Release letter from previous POR', gu: 'અગાઉના POR નું NOC / રિલીઝ લેટર' },
    ],
    fields: [
      { en: 'Development Permission No. & Date', gu: 'વિકાસ પરવાનગી નં. અને તારીખ' },
      { en: 'Previous Owner / POR Details', gu: 'અગાઉના માલિક / POR ની વિગતો' },
      { en: 'New Owner / POR Details & Consent', gu: 'નવા માલિક / POR ની વિગતો અને સંમતિ' },
    ],
  },
  {
    id: 'form-4',
    formCode: 'Form 4',
    scheduleRef: 'CGDCR Part I • Reg. 4.3',
    category: 'por',
    title: { en: 'Consent & Undertaking of Person on Record (POR)', gu: 'પર્સન ઓન રેકોર્ડ (POR) ની સંમતિ અને બાંહેધરી' },
    purpose: {
      en: 'Formal declaration by each appointed POR accepting responsibility for design/supervision per CGDCR.',
      gu: 'CGDCR મુજબ ડિઝાઇન અને સુપરવિઝનની જવાબદારી સ્વીકારતું POR નું બાંહેધરીપત્ર.',
    },
    filedBy: { en: 'AoR / EoR / SEoR / Supervisor', gu: 'AoR / EoR / SEoR / સુપરવાઇઝર' },
    enclosures: [
      { en: 'Valid POR Registration Card copy', gu: 'માન્ય POR રજીસ્ટ્રેશન કાર્ડની નકલ' },
    ],
    fields: [
      { en: 'POR Name, Role & Registration No.', gu: 'POR નામ, ભૂમિકા અને નોંધણી નં.' },
      { en: 'Project Site & Plot Area', gu: 'પ્રોજેક્ટ સાઇટ અને પ્લોટ વિસ્તાર' },
      { en: 'Declaration of CGDCR Compliance', gu: 'CGDCR પાલનની ઘોષણા' },
    ],
  },
  {
    id: 'form-5',
    formCode: 'Form 5',
    scheduleRef: 'CGDCR Part I • Reg. 5',
    category: 'permission',
    title: { en: 'Application for Sub-Division / Amalgamation / Layout', gu: 'પ્લોટ વિભાજન / એકત્રીકરણ / લેઆઉટ મંજૂરી અરજી' },
    purpose: {
      en: 'For dividing land into plots, merging adjoining plots, or seeking layout approval before building plans.',
      gu: 'જમીનના પ્લોટ પાડવા, પ્લોટ એક કરવા અથવા લેઆઉટ મંજૂરી માટે.',
    },
    filedBy: { en: 'Owner + Architect / Town Planner', gu: 'માલિક + આર્કિટેક્ટ / ટાઉન પ્લાનર' },
    enclosures: [
      { en: '7/12, 8A, Form F & Part Plan', gu: '7/12, 8A, F-ફોર્મ અને પાર્ટ પ્લાન' },
      { en: 'Proposed sub-division / amalgamation layout drawing', gu: 'સૂચિત વિભાજન / એકત્રીકરણ લેઆઉટ નકશો' },
    ],
    fields: [
      { en: 'Existing Survey / FP Numbers & Areas', gu: 'હાલના સર્વે / FP નંબર અને વિસ્તાર' },
      { en: 'Proposed Plot Sizes & Internal Road Widths', gu: 'સૂચિત પ્લોટ માપ અને આંતરિક રોડ પહોળાઈ' },
      { en: 'Common Plot Area Reservation', gu: 'કોમન પ્લોટ વિસ્તાર અનામત' },
    ],
  },
  {
    id: 'form-6',
    formCode: 'Form 6',
    scheduleRef: 'CGDCR Part I • Reg. 5 / Sch. 2A',
    category: 'permission',
    title: { en: 'Application for Development Permission for Building (Raja Chitthi)', gu: 'બાંધકામ માટે વિકાસ પરવાનગી (રજા ચિઠ્ઠી) અરજી' },
    purpose: {
      en: 'Primary application form to obtain Development Permission for new residential, commercial, institutional, or industrial buildings.',
      gu: 'નવા રહેણાંક, વાણિજ્યિક, સંસ્થાકીય કે ઔદ્યોગિક બાંધકામ માટેની મુખ્ય રજા ચિઠ્ઠી અરજી.',
    },
    filedBy: { en: 'Owner + Architect / Engineer (POR)', gu: 'માલિક + આર્કિટેક્ટ / એન્જિનિયર (POR)' },
    enclosures: [
      { en: '7/12, 8A, Sale Deed / Property Card & Zone Certificate', gu: '7/12, 8A, દસ્તાવેજ / પ્રોપર્ટી કાર્ડ અને ઝોન સર્ટિફિકેટ' },
      { en: 'TP F-Form / Part Plan or Collector Sec. 65 NA Order', gu: 'TP F-ફોર્મ / પાર્ટ પ્લાન અથવા કલેક્ટર NA ઓર્ડર' },
      { en: 'Architectural Plans, Area Statement, Structural Form 11 & Scrutiny Fee Receipt', gu: 'આર્કિટેક્ચરલ પ્લાન, એરિયા સ્ટેટમેન્ટ, ફોર્મ 11 અને સ્ક્રૂટિની ફી રસીદ' },
    ],
    fields: [
      { en: 'Zone, Authority & Building Type', gu: 'ઝોન, સત્તામંડળ અને બાંધકામનો પ્રકાર' },
      { en: 'Plot Area, Road Width, Base/Chargeable FSI & Height', gu: 'પ્લોટ વિસ્તાર, રોડ, બેઝ/ચાર્જેબલ FSI અને ઊંચાઈ' },
      { en: 'Front / Side / Rear Margins & Parking Provided', gu: 'આગળ / બાજુ / પાછળ માર્જિન અને પાર્કિંગ' },
    ],
    timelineNote: { en: 'Standard authority scrutiny timeline: up to 90 days (faster via ODPS).', gu: 'સામાન્ય સ્ક્રૂટિની સમય: 90 દિવસ સુધી (ODPS પર વધુ ઝડપી).' },
  },
  {
    id: 'form-7',
    formCode: 'Form 7',
    scheduleRef: 'CGDCR Part I • Fast-Track / Self-Cert',
    category: 'permission',
    title: { en: 'Self-Certification Declaration (Low-Rise Residential)', gu: 'સ્વ-પ્રમાણપત્ર ઘોષણાપત્ર (લો-રાઇઝ રહેણાંક)' },
    purpose: {
      en: 'Streamlined declaration template for eligible small low-rise residential plots filed through licensed POR.',
      gu: 'પાત્ર નાના લો-રાઇઝ રહેણાંક પ્લોટ માટે POR દ્વારા ઝડપી સ્વ-પ્રમાણપત્ર ફોર્મ.',
    },
    filedBy: { en: 'Owner + AoR / EoR', gu: 'માલિક + AoR / EoR' },
    enclosures: [
      { en: 'Sanctioned plot layout proof & compliant drawings', gu: 'મંજૂર લેઆઉટ પુરાવો અને નિયમ મુજબના પ્લાન' },
    ],
    fields: [
      { en: 'Plot Size & Road Width Eligibility', gu: 'પ્લોટ માપ અને રોડ પહોળાઈ પાત્રતા' },
      { en: 'Max Height (≤ 12 m / Low-Rise) & FSI Declaration', gu: 'મહત્તમ ઊંચાઈ અને FSI ઘોષણા' },
    ],
  },
  {
    id: 'form-8',
    formCode: 'Form 8',
    scheduleRef: 'CGDCR Part I • Reg. 5',
    category: 'permission',
    title: { en: 'Application for Revised Development Permission / Addition / Alteration', gu: 'સુધારેલી વિકાસ પરવાનગી / વધારા-ઘટાડા માટેની અરજી' },
    purpose: {
      en: 'Required before making structural, FSI, floor, margin, or layout modifications during or after construction.',
      gu: 'બાંધકામ દરમિયાન કે પછી FSI, માળ, માર્જિન કે લેઆઉટમાં ફેરફાર કરવા માટે.',
    },
    filedBy: { en: 'Owner + POR', gu: 'માલિક + POR' },
    enclosures: [
      { en: 'Copy of earlier sanctioned Development Permission & plans', gu: 'અગાઉની મંજૂર પરવાનગી અને પ્લાનની નકલ' },
      { en: 'Revised drawings showing proposed changes clearly', gu: 'ફેરફાર દર્શાવતા સુધારેલા નકશા' },
    ],
    fields: [
      { en: 'Original Permission No. & Date', gu: 'મૂળ પરવાનગી નં. અને તારીખ' },
      { en: 'Summary of Proposed Revisions', gu: 'સૂચિત ફેરફારોનો સારાંશ' },
    ],
  },
  {
    id: 'form-9',
    formCode: 'Form 9',
    scheduleRef: 'CGDCR Part I • Reg. 5',
    category: 'permission',
    title: { en: 'Application for Revalidation of Development Permission', gu: 'વિકાસ પરવાનગી રીવેલિડેશન (નવીકરણ) માટેની અરજી' },
    purpose: {
      en: 'Extends validity of an existing Raja Chitthi if construction has not finished within the initial validity period.',
      gu: 'નિર્ધારિત સમયમાં બાંધકામ પૂર્ણ ન થયું હોય તો રજા ચિઠ્ઠીની મુદત વધારવા માટે.',
    },
    filedBy: { en: 'Owner + POR', gu: 'માલિક + POR' },
    enclosures: [
      { en: 'Original permission order, stage photos & fee receipt', gu: 'મૂળ પરવાનગી, કામની સ્થિતિના ફોટા અને ફી રસીદ' },
    ],
    fields: [
      { en: 'Original Permission No. & Expiry Date', gu: 'મૂળ પરવાનગી નં. અને સમાપ્તિ તારીખ' },
      { en: 'Current Construction Progress (%)', gu: 'હાલની બાંધકામ પ્રગતિ (%)' },
    ],
  },
  {
    id: 'form-10',
    formCode: 'Form 10',
    scheduleRef: 'CGDCR Part I • Reg. 6',
    category: 'construction',
    title: { en: 'Notice of Commencement & Plinth-Level Inspection', gu: 'કામ શરૂ કરવાની અને પ્લિન્થ-લેવલ તપાસ નોટિસ' },
    purpose: {
      en: 'Informs the authority when excavation starts and requests plinth-level margin verification before rising superstructure.',
      gu: 'ખોદકામ શરૂ કરવાની જાણ અને સુપરસ્ટ્રક્ચર પહેલાં પ્લિન્થ-લેવલ માર્જિન ચકાસણી માટે.',
    },
    filedBy: { en: 'Owner + AoR / CoWoR', gu: 'માલિક + AoR / CoWoR' },
    enclosures: [
      { en: 'Site photos showing plinth markings & setback distances', gu: 'પ્લિન્થ માર્કિંગ અને માર્જિન દર્શાવતા સાઇટ ફોટા' },
    ],
    fields: [
      { en: 'Permission No. & Commencement Date', gu: 'પરવાનગી નં. અને શરૂઆતની તારીખ' },
      { en: 'Verified Front / Side / Rear Setbacks at Plinth', gu: 'પ્લિન્થ પર ચકાસેલા માર્જિન માપ' },
    ],
  },
  {
    id: 'form-11',
    formCode: 'Form 11',
    scheduleRef: 'CGDCR Part III • Reg. 26',
    category: 'construction',
    title: { en: 'Certificate of Structural Safety & Seismic Design', gu: 'સ્ટ્રક્ચરલ સુરક્ષા અને ભૂકંપ-પ્રતિરોધક ડિઝાઇન પ્રમાણપત્ર' },
    purpose: {
      en: 'Certifies compliance with IS 456, IS 1893 (earthquake), wind/cyclone norms, and soil bearing capacity.',
      gu: 'IS 456, IS 1893 (ભૂકંપ), વાવાઝોડા અને માટી પરીક્ષણના ધોરણોના પાલનનું પ્રમાણપત્ર.',
    },
    filedBy: { en: 'Structural Engineer on Record (SEoR)', gu: 'સ્ટ્રક્ચરલ એન્જિનિયર ઓન રેકોર્ડ (SEoR)' },
    enclosures: [
      { en: 'Soil investigation report & structural design basis note', gu: 'માટી પરીક્ષણ રિપોર્ટ અને સ્ટ્રક્ચરલ ડિઝાઇન નોંધ' },
    ],
    fields: [
      { en: 'Seismic Zone (III / IV / V) & Design Code', gu: 'ભૂકંપ ઝોન (III / IV / V) અને ડિઝાઇન કોડ' },
      { en: 'Foundation Type & Storey Load Basis', gu: 'પાયાનો પ્રકાર અને માળની ગણતરી' },
    ],
  },
  {
    id: 'form-12',
    formCode: 'Form 12',
    scheduleRef: 'CGDCR Part I • Reg. 3.9.1 / Sch. 5',
    category: 'completion',
    title: { en: 'Notice of Completion & Compliance Certification', gu: 'બાંધકામ પૂર્ણતા નોટિસ અને પાલન પ્રમાણપત્ર' },
    purpose: {
      en: 'Mandatory filing upon finishing construction, certifying that actual work matches sanctioned plans.',
      gu: 'બાંધકામ પૂર્ણ થયે મંજૂર પ્લાન મુજબ કામ થયું છે તેની ખાતરી આપતી ફરજિયાત નોટિસ.',
    },
    filedBy: { en: 'Owner + AoR / EoR / CoWoR', gu: 'માલિક + AoR / EoR / CoWoR' },
    enclosures: [
      { en: 'As-built completion drawings & dated photographs (all sides)', gu: 'એઝ-બિલ્ટ પૂર્ણતા નકશા અને ચારે બાજુના તારીખવાળા ફોટા' },
      { en: 'Form 15 Structural Report & Fire Safety Certificate (if applicable)', gu: 'ફોર્મ 15 સ્ટ્રક્ચરલ રિપોર્ટ અને ફાયર NOC (લાગુ પડ્યે)' },
    ],
    fields: [
      { en: 'Completion Date & Permission Reference', gu: 'પૂર્ણતા તારીખ અને પરવાનગી સંદર્ભ' },
      { en: 'Actual Built-Up Area, Height & Parking Verified', gu: 'વાસ્તવિક BUA, ઊંચાઈ અને પાર્કિંગ ચકાસણી' },
    ],
  },
  {
    id: 'form-13',
    formCode: 'Form 13',
    scheduleRef: 'CGDCR Part I • Reg. 3.9.1 & 3.9.4 / Sch. 2C',
    category: 'completion',
    title: { en: 'Application for Building Use (BU) Permission / Change of Use', gu: 'બિલ્ડિંગ યુઝ (BU) પરવાનગી / ઉપયોગ ફેરફાર અરજી' },
    purpose: {
      en: 'Official application to obtain occupancy approval (BU) before occupying a building, or to change approved use.',
      gu: 'મકાનનો વપરાશ શરૂ કરવા BU પરવાનગી મેળવવા અથવા માન્ય ઉપયોગ બદલવા માટે.',
    },
    filedBy: { en: 'Owner + AoR / EoR', gu: 'માલિક + AoR / EoR' },
    enclosures: [
      { en: 'Form 12 Completion Notice, BU Fee Receipt & Lift Licence (>15 m)', gu: 'ફોર્મ 12, BU ફી રસીદ અને લિફ્ટ લાયસન્સ (>15 મી.)' },
      { en: 'Fire NOC, RWH/Solar Form 18 & Water/Drainage compliance', gu: 'ફાયર NOC, RWH/સોલાર ફોર્મ 18 અને પાણી/ડ્રેનેજ પુરાવા' },
    ],
    fields: [
      { en: 'Floor-wise Intended Occupancy / Use', gu: 'માળ-મુજબનો સૂચિત ઉપયોગ' },
      { en: 'Sanctioned vs As-Built Area Statement', gu: 'મંજૂર સામે વાસ્તવિક બાંધકામ વિસ્તાર' },
    ],
    timelineNote: { en: 'Authority must inspect & decide within 21 days of complete completion notice.', gu: 'પૂર્ણતા નોટિસ બાદ 21 દિવસમાં તપાસ અને નિર્ણય.' },
  },
  {
    id: 'form-14',
    formCode: 'Form 14',
    scheduleRef: 'CGDCR Part I • Reg. 3.9.1',
    category: 'completion',
    title: { en: 'Building Use (BU) Permission Grant / Refusal Format (Ref.)', gu: 'BU પરવાનગી મંજૂરી / નામંજૂરી નમૂનો (સંદર્ભ)' },
    purpose: {
      en: 'Official format issued by the Competent Authority granting or communicating reasons for refusal of BU.',
      gu: 'સક્ષમ સત્તામંડળ દ્વારા BU પરવાનગી આપવા કે કારણો સાથે નામંજૂર કરવાનો સત્તાવાર નમૂનો.',
    },
    filedBy: { en: 'Issued by Competent Authority (Reference Only)', gu: 'સક્ષમ સત્તામંડળ દ્વારા (માત્ર સંદર્ભ માટે)' },
    enclosures: [],
    fields: [
      { en: 'BU Certificate No., Date & Permitted Use', gu: 'BU પ્રમાણપત્ર નં., તારીખ અને માન્ય ઉપયોગ' },
      { en: 'Conditions / Reasons (if refused)', gu: 'શરતો / કારણો (નામંજૂર હોય તો)' },
    ],
  },
  {
    id: 'form-15',
    formCode: 'Form 15',
    scheduleRef: 'CGDCR Part I & III • Reg. 3.9 / 26',
    category: 'completion',
    title: { en: 'Structural Inspection Report (Completion / Audit)', gu: 'સ્ટ્રક્ચરલ તપાસ રિપોર્ટ (પૂર્ણતા / ઓડિટ)' },
    purpose: {
      en: 'Mandatory structural engineer verification attached to BU application and periodic safety audits.',
      gu: 'BU અરજી અને સમયાંતરે સુરક્ષા ઓડિટ સાથે જોડવાનો સ્ટ્રક્ચરલ એન્જિનિયરનો રિપોર્ટ.',
    },
    filedBy: { en: 'Structural Engineer on Record (SEoR)', gu: 'સ્ટ્રક્ચરલ એન્જિનિયર ઓન રેકોર્ડ (SEoR)' },
    enclosures: [
      { en: 'Cube test / concrete strength logs (where applicable)', gu: 'ક્યુબ ટેસ્ટ / કોંક્રિટ સ્ટ્રેન્થ રિપોર્ટ' },
    ],
    fields: [
      { en: 'Structural System & Visual Condition Summary', gu: 'સ્ટ્રક્ચરલ સિસ્ટમ અને સ્થિતિનો સારાંશ' },
      { en: 'Defects / Retrofitting Recommendations (if any)', gu: 'ખામીઓ / સમારકામ ભલામણ (જો હોય તો)' },
    ],
  },
  {
    id: 'form-16',
    formCode: 'Form 16',
    scheduleRef: 'CGDCR Part I • Reg. 3',
    category: 'special',
    title: { en: 'Application for Demolition Permission', gu: 'ડિમોલિશન (તોડી પાડવા) પરવાનગી માટેની અરજી' },
    purpose: {
      en: 'Permission and safety undertaking before demolishing an existing building or structure.',
      gu: 'હાલની ઇમારત કે બાંધકામ તોડી પાડતા પહેલાંની પરવાનગી અને સુરક્ષા બાંહેધરી.',
    },
    filedBy: { en: 'Owner + Structural Engineer / Supervisor', gu: 'માલિક + સ્ટ્રક્ચરલ એન્જિનિયર / સુપરવાઇઝર' },
    enclosures: [
      { en: 'Ownership proof, utility disconnection & dust/debris plan', gu: 'માલિકી પુરાવો, વીજ/પાણી ડિસ્કનેક્શન અને કાટમાળ પ્લાન' },
    ],
    fields: [
      { en: 'Building Age, Height & Neighbouring Structure Distance', gu: 'ઇમારતની ઉંમર, ઊંચાઈ અને પાડોશી અંતર' },
      { en: 'Proposed Debris Disposal & Barricading Method', gu: 'કાટમાળ નિકાલ અને બેરિકેડિંગ પદ્ધતિ' },
    ],
  },
  {
    id: 'form-17',
    formCode: 'Form 17 (NOC)',
    scheduleRef: 'Fire Amendment Regs. Oct 2026 / Sch. 11',
    category: 'noc',
    title: { en: 'Fire Safety Compliance & GujFireSafetyCoP Checklist', gu: 'ફાયર સેફ્ટી પાલન અને GujFireSafetyCoP ચેકલિસ્ટ' },
    purpose: {
      en: 'Pre-submission checklist for heights >15 m, commercial, hospitals, schools, hotels & special buildings.',
      gu: '15 મી.+ ઊંચાઈ, વાણિજ્યિક, હોસ્પિટલ, શાળા, હોટેલ અને સ્પેશિયલ બિલ્ડિંગ માટે ફાયર ચેકલિસ્ટ.',
    },
    filedBy: { en: 'Owner + Fire Safety Professional / FSO', gu: 'માલિક + ફાયર સેફ્ટી પ્રોફેશનલ / FSO' },
    enclosures: [
      { en: 'Firefighting layout plan, hydrant/sprinkler specs & underground tank capacity', gu: 'ફાયર પ્લાન, હાઇડ્રન્ટ/સ્પ્રિંકલર અને અંડરગ્રાઉન્ડ ટાંકી ક્ષમતા' },
    ],
    fields: [
      { en: 'Staircase Width (Reg. 15.9.6) & Travel Distance', gu: 'સીડીની પહોળાઈ (15.9.6) અને ટ્રાવેલ ડિસ્ટન્સ' },
      { en: 'Refuge Area (>25 m) & Fire Tender Access Lane', gu: 'રેફ્યુજ એરિયા (>25 મી.) અને ફાયર ટેન્ડર માર્ગ' },
    ],
  },
  {
    id: 'form-18',
    formCode: 'Form 18 (Env)',
    scheduleRef: 'CGDCR Part III • Regs. 27–28',
    category: 'noc',
    title: { en: 'Rainwater Harvesting, Solar & EV-Ready Self-Declaration', gu: 'વરસાદી પાણી સંગ્રહ, સોલાર અને EV-રેડી ઘોષણાપત્ર' },
    purpose: {
      en: 'Confirms environmental & green-building compliance prior to BU permission.',
      gu: 'BU પરવાનગી પહેલાં પર્યાવરણ અને ગ્રીન-બિલ્ડિંગ નિયમ પાલનની ઘોષણા.',
    },
    filedBy: { en: 'Owner + AoR / EoR', gu: 'માલિક + AoR / EoR' },
    enclosures: [
      { en: 'Percolation pit drawing & solar/EV point layout', gu: 'પરકોલેશન વેલ નકશો અને સોલાર/EV પોઇન્ટ પ્લાન' },
    ],
    fields: [
      { en: 'No. of Percolation Wells & Recharge Capacity', gu: 'પરકોલેશન વેલની સંખ્યા અને ક્ષમતા' },
      { en: 'Solar Capacity (kW) & EV Charging Bays Count', gu: 'સોલાર ક્ષમતા (kW) અને EV ચાર્જિંગ સ્પેસ' },
    ],
  },
];
