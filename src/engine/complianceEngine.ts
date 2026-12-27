import { getAuthorityById } from '../data/authorities';
import { ROAD_HEIGHT_BANDS, TALL_BUILDING_THRESHOLDS, ZONE_FSI_TABLE } from '../data/rules/fsiAndHeight';
import {
  lookupBasementRamp,
  lookupFrontMarginM,
  lookupSideRearMarginsM,
  lookupStaircaseSpec,
  PARKING_CLEAR_HEIGHT_M,
  PARKING_PERCENT_BY_TYPE,
  SQM_PER_CAR_EQUIVALENT,
} from '../data/rules/marginsAndParking';
import { ACTIVITIES } from '../data/rules/negativeList';
import { REGULATION_SECTIONS } from '../data/regulations';
import type {
  ActivityEvaluation,
  ComplianceFlag,
  ComplianceResult,
  FormulaRow,
  PlotInput,
  RegulationSection,
  ZoneCode,
} from '../types/gdcr';
import { round2 } from './unitConversions';

export function evaluatePlotCompliance(input: PlotInput): ComplianceResult {
  const authority = getAuthorityById(input.authorityId);
  const zoneProfile = ZONE_FSI_TABLE[input.zone];
  const plotAreaSqm =
    input.plotAreaSqm > 0
      ? round2(input.plotAreaSqm)
      : round2(Math.max(1, input.widthM) * Math.max(1, input.depthM));

  const effectiveRoadWidthM =
    input.cornerPlot && input.secondaryRoadWidthM
      ? Math.max(input.roadWidthM, input.secondaryRoadWidthM)
      : input.roadWidthM;

  // Match road-width height band
  const band =
    ROAD_HEIGHT_BANDS.find(
      (b) =>
        effectiveRoadWidthM >= b.minRoadM &&
        (b.maxRoadM === null || effectiveRoadWidthM < b.maxRoadM)
    ) ?? ROAD_HEIGHT_BANDS[0];

  // Height calculation
  let maxPermissibleHeightM = band.maxHeightM;
  if (input.zone === 'CW' || input.zone === 'GM') {
    maxPermissibleHeightM = Math.min(maxPermissibleHeightM, 16.5);
  }
  const estimatedMaxFloors = Math.max(1, Math.floor(maxPermissibleHeightM / 3.15));

  const effectiveHeightForMargins = Math.min(
    Math.max(3, input.proposedHeightM || Math.min(12, maxPermissibleHeightM)),
    maxPermissibleHeightM
  );

  // FSI Calculation (authority multiplier, zone cap, road-width ceiling)
  const rawBaseFsi = round2(zoneProfile.baseFsi * authority.baseFsiMultiplier);
  const baseFsi = Math.min(rawBaseFsi, authority.maxFsiCap);
  const roadCappedTotal =
    input.zone === 'TOZ' || input.zone === 'C4'
      ? Math.min(zoneProfile.totalCap, authority.maxFsiCap)
      : Math.min(zoneProfile.totalCap, band.maxFsiMultiplier, authority.maxFsiCap);
  const totalMaxFsi = round2(Math.max(baseFsi, roadCappedTotal));
  const chargeableFsi = round2(Math.max(0, totalMaxFsi - baseFsi));

  const baseBuaSqm = round2(plotAreaSqm * baseFsi);
  const chargeableBuaSqm = round2(plotAreaSqm * chargeableFsi);
  const totalMaxBuaSqm = round2(plotAreaSqm * totalMaxFsi);

  // Tall Building & STC flags
  const isTallBuilding =
    input.proposedHeightM > TALL_BUILDING_THRESHOLDS.tallHeightM ||
    maxPermissibleHeightM > TALL_BUILDING_THRESHOLDS.tallHeightM;
  const isVeryTallBuilding = input.proposedHeightM > TALL_BUILDING_THRESHOLDS.stcHeightM;
  const requiresStcApproval = input.proposedHeightM > TALL_BUILDING_THRESHOLDS.tallHeightM;

  // Special building trigger
  const isSpecialBuilding =
    input.buildingType === 'hospital' ||
    input.buildingType === 'institutional' ||
    (input.buildingType === 'commercial' && plotAreaSqm >= 2000);

  // Margins
  const frontM = lookupFrontMarginM(
    input.roadWidthM,
    authority.roadSideMarginTier,
    isSpecialBuilding
  );
  const secondaryFrontM = input.cornerPlot
    ? lookupFrontMarginM(
        input.secondaryRoadWidthM ?? input.roadWidthM,
        authority.roadSideMarginTier,
        isSpecialBuilding
      )
    : 0;

  const sideRear = lookupSideRearMarginsM(
    effectiveHeightForMargins,
    input.buildingType,
    plotAreaSqm
  );

  const side1M = input.cornerPlot ? Math.max(secondaryFrontM, sideRear.side1M) : sideRear.side1M;
  const side2M = sideRear.side2M;
  const rearM = sideRear.rearM;

  const margins = {
    frontM,
    secondaryFrontM,
    side1M,
    side2M,
    rearM,
    citation: `CGDCR Part II Margins (${authority.category})`,
    note: {
      en: input.cornerPlot
        ? 'Corner plot: secondary road-side margin applies along Side 1.'
        : 'All margins must stay permanently open to sky for light, ventilation & fire tender access.',
      gu: input.cornerPlot
        ? 'કોર્નર પ્લોટ: બાજુ 1 પર બીજા રોડ મુજબ રોડ-સાઇડ માર્જિન લાગુ પડે છે.'
        : 'હવા-ઉજાસ અને ફાયર ટેન્ડર અવરજવર માટે તમામ માર્જિન કાયમી ખુલ્લા રાખવા જરૂરી.',
    },
  };

  // Buildable Envelope (rectangular approximation using width/depth)
  const rawW = Math.max(1, input.widthM) - side1M - side2M;
  const rawD = Math.max(1, input.depthM) - frontM - rearM;
  const isNarrowPlotConflict = rawW <= 2.5 || rawD <= 2.5;
  const buildableWidthM = round2(Math.max(0, rawW));
  const buildableDepthM = round2(Math.max(0, rawD));
  const buildableFootprintSqm = round2(buildableWidthM * buildableDepthM);
  const groundCoveragePct = round2(
    Math.min(100, (buildableFootprintSqm / Math.max(1, plotAreaSqm)) * 100)
  );

  // Common Plot (typically 10% for plots >= 2000 sq m outside GM/CW)
  const commonPlotRequired =
    plotAreaSqm >= 2000 && input.zone !== 'GM' && input.zone !== 'CW';
  const commonPlotPct = commonPlotRequired ? 10 : 0;
  const commonPlotSqm = commonPlotRequired ? round2(plotAreaSqm * 0.1) : 0;

  // Parking & Basement Ramp
  const parkingPctRequired = PARKING_PERCENT_BY_TYPE[input.buildingType];
  const parkingAreaSqm = round2((totalMaxBuaSqm * parkingPctRequired) / 100);
  const estimatedCarSpaces = Math.max(1, Math.ceil(parkingAreaSqm / SQM_PER_CAR_EQUIVALENT));
  const basementRampSpec = lookupBasementRamp(parkingAreaSqm);

  // Staircase & Fire Safety
  const stair = lookupStaircaseSpec(
    input.buildingType,
    effectiveHeightForMargins,
    input.unitsPerFloor,
    totalMaxBuaSqm
  );
  const requiresFireNoc =
    effectiveHeightForMargins > 15 ||
    input.buildingType === 'hospital' ||
    input.buildingType === 'institutional' ||
    (input.buildingType === 'commercial' && totalMaxBuaSqm >= 500);
  const refugeAreaRequired = effectiveHeightForMargins > 25;

  // Compliance Flags
  const flags: ComplianceFlag[] = [];

  if (input.proposedHeightM > maxPermissibleHeightM && !isTallBuilding) {
    flags.push({
      severity: 'critical',
      code: 'HEIGHT_EXCEEDED',
      title: {
        en: 'Proposed Height Exceeds Road-Width Limit',
        gu: 'સૂચિત ઊંચાઈ રોડની પહોળાઈની મર્યાદા કરતાં વધુ છે',
      },
      detail: {
        en: `Proposed ${input.proposedHeightM} m exceeds ${maxPermissibleHeightM} m permitted on a ${effectiveRoadWidthM} m road.`,
        gu: `સૂચિત ${input.proposedHeightM} મી. ઊંચાઈ ${effectiveRoadWidthM} મી. રોડ પર માન્ય ${maxPermissibleHeightM} મી. કરતાં વધુ છે.`,
      },
      citation: band.citation,
      status: 'in_force',
    });
  } else {
    flags.push({
      severity: 'pass',
      code: 'HEIGHT_OK',
      title: { en: 'Height Within Standard Band', gu: 'ઊંચાઈ માન્ય મર્યાદામાં છે' },
      detail: {
        en: `Max standard height for ${effectiveRoadWidthM} m road is ${maxPermissibleHeightM} m (~${band.typicalFloors}).`,
        gu: `${effectiveRoadWidthM} મી. રોડ માટે મહત્તમ ઊંચાઈ ${maxPermissibleHeightM} મી. (~${band.typicalFloors}) છે.`,
      },
      citation: band.citation,
      status: 'in_force',
    });
  }

  if (isNarrowPlotConflict) {
    flags.push({
      severity: 'critical',
      code: 'MARGIN_CONFLICT',
      title: { en: 'Narrow Plot / Margin Overlap Warning', gu: 'સાંકડો પ્લોટ / માર્જિન ચેતવણી' },
      detail: {
        en: `Required margins leave ${buildableWidthM} m × ${buildableDepthM} m buildable area. Reduce proposed height or verify compact-plot relaxations.`,
        gu: `જરૂરી માર્જિન બાદ માત્ર ${buildableWidthM} મી. × ${buildableDepthM} મી. બાંધકામ વિસ્તાર બચે છે. ઊંચાઈ ઘટાડો અથવા નાના પ્લોટની છૂટ ચકાસો.`,
      },
      citation: margins.citation,
      status: 'in_force',
    });
  }

  if (input.buildingType === 'bungalow' && input.proposedHeightM > 12) {
    flags.push({
      severity: 'warning',
      code: 'BUNGALOW_12M_CAP',
      title: {
        en: 'Proposed 12 m Bungalow Height Cap Advisory',
        gu: 'બંગલા માટે સૂચિત 12 મી. ઊંચાઈ મર્યાદાની નોંધ',
      },
      detail: {
        en: 'Jul/Aug 2026 CGDCR draft proposes capping bungalows at 12 m (3 storeys); taller homes would follow apartment margins & Fire NOC. Verify final notification.',
        gu: 'જુલાઈ/ઓગસ્ટ 2026 ના ડ્રાફ્ટ મુજબ બંગલાની ઊંચાઈ 12 મી. (3 માળ) સુધી મર્યાદિત કરવાનો પ્રસ્તાવ છે; તેથી ઊંચા મકાનો પર એપાર્ટમેન્ટ નિયમો લાગુ થઈ શકે.',
      },
      citation: 'Draft CGDCR 28.07.2026',
      status: 'proposed',
    });
  }

  if (isVeryTallBuilding || requiresStcApproval) {
    const minReq =
      input.proposedHeightM > 150
        ? TALL_BUILDING_THRESHOLDS.minPlotAbove150Sqm
        : TALL_BUILDING_THRESHOLDS.minPlot100To150Sqm;
    flags.push({
      severity: plotAreaSqm >= minReq ? 'warning' : 'critical',
      code: 'TALL_BUILDING_STC',
      title: {
        en: 'Tall Building STC Approval & Wind Tunnel Required',
        gu: 'ઊંચી ઇમારત માટે STC મંજૂરી અને વિન્ડ ટનલ ટેસ્ટ જરૂરી',
      },
      detail: {
        en: `Heights above 70 m / 100 m require Special Technical Committee approval, disaster plan, wind tunnel test, and min plot ${minReq.toLocaleString('en-IN')} sq m (above 100 m).`,
        gu: `70 મી./100 મી. થી વધુ ઊંચાઈ માટે STC મંજૂરી, ડિઝાસ્ટર પ્લાન, વિન્ડ ટનલ ટેસ્ટ અને લઘુતમ ${minReq.toLocaleString('en-IN')} ચો.મી. પ્લોટ જરૂરી.`,
      },
      citation: TALL_BUILDING_THRESHOLDS.citation,
      status: 'in_force',
    });
  }

  if (input.buildingType === 'commercial' || input.buildingType === 'mixed') {
    flags.push({
      severity: 'info',
      code: 'STAIR_2M_WITHDRAWN',
      title: {
        en: 'Commercial Staircase Update (Dec 2026)',
        gu: 'વાણિજ્યિક સીડી અપડેટ (ડિસેમ્બર 2026)',
      },
      detail: {
        en: `Proposal for mandatory 2 m staircase on all commercial buildings was withdrawn. Reg. 15.9.6 applies (min ${stair.minWidthM} m for this building).`,
        gu: `તમામ વાણિજ્યિક ઇમારતો માટે 2 મી. સીડીનો પ્રસ્તાવ પાછો ખેંચાયો છે. નિયમ 15.9.6 લાગુ (ઓછામાં ઓછી ${stair.minWidthM} મી.).`,
      },
      citation: 'CGDCR Reg. 15.9.6',
      status: 'withdrawn',
    });
  }

  if (requiresFireNoc) {
    flags.push({
      severity: 'warning',
      code: 'FIRE_NOC',
      title: {
        en: 'Fire Prevention NOC Required (GujFireSafetyCoP)',
        gu: 'ફાયર NOC અનિવાર્ય (GujFireSafetyCoP)',
      },
      detail: {
        en: 'Triggered by height > 15 m, special occupancy, or commercial floor area. Comply with Gujarat Fire Safety Amendment (Oct 2026).',
        gu: '15 મી. થી વધુ ઊંચાઈ અથવા સ્પેશિયલ ઉપયોગને કારણે ફાયર NOC જરૂરી (ઓક્ટોબર 2026 સુધારા મુજબ).',
      },
      citation: 'Fire Amendment Regs. Oct 2026',
      status: 'in_force',
    });
  }

  if (!input.isInTpScheme) {
    flags.push({
      severity: 'warning',
      code: 'NA_PERMISSION',
      title: {
        en: 'Verify Section 65 NA Permission (Non-TP Plot)',
        gu: 'કલમ 65 NA પરવાનગી ચકાસો (નોન-TP પ્લોટ)',
      },
      detail: {
        en: 'For plots outside finalized TP schemes, Collector NA Order (7/12 updated) is mandatory prior to building plan approval.',
        gu: 'ફાઇનલ TP સ્કીમ બહારના પ્લોટ માટે પ્લાન મંજૂરી પહેલાં કલેક્ટર NA ઓર્ડર ફરજિયાત છે.',
      },
      citation: 'BLRC Sec. 65 / CGDCR Part I',
      status: 'in_force',
    });
  }

  if (input.geometry?.isIrregular) {
    flags.push({
      severity: 'info',
      code: 'IRREGULAR_PLOT',
      title: {
        en: 'Irregular Plot Geometry Approximation',
        gu: 'અનિયમિત પ્લોટ આકારની નોંધ',
      },
      detail: {
        en: 'Area uses exact shoelace polygon math; rectangular setback envelope is indicative. Verify exact edge offsets in CAD.',
        gu: 'પ્લોટ વિસ્તાર સચોટ પોલિગોન પદ્ધતિથી ગણાયેલ છે; બાંધકામ બોક્સ સૂચક છે. CAD માં ચોક્કસ ઓફસેટ ચકાસો.',
      },
      citation: 'Uploaded Sketch Geometry',
      status: 'authority_specific',
    });
  }

  // Formula Breakdown Table Rows
  const formulaRows: FormulaRow[] = [
    {
      parameter: { en: 'Plot Area (Net)', gu: 'કુલ પ્લોટ વિસ્તાર' },
      value: `${plotAreaSqm.toLocaleString('en-IN')} sq m`,
      formula: input.geometry?.isIrregular
        ? 'Shoelace polygon area'
        : `${input.widthM} m × ${input.depthM} m`,
      citation: 'CGDCR Def. Building-Unit',
      status: 'in_force',
    },
    {
      parameter: { en: 'Base FSI / BUA', gu: 'બેઝ FSI / BUA' },
      value: `${baseFsi} (${baseBuaSqm.toLocaleString('en-IN')} sq m)`,
      formula: `Zone ${input.zone} (${zoneProfile.baseFsi}) × ${authority.category} (${authority.baseFsiMultiplier})`,
      citation: zoneProfile.citation,
      status: 'in_force',
    },
    {
      parameter: { en: 'Chargeable (Premium) FSI', gu: 'ચાર્જેબલ (પ્રીમિયમ) FSI' },
      value: `${chargeableFsi} (${chargeableBuaSqm.toLocaleString('en-IN')} sq m)`,
      formula: `Max ${totalMaxFsi} − Base ${baseFsi} (priced at 30% Jantri)`,
      citation: 'CGDCR Var. 13.04.2023',
      status: 'in_force',
    },
    {
      parameter: { en: 'Total Max Permissible BUA', gu: 'કુલ મહત્તમ બિલ્ટ-અપ એરિયા' },
      value: `${totalMaxBuaSqm.toLocaleString('en-IN')} sq m`,
      formula: `${plotAreaSqm} sq m × ${totalMaxFsi} FSI`,
      citation: zoneProfile.citation,
      status: 'in_force',
    },
    {
      parameter: { en: 'Max Standard Height', gu: 'મહત્તમ સામાન્ય ઊંચાઈ' },
      value: `${maxPermissibleHeightM} m (~${estimatedMaxFloors} floors)`,
      formula: `Road width ${effectiveRoadWidthM} m (${band.label.en})`,
      citation: band.citation,
      status: 'in_force',
    },
    {
      parameter: { en: 'Front / Side / Rear Margins', gu: 'આગળ / બાજુ / પાછળ માર્જિન' },
      value: `${frontM} m / ${side1M}, ${side2M} m / ${rearM} m`,
      formula: `${authority.category} road tier + ${effectiveHeightForMargins} m height`,
      citation: margins.citation,
      status: 'in_force',
    },
    {
      parameter: { en: 'Parking Area Required', gu: 'જરૂરી પાર્કિંગ વિસ્તાર' },
      value: `${parkingAreaSqm.toLocaleString('en-IN')} sq m (~${estimatedCarSpaces} ECS)`,
      formula: `${parkingPctRequired}% of ${totalMaxBuaSqm} sq m BUA`,
      citation: 'CGDCR Reg. 13.2',
      status: 'in_force',
    },
    {
      parameter: { en: 'Staircase & Egress', gu: 'સીડી અને બહાર નીકળવાની વ્યવસ્થા' },
      value: `${stair.minWidthM} m${stair.requiresDualStaircase ? ' (Dual Required)' : ' (Single Min)'}`,
      formula: `${input.buildingType}, height ${effectiveHeightForMargins} m, ${input.unitsPerFloor} units/floor`,
      citation: 'CGDCR Reg. 15.9.6',
      status: 'in_force',
    },
  ];

  // Part I Procedural Checklist
  const applicableChecklist = [
    {
      stage: { en: 'Pre-Filing', gu: 'અરજી પહેલાં' },
      item: { en: 'Title documents: 7/12, 8A extract, Registered Sale Deed & Property Card', gu: 'માલિકી દસ્તાવેજ: 7/12, 8A, દસ્તાવેજ અને પ્રોપર્ટી કાર્ડ' },
      citation: 'CGDCR Part I Reg. 4',
      required: true,
    },
    {
      stage: { en: 'Land Status', gu: 'જમીનનો પ્રકાર' },
      item: { en: input.isInTpScheme ? 'Finalized TP Scheme F-Form & Part Plan verification' : 'Collector Section 65 NA Order (Non-Agricultural conversion)', gu: input.isInTpScheme ? 'ફાઇનલ TP સ્કીમ F-ફોર્મ અને પાર્ટ પ્લાન' : 'કલેક્ટર કલમ 65 NA ઓર્ડર (બિન-ખેતી મંજૂરી)' },
      citation: 'BLRC Sec. 65 / TP Act',
      required: true,
    },
    {
      stage: { en: 'Filing (ODPS)', gu: 'ઓનલાઇન અરજી (ODPS)' },
      item: { en: 'Signed drawings & structural stability form by licensed Architect / POR', gu: 'લાયસન્સ ધરાવતા આર્કિટેક્ટ / POR દ્વારા સહી કરેલ પ્લાન' },
      citation: 'CGDCR Reg. 3',
      required: true,
    },
    {
      stage: { en: 'NOCs', gu: 'NOC મંજૂરીઓ' },
      item: { en: requiresFireNoc ? 'Mandatory Fire Prevention NOC via GujFireSafetyCoP + AAI height check' : 'Airport Authority (AAI) obstacle height check if near airport zone', gu: requiresFireNoc ? 'GujFireSafetyCoP દ્વારા ફરજિયાત ફાયર NOC + AAI ચકાસણી' : 'એરપોર્ટ નજીક હોય તો AAI ઊંચાઈ NOC' },
      citation: requiresFireNoc ? 'Fire Amendment Oct 2026' : 'AAI / Reg. 4',
      required: requiresFireNoc,
    },
    {
      stage: { en: 'Construction', gu: 'બાંધકામ દરમિયાન' },
      item: { en: 'Plinth-level inspection & sanctioned plan copy kept at site', gu: 'પ્લિન્થ-લેવલ તપાસ અને મંજૂર પ્લાન સાઇટ પર રાખવો' },
      citation: 'CGDCR Reg. 5',
      required: true,
    },
    {
      stage: { en: 'Completion', gu: 'પૂર્ણતા અને વપરાશ' },
      item: { en: 'Building Use (BU) Permission prior to occupancy, water & drainage', gu: 'વપરાશ, પાણી અને ડ્રેનેજ પહેલાં BU પરવાનગી' },
      citation: 'CGDCR Reg. 6',
      required: true,
    },
  ];

  const citations = Array.from(
    new Set([
      zoneProfile.citation,
      band.citation,
      margins.citation,
      'CGDCR Reg. 13.2',
      'CGDCR Table 13.5',
      'CGDCR Reg. 15.9.6',
      'CGDCR Var. 13.04.2023',
      'Notif. dt. 25.11.2026',
      ...(requiresFireNoc ? ['Fire Amendment Regs. Oct 2026'] : []),
      ...(requiresStcApproval ? [TALL_BUILDING_THRESHOLDS.citation] : []),
    ])
  );

  return {
    plotAreaSqm,
    effectiveRoadWidthM,
    baseFsi,
    chargeableFsi,
    totalMaxFsi,
    baseBuaSqm,
    chargeableBuaSqm,
    totalMaxBuaSqm,
    maxPermissibleHeightM,
    estimatedMaxFloors,
    isTallBuilding,
    isVeryTallBuilding,
    requiresStcApproval,
    margins,
    buildableWidthM,
    buildableDepthM,
    buildableFootprintSqm,
    groundCoveragePct,
    isNarrowPlotConflict,
    commonPlotRequired,
    commonPlotPct,
    commonPlotSqm,
    parkingPctRequired,
    parkingAreaSqm,
    estimatedCarSpaces,
    parkingClearHeightM: PARKING_CLEAR_HEIGHT_M,
    basementRampSpec,
    staircaseMinWidthM: stair.minWidthM,
    requiresDualStaircase: stair.requiresDualStaircase,
    requiresFireNoc,
    refugeAreaRequired,
    flags,
    formulaRows,
    applicableChecklist,
    citations,
  };
}

