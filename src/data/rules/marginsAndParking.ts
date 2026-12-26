import type { BuildingType } from '../../types/gdcr';

/**
 * CGDCR Table 8.x Road-side (Front) Margin progression by authority category tier.
 */
export function lookupFrontMarginM(
  roadWidthM: number,
  tier: 'D1' | 'D3_D7A' | 'D7B_D8',
  isSpecialBuilding: boolean
): number {
  let margin = 3.0;
  if (tier === 'D1') {
    if (roadWidthM < 9) margin = 2.0;
    else if (roadWidthM < 12) margin = 3.0;
    else if (roadWidthM < 18) margin = 3.0;
    else if (roadWidthM < 30) margin = 4.5;
    else if (roadWidthM < 36) margin = 6.0;
    else margin = 7.5;
  } else if (tier === 'D3_D7A') {
    if (roadWidthM < 9) margin = 2.0;
    else if (roadWidthM < 12) margin = 2.5;
    else if (roadWidthM < 18) margin = 3.0;
    else if (roadWidthM < 30) margin = 3.0;
    else margin = 6.0;
  } else {
    // D7(B), D8, D9, D10
    if (roadWidthM < 9) margin = 2.0;
    else if (roadWidthM < 12) margin = 2.5;
    else if (roadWidthM < 18) margin = 3.0;
    else margin = 4.5;
  }

  if (isSpecialBuilding && margin < 6.0) {
    return 6.0;
  }
  return margin;
}

/**
 * CGDCR side & rear margins scaled by effective building height and plot width.
 */
export function lookupSideRearMarginsM(
  effectiveHeightM: number,
  buildingType: BuildingType,
  plotAreaSqm: number
): { side1M: number; side2M: number; rearM: number } {
  if (buildingType === 'bungalow' && effectiveHeightM <= 12 && plotAreaSqm <= 350) {
    return { side1M: 1.5, side2M: 1.5, rearM: 2.0 };
  }
  if (buildingType === 'industrial') {
    return effectiveHeightM > 15
      ? { side1M: 6.0, side2M: 6.0, rearM: 6.0 }
      : { side1M: 4.5, side2M: 4.5, rearM: 4.5 };
  }
  if (effectiveHeightM <= 10) return { side1M: 1.5, side2M: 1.5, rearM: 2.0 };
  if (effectiveHeightM <= 16.5) return { side1M: 2.5, side2M: 2.5, rearM: 3.0 };
  if (effectiveHeightM <= 25) return { side1M: 3.0, side2M: 3.0, rearM: 4.0 };
  if (effectiveHeightM <= 45) return { side1M: 6.0, side2M: 6.0, rearM: 6.0 };
  if (effectiveHeightM <= 70) return { side1M: 7.5, side2M: 7.5, rearM: 7.5 };
  return { side1M: 9.0, side2M: 9.0, rearM: 9.0 };
}

/**
 * Parking area ratio (% of total utilized/built-up area) by building type.
 * Reflects CGDCR Part III Reg. 13.2 indicative norms.
 */
export const PARKING_PERCENT_BY_TYPE: Record<BuildingType, number> = {
  bungalow: 20,
  apartment: 20,
  commercial: 50,
  mixed: 35,
  institutional: 30,
  hospital: 40,
  industrial: 20,
};

export const PARKING_CLEAR_HEIGHT_M = 2.6; // Reg. 13.2.3
export const SQM_PER_CAR_EQUIVALENT = 25; // Approx. circulation + stall

/**
 * CGDCR Part III Table 13.5 indicative basement ramp details by basement parking area.
 */
export function lookupBasementRamp(parkingAreaSqm: number): {
  minWidthM: number;
  maxSlope: string;
  rampCount: number;
  citation: string;
} {
  if (parkingAreaSqm <= 500) {
    return { minWidthM: 3.5, maxSlope: '1:7', rampCount: 1, citation: 'CGDCR Table 13.5' };
  }
  if (parkingAreaSqm <= 1500) {
    return { minWidthM: 4.5, maxSlope: '1:7', rampCount: 1, citation: 'CGDCR Table 13.5' };
  }
  if (parkingAreaSqm <= 3000) {
    return { minWidthM: 5.5, maxSlope: '1:8', rampCount: 1, citation: 'CGDCR Table 13.5' };
  }
  return { minWidthM: 6.0, maxSlope: '1:8', rampCount: 2, citation: 'CGDCR Table 13.5' };
}

/**
 * CGDCR Reg. 15.9.6 minimum internal staircase widths.
 * Note: July/Aug 2026 proposed mandatory 2 m commercial staircase for all heights was WITHDRAWN in Dec 2026.
 */
export function lookupStaircaseSpec(
  buildingType: BuildingType,
  effectiveHeightM: number,
  unitsPerFloor: number,
  totalBuaSqm: number
): { minWidthM: number; requiresDualStaircase: boolean } {
  const isRes = buildingType === 'bungalow' || buildingType === 'apartment';
  let minWidthM = 1.2;

  if (buildingType === 'hospital' || buildingType === 'institutional') {
    minWidthM = 2.0;
  } else if (effectiveHeightM > 25) {
    minWidthM = 2.0;
  } else if (buildingType === 'commercial' || buildingType === 'mixed') {
    minWidthM = effectiveHeightM > 15 ? 1.8 : 1.5;
  } else if (isRes && unitsPerFloor > 6) {
    minWidthM = 1.5;
  }

  const requiresDualStaircase =
    effectiveHeightM > 25 ||
    totalBuaSqm > 3000 ||
    buildingType === 'hospital' ||
    buildingType === 'institutional';

  return { minWidthM, requiresDualStaircase };
}
