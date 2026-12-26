import type { BuildingType, PlotInput, ZoneCode } from '../types/gdcr';
import { ftToM, round2, sqftToSqm, sqydToSqm } from './unitConversions';

export interface ParsedPlotData {
  partial: Partial<PlotInput>;
  warnings: string[];
  errors: string[];
  rawFields: Record<string, string>;
}

const VALID_ZONES: ZoneCode[] = [
  'R1', 'R2', 'R3', 'C1', 'C2', 'C4', 'TOZ', 'GM', 'CW', 'I1', 'I2',
];

const VALID_TYPES: BuildingType[] = [
  'bungalow', 'apartment', 'commercial', 'mixed', 'institutional', 'hospital', 'industrial',
];

function parsePositiveNumber(val: unknown): number | undefined {
  if (val === undefined || val === null || val === '') return undefined;
  const cleaned = String(val).replace(/,/g, '').trim();
  const n = Number(cleaned);
  if (!Number.isFinite(n) || n <= 0) return undefined;
  return n;
}

function parseBool(val: unknown): boolean | undefined {
  if (typeof val === 'boolean') return val;
  if (val === undefined || val === null || val === '') return undefined;
  const s = String(val).trim().toLowerCase();
  if (['true', 'yes', 'y', '1', 'હા'].includes(s)) return true;
  if (['false', 'no', 'n', '0', 'ના'].includes(s)) return false;
  return undefined;
}

function normalizeKey(k: string): string {
  return k.trim().toLowerCase().replace(/[\s-]+/g, '_');
}

