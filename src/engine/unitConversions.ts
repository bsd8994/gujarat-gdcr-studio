export const M_TO_FT = 3.28084;
export const SQM_TO_SQYD = 1.19599; // 1 sq m = 1.19599 sq yd (var / ચો.વાર)
export const SQM_TO_SQFT = 10.7639;

export function mToFt(m: number): number {
  return m * M_TO_FT;
}

export function ftToM(ft: number): number {
  return ft / M_TO_FT;
}

export const M_PER_INCH = 0.0254;
export const M_PER_FOOT = 0.3048;

export function feetInchesToM(feet: number, inches = 0): number {
  const totalIn = feet * 12 + inches;
  return totalIn * M_PER_INCH;
}

export function mToFeetInches(m: number): { feet: number; inches: number } {
  if (!Number.isFinite(m) || m <= 0) return { feet: 0, inches: 0 };
  const totalInches = Math.round(m / M_PER_INCH);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return { feet, inches };
}

export function formatFeetInches(m: number): string {
  const { feet, inches } = mToFeetInches(m);
  return `${feet}'-${inches}"`;
}

/**
 * Parses flexible feet-and-inches input strings into exact meters.
 * Supports: 30'-6", 30' 6", 30'6", 30'-6.5", 30 ft 6 in, 30-6, 30 6, 30', 30.5, 30
 * Returns null if the string cannot be parsed or yields <= 0.
 */
export function parseFeetInchesText(raw: string): number | null {
  const s = raw
    .trim()
    .replace(/[\u2018\u2019\u2032\u02BC]/g, "'")
    .replace(/[\u201C\u201D\u2033]/g, '"')
    .replace(/\u2013|\u2014|\u2212/g, '-')
    .toLowerCase();
  if (!s) return null;

  // Format: 30'-6.5", 30' 6", 30'6, 30 ft 6 in, 30f 6i
  const ftInMatch = s.match(
    /^(\d+(?:\.\d+)?)\s*(?:'|ft\.?|feet|foot|f)\s*(?:-|\s)?\s*(\d+(?:\.\d+)?)?\s*(?:"|in\.?|inch(?:es)?|i)?$/
  );
  if (ftInMatch) {
    const feet = Number(ftInMatch[1]);
    const inches = ftInMatch[2] !== undefined ? Number(ftInMatch[2]) : 0;
    if (!Number.isFinite(feet) || !Number.isFinite(inches) || feet < 0 || inches < 0) return null;
    const m = feetInchesToM(feet, inches);
    return m > 0 ? m : null;
  }

  // Format: 30-6 or 30 6 (feet and inches separated by hyphen or space)
  const sepMatch = s.match(/^(\d+)\s*[-\s]\s*(\d+(?:\.\d+)?)\s*(?:"|in\.?)?$/);
  if (sepMatch) {
    const feet = Number(sepMatch[1]);
    const inches = Number(sepMatch[2]);
    if (!Number.isFinite(feet) || !Number.isFinite(inches) || feet < 0 || inches < 0) return null;
    const m = feetInchesToM(feet, inches);
    return m > 0 ? m : null;
  }

  // Plain decimal feet: 30 or 30.5
  const decMatch = s.match(/^(\d+(?:\.\d+)?)$/);
  if (decMatch) {
    const feet = Number(decMatch[1]);
    if (!Number.isFinite(feet) || feet <= 0) return null;
    return feet * M_PER_FOOT;
  }

  return null;
}

export function sqmToSqyd(sqm: number): number {
  return sqm * SQM_TO_SQYD;
}

export function sqydToSqm(sqyd: number): number {
  return sqyd / SQM_TO_SQYD;
}

export function sqmToSqft(sqm: number): number {
  return sqm * SQM_TO_SQFT;
}

export function sqftToSqm(sqft: number): number {
  return sqft / SQM_TO_SQFT;
}

export function round2(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

export function formatLength(m: number, unitSystem: 'metric' | 'gujarat'): string {
  if (unitSystem === 'gujarat') {
    return `${round2(mToFt(m)).toLocaleString('en-IN')} ft`;
  }
  return `${round2(m).toLocaleString('en-IN')} m`;
}

export function formatArea(sqm: number, unitSystem: 'metric' | 'gujarat'): string {
  if (unitSystem === 'gujarat') {
    return `${round2(sqmToSqyd(sqm)).toLocaleString('en-IN')} sq yd`;
  }
  return `${round2(sqm).toLocaleString('en-IN')} sq m`;
}

export function formatInr(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatInrCompact(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1e7) return `${sign}₹${round2(abs / 1e7)} Cr`;
  if (abs >= 1e5) return `${sign}₹${round2(abs / 1e5)} L`;
  return formatInr(amount);
}