export function evaluateNegativeListForPlot(
  zone: ZoneCode,
  roadWidthM: number
): ActivityEvaluation[] {
  return ACTIVITIES.map((activity) => {
    const rule = activity.zoneRules[zone];
    const minReq = rule.conditionalMinRoadWidthM ?? rule.minRoadWidthM;

    if (rule.defaultStatus === 'prohibited') {
      return {
        activity,
        status: 'prohibited',
        reason: rule.conditionNote ?? {
          en: `Listed as prohibited / restricted in ${zone} under the negative-list framework.`,
          gu: `${zone} ઝોનમાં નેગેટિવ-લિસ્ટ હેઠળ પ્રતિબંધિત.`,
        },
        citation: 'CGDCR Notif. 25.11.2026',
      };
    }

    if (minReq && roadWidthM < minReq) {
      return {
        activity,
        status: 'prohibited',
        minRoadWidthRequired: minReq,
        reason: {
          en: `Requires minimum ${minReq} m road width (current plot road: ${roadWidthM} m).`,
          gu: `ઓછામાં ઓછા ${minReq} મી. રોડની જરૂર છે (હાલનો રોડ: ${roadWidthM} મી.).`,
        },
        citation: 'CGDCR Notif. 25.11.2026',
      };
    }

    if (rule.defaultStatus === 'conditional') {
      return {
        activity,
        status: 'conditional',
        minRoadWidthRequired: minReq,
        reason: rule.conditionNote ?? {
          en: `Permissible on ≥ ${minReq ?? 9} m road subject to plot margins, parking & NOC conditions.`,
          gu: `≥ ${minReq ?? 9} મી. રોડ પર માર્જિન, પાર્કિંગ અને NOC શરતોને આધીન માન્ય.`,
        },
        citation: 'CGDCR Notif. 25.11.2026',
      };
    }

    return {
      activity,
      status: 'permissible',
      minRoadWidthRequired: minReq,
      reason: rule.conditionNote ?? {
        en: `Generally permissible in ${zone} subject to standard CGDCR controls.`,
        gu: `${zone} ઝોનમાં સામાન્ય CGDCR નિયમોને આધીન માન્ય.`,
      },
      citation: 'CGDCR Notif. 25.11.2026',
    };
  });
}