function mapRawRecord(record: Record<string, unknown>, warnings: string[]): Partial<PlotInput> {
  const out: Partial<PlotInput> = {};
  const map: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(record)) {
    map[normalizeKey(k)] = v;
  }

  // Dimensions (supports meters or explicit ft suffix keys)
  const wM = parsePositiveNumber(map.width_m ?? map.width ?? map.frontage_m ?? map.frontage ?? map.poholai);
  const wFt = parsePositiveNumber(map.width_ft ?? map.frontage_ft);
  if (wM !== undefined) out.widthM = round2(wM);
  else if (wFt !== undefined) out.widthM = round2(ftToM(wFt));

  const dM = parsePositiveNumber(map.depth_m ?? map.depth ?? map.length_m ?? map.length ?? map.undai);
  const dFt = parsePositiveNumber(map.depth_ft ?? map.length_ft);
  if (dM !== undefined) out.depthM = round2(dM);
  else if (dFt !== undefined) out.depthM = round2(ftToM(dFt));

  // Plot area (supports sq m, sq yd / var, sq ft)
  const aSqm = parsePositiveNumber(map.area_sqm ?? map.plot_area_sqm ?? map.area ?? map.plot_area);
  const aSqyd = parsePositiveNumber(map.area_sqyd ?? map.plot_area_sqyd ?? map.var ?? map.area_var);
  const aSqft = parsePositiveNumber(map.area_sqft ?? map.plot_area_sqft);
  if (aSqm !== undefined) out.plotAreaSqm = round2(aSqm);
  else if (aSqyd !== undefined) out.plotAreaSqm = round2(sqydToSqm(aSqyd));
  else if (aSqft !== undefined) out.plotAreaSqm = round2(sqftToSqm(aSqft));
  else if (out.widthM && out.depthM) {
    out.plotAreaSqm = round2(out.widthM * out.depthM);
  }

  // Road widths
  const rM = parsePositiveNumber(map.road_width_m ?? map.road_width ?? map.road ?? map.rasto_m);
  const rFt = parsePositiveNumber(map.road_width_ft ?? map.road_ft);
  if (rM !== undefined) out.roadWidthM = round2(rM);
  else if (rFt !== undefined) out.roadWidthM = round2(ftToM(rFt));
  else warnings.push('Road width not found in file; please confirm abutting road width.');

  const srM = parsePositiveNumber(map.secondary_road_width_m ?? map.secondary_road_m ?? map.secondary_road);
  if (srM !== undefined) out.secondaryRoadWidthM = round2(srM);

  // Zone & Building type
  const rawZone = String(map.zone ?? map.use_zone ?? '').trim().toUpperCase() as ZoneCode;
  if (rawZone) {
    if (VALID_ZONES.includes(rawZone)) out.zone = rawZone;
    else warnings.push(`Unrecognized zone "${rawZone}" — keeping current selection.`);
  }

  const rawType = String(map.building_type ?? map.type ?? map.use ?? '').trim().toLowerCase() as BuildingType;
  if (rawType) {
    if (VALID_TYPES.includes(rawType)) out.buildingType = rawType;
    else warnings.push(`Unrecognized building type "${rawType}" — keeping current selection.`);
  }

  const corner = parseBool(map.corner_plot ?? map.corner);
  if (corner !== undefined) out.cornerPlot = corner;

  const tp = parseBool(map.in_tp_scheme ?? map.tp_scheme);
  if (tp !== undefined) out.isInTpScheme = tp;

  const hM = parsePositiveNumber(map.proposed_height_m ?? map.height_m ?? map.height);
  if (hM !== undefined) out.proposedHeightM = round2(hM);

  const floors = parsePositiveNumber(map.proposed_floors ?? map.floors);
  if (floors !== undefined) out.proposedFloors = Math.round(floors);

  // Optional report metadata
  const owner = String(map.owner ?? map.owner_name ?? '').trim();
  const project = String(map.project ?? map.project_name ?? '').trim();
  const survey = String(map.survey_no ?? map.fp_no ?? map.survey_or_fp_no ?? '').trim();
  const tpNo = String(map.tp_scheme_no ?? map.tp_no ?? '').trim();
  const city = String(map.city ?? map.village ?? map.village_or_city ?? '').trim();
  if (owner || project || survey || tpNo || city) {
    out.metadata = {
      projectName: project,
      ownerName: owner,
      surveyOrFpNo: survey,
      tpSchemeNo: tpNo,
      villageOrCity: city,
      architectName: String(map.architect_name ?? '').trim(),
      architectLicenseNo: String(map.architect_license_no ?? '').trim(),
    };
  }

  return out;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parsePlotDataFile(fileName: string, content: string): ParsedPlotData {
  const warnings: string[] = [];
  const errors: string[] = [];
  const rawFields: Record<string, string> = {};
  const trimmed = content.trim();

  if (!trimmed) {
    return { partial: {}, warnings, errors: ['File is empty.'], rawFields };
  }

  const ext = fileName.split('.').pop()?.toLowerCase() ?? '';
  let record: Record<string, unknown> = {};

  try {
    if (ext === 'json' || trimmed.startsWith('{') || trimmed.startsWith('[')) {
      const parsed = JSON.parse(trimmed);
      const obj = Array.isArray(parsed) ? parsed[0] : parsed;
      if (!obj || typeof obj !== 'object') {
        return { partial: {}, warnings, errors: ['JSON must contain an object or non-empty array of plot objects.'], rawFields };
      }
      record = obj as Record<string, unknown>;
    } else if (ext === 'csv' || (trimmed.includes(',') && trimmed.includes('\n'))) {
      const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length < 2) {
        return { partial: {}, warnings, errors: ['CSV requires a header row and at least one data row.'], rawFields };
      }
      const headers = parseCsvLine(lines[0]);
      const values = parseCsvLine(lines[1]);
      if (lines.length > 2) {
        warnings.push(`Detected ${lines.length - 1} data rows; importing the first plot row.`);
      }
      headers.forEach((h, idx) => {
        if (h) record[h] = values[idx] ?? '';
      });
    } else {
      // Key-value TXT format (e.g. "width_m: 15" or "road_width_ft = 40")
      const lines = trimmed.split(/\r?\n/);
      for (const line of lines) {
        const match = line.match(/^([^:=]+)[:=](.+)$/);
        if (match) {
          record[match[1].trim()] = match[2].trim();
        }
      }
      if (Object.keys(record).length === 0) {
        return {
          partial: {},
          warnings,
          errors: ['Could not parse file. Use CSV, JSON, or key: value TXT format.'],
          rawFields,
        };
      }
    }
  } catch (err) {
    return {
      partial: {},
      warnings,
      errors: [err instanceof Error ? `Parse error: ${err.message}` : 'Failed to parse plot file.'],
      rawFields,
    };
  }

  for (const [k, v] of Object.entries(record)) {
    rawFields[k] = String(v ?? '');
  }

  const partial = mapRawRecord(record, warnings);
  if (!partial.plotAreaSqm && !partial.widthM && !partial.depthM) {
    errors.push('No valid plot dimensions or area found (expected width_m, depth_m, area_sqm, area_sqyd, or area_sqft).');
  }

  return { partial, warnings, errors, rawFields };
}

export const SAMPLE_PLOT_CSV = `project_name,owner_name,survey_no,tp_scheme_no,city,width_m,depth_m,road_width_m,zone,building_type,corner_plot,proposed_floors
Sample Residence,Patel Family,FP-42,TP-28,Ahmedabad,15,20,18,R1,apartment,false,5`;

export const SAMPLE_PLOT_JSON = JSON.stringify(
  {
    project_name: 'Sample Commercial Corner Plot',
    owner_name: 'Shah Developers',
    survey_no: 'FP-108',
    tp_scheme_no: 'TP-14',
    city: 'Surat',
    width_m: 24,
    depth_m: 30,
    area_sqm: 720,
    road_width_m: 24,
    secondary_road_width_m: 12,
    zone: 'C2',
    building_type: 'commercial',
    corner_plot: true,
    proposed_floors: 7,
  },
  null,
  2
);
