export const M_TO_FT = 3.28084;
export const SQM_TO_SQYD = 1.19599; // 1 sq m = 1.19599 sq yd (var / ચો.વાર)
export const SQM_TO_SQFT = 10.7639;

export function mToFt(m: number): number {
  return m * M_TO_FT;
}

export function ftToM(ft: number): number {
  return ft / M_TO_FT;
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