/**
 * Returns every CGDCR regulation across Part I, Part II & Part III that applies to the given plot.
 */
export function getApplicableRegulationsForPlot(
  input: PlotInput,
  result: ComplianceResult
): {
  partI: RegulationSection[];
  partII: RegulationSection[];
  partIII: RegulationSection[];
  all: RegulationSection[];
} {
  const isApplicable = (sec: RegulationSection): boolean => {
    if (sec.part === 'DEF') return false;
    if (sec.alwaysApplicable) return true;
    if (sec.requiresTallBuilding && (result.isTallBuilding || result.requiresStcApproval)) {
      return true;
    }
    if (sec.requiresNonTp && !input.isInTpScheme) return true;
    if (sec.requiresFireNoc && result.requiresFireNoc) return true;
    if (sec.requiresBasement && input.hasBasement) return true;
    if (sec.minHeightM && input.proposedHeightM >= sec.minHeightM) return true;
    if (sec.appliesToZones && sec.appliesToZones.includes(input.zone)) return true;
    if (sec.appliesToTypes && sec.appliesToTypes.includes(input.buildingType)) return true;
    return false;
  };

  const all = REGULATION_SECTIONS.filter(isApplicable);
  return {
    partI: all.filter((s) => s.part === 'I'),
    partII: all.filter((s) => s.part === 'II'),
    partIII: all.filter((s) => s.part === 'III'),
    all,
  };
}

