export type LanguageMode = 'en' | 'gu' | 'both';

export type ViewMode = 'simple' | 'pro';

export type UnitSystem = 'metric' | 'gujarat';

export type AppTab =
  | 'calculator'
  | 'upload'
  | 'jantri'
  | 'negative-list'
  | 'library'
  | 'forms'
  | 'timeline'
  | 'compare';

export interface LocalizedText {
  en: string;
  gu: string;
}

export type RegulationStatus =
  | 'in_force'
  | 'proposed'
  | 'withdrawn'
  | 'authority_specific';

export type AuthorityCategory =
  | 'D1'
  | 'D2'
  | 'D3'
  | 'D4'
  | 'D5'
  | 'D6'
  | 'D7A'
  | 'D7B'
  | 'D8'
  | 'D9'
  | 'D10';

export interface AuthorityProfile {
  id: string;
  category: AuthorityCategory;
  name: LocalizedText;
  shortName: string;
  cities: LocalizedText;
  baseFsiMultiplier: number;
  maxFsiCap: number;
  roadSideMarginTier: 'D1' | 'D3_D7A' | 'D7B_D8';
  note: LocalizedText;
}

export type ZoneCode =
  | 'R1'
  | 'R2'
  | 'R3'
  | 'C1'
  | 'C2'
  | 'C4'
  | 'TOZ'
  | 'GM'
  | 'CW'
  | 'I1'
  | 'I2';

export type BuildingType =
  | 'bungalow'
  | 'apartment'
  | 'commercial'
  | 'mixed'
  | 'institutional'
  | 'hospital'
  | 'industrial';

export interface Point2D {
  x: number;
  y: number;
}

export interface UploadedPlotGeometry {
  sourceName: string;
  sourceType: 'csv' | 'json' | 'txt' | 'sketch';
  vertices?: Point2D[];
  edgeLengthsM?: number[];
  roadEdgeIndices?: number[];
  pixelsPerMeter?: number;
  isIrregular: boolean;
  sketchDataUrl?: string;
}

export interface ReportMetadata {
  projectName: string;
  ownerName: string;
  surveyOrFpNo: string;
  tpSchemeNo: string;
  villageOrCity: string;
  architectName: string;
  architectLicenseNo: string;
}

export interface PlotInput {
  authorityId: string;
  zone: ZoneCode;
  buildingType: BuildingType;
  widthM: number;
  depthM: number;
  plotAreaSqm: number;
  roadWidthM: number;
  secondaryRoadWidthM?: number;
  cornerPlot: boolean;
  proposedHeightM: number;
  proposedFloors: number;
  unitsPerFloor: number;
  hasBasement: boolean;
  isInTpScheme: boolean;
  geometry?: UploadedPlotGeometry;
  metadata?: ReportMetadata;
}

export interface MarginSchedule {
  frontM: number;
  secondaryFrontM: number;
  side1M: number;
  side2M: number;
  rearM: number;
  citation: string;
  note: LocalizedText;
}

export interface ComplianceFlag {
  severity: 'pass' | 'warning' | 'critical' | 'info';
  code: string;
  title: LocalizedText;
  detail: LocalizedText;
  citation: string;
  status?: RegulationStatus;
}

export interface FormulaRow {
  parameter: LocalizedText;
  value: string;
  formula: string;
  citation: string;
  status: RegulationStatus;
}

export interface ComplianceResult {
  plotAreaSqm: number;
  effectiveRoadWidthM: number;
  baseFsi: number;
  chargeableFsi: number;
  totalMaxFsi: number;
  baseBuaSqm: number;
  chargeableBuaSqm: number;
  totalMaxBuaSqm: number;
  maxPermissibleHeightM: number;
  estimatedMaxFloors: number;
  isTallBuilding: boolean;
  isVeryTallBuilding: boolean;
  requiresStcApproval: boolean;
  margins: MarginSchedule;
  buildableWidthM: number;
  buildableDepthM: number;
  buildableFootprintSqm: number;
  groundCoveragePct: number;
  isNarrowPlotConflict: boolean;
  commonPlotRequired: boolean;
  commonPlotPct: number;
  commonPlotSqm: number;
  parkingPctRequired: number;
  parkingAreaSqm: number;
  estimatedCarSpaces: number;
  parkingClearHeightM: number;
  basementRampSpec: {
    minWidthM: number;
    maxSlope: string;
    rampCount: number;
    citation: string;
  };
  staircaseMinWidthM: number;
  requiresDualStaircase: boolean;
  requiresFireNoc: boolean;
  refugeAreaRequired: boolean;
  flags: ComplianceFlag[];
  formulaRows: FormulaRow[];
  applicableChecklist: Array<{
    stage: LocalizedText;
    item: LocalizedText;
    citation: string;
    required: boolean;
  }>;
  citations: string[];
}

export type UsePermissionStatus = 'permissible' | 'conditional' | 'prohibited';

export interface ActivityDefinition {
  id: string;
  name: LocalizedText;
  category: LocalizedText;
  description: LocalizedText;
  zoneRules: Record<
    ZoneCode,
    {
      defaultStatus: UsePermissionStatus;
      minRoadWidthM?: number;
      conditionalMinRoadWidthM?: number;
      conditionNote?: LocalizedText;
    }
  >;
}

export interface ActivityEvaluation {
  activity: ActivityDefinition;
  status: UsePermissionStatus;
  reason: LocalizedText;
  minRoadWidthRequired?: number;
  citation: string;
}

export interface RegulationSection {
  id: string;
  part: 'I' | 'II' | 'III' | 'DEF';
  regNumber: string;
  chapter?: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
  keyPoints: LocalizedText[];
  status: RegulationStatus;
  updatedDate?: string;
  tags: string[];
  /** Optional rule flags used to mark applicability inside Detailed PDF reports */
  appliesToZones?: ZoneCode[];
  appliesToTypes?: BuildingType[];
  minHeightM?: number;
  requiresBasement?: boolean;
  requiresFireNoc?: boolean;
  requiresTallBuilding?: boolean;
  requiresNonTp?: boolean;
  alwaysApplicable?: boolean;
}

export interface GdcrFormDefinition {
  id: string;
  formCode: string;
  scheduleRef: string;
  category: 'permission' | 'por' | 'construction' | 'completion' | 'noc' | 'special';
  title: LocalizedText;
  purpose: LocalizedText;
  filedBy: LocalizedText;
  enclosures: LocalizedText[];
  fields: LocalizedText[];
  timelineNote?: LocalizedText;
}

export interface AmendmentEntry {
  id: string;
  date: string;
  sortOrder: number;
  notificationNo: string;
  title: LocalizedText;
  summary: LocalizedText;
  impactAreas: string[];
  status: RegulationStatus;
  highlight?: boolean;
  citation?: string;
}

export interface JantriFeeInput {
  plotAreaSqm: number;
  totalBuaSqm: number;
  chargeableFsiAreaSqm: number;
  jantriLandRatePerSqm: number;
  existingConstructionValue: number;
  deedPrice: number;
  chargeableFsiPercent: number;
  devChargeRatePerSqm: number;
  scrutinyFeeRatePerSqm: number;
  includeStampDuty: boolean;
  isWomanBuyerExemptReg: boolean;
  stampDutyBasePercent: number;
  surchargePercentOfBase: number;
  registrationFeePercent: number;
  includeBettermentLevy: boolean;
  bettermentValueIncrease: number;
  bettermentLevyPercent: number;
  includeNaPremium: boolean;
  naPremiumPercent: number;
}

export interface JantriFeeResult {
  jantriLandValue: number;
  totalJantriValue: number;
  taxableValuationBase: number;
  valuationBasisUsed: 'jantri' | 'deed';
  baseStampDuty: number;
  stampDutySurcharge: number;
  totalStampDuty: number;
  effectiveStampDutyPercent: number;
  registrationFee: number;
  totalConveyanceDuty: number;
  chargeableFsiCost: number;
  developmentCharge: number;
  scrutinyFee: number;
  totalPermissionFees: number;
  bettermentLevy: number;
  naConversionPremium: number;
  totalOptionalCharges: number;
  grandTotalOutlay: number;
}

export interface SavedProject {
  id: string;
  savedAt: string;
  label: string;
  input: PlotInput;
  jantriInput?: JantriFeeInput;
}

export interface ExtractedSketchResult {
  widthM?: number;
  depthM?: number;
  areaSqm?: number;
  roadWidthM?: number;
  secondaryRoadWidthM?: number;
  cornerPlot?: boolean;
  zoneHint?: ZoneCode;
  buildingTypeHint?: BuildingType;
  detectedLabels: string[];
  fieldConfidence: Record<string, 'high' | 'medium' | 'low'>;
  extractionNotes: string;
  modelUsed: string;
}

export interface ReportOptions {
  format: 'summary' | 'detailed';
  language: LanguageMode;
  includeJantri: boolean;
  includeSketchImage: boolean;
  includeDiagram: boolean;
}

export interface OfficialSourceLink {
  label: LocalizedText;
  url: string;
}

export interface GdcrUpdatePack {
  schemaVersion: 1;
  feedVersion: string;
  lastUpdated: string;
  sourceNote?: LocalizedText;
  officialSources?: OfficialSourceLink[];
  amendments?: AmendmentEntry[];
  regulations?: RegulationSection[];
  forms?: GdcrFormDefinition[];
}

export interface GdcrUpdateState {
  pack: GdcrUpdatePack | null;
  lastCheckedAt: string | null;
  sourceUrl: string;
}

export interface GdcrUpdateCheckResult {
  ok: boolean;
  upToDate: boolean;
  feedVersion: string;
  lastUpdated: string;
  newAmendments: number;
  updatedAmendments: number;
  newRegulations: number;
  updatedRegulations: number;
  newForms: number;
  updatedForms: number;
  pack: GdcrUpdatePack;
  checkedAt: string;
  error?: string;
}

