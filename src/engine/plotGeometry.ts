import type { Point2D } from '../types/gdcr';
import { round2 } from './unitConversions';

export function distanceBetween(a: Point2D, b: Point2D): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.hypot(dx, dy);
}

export function calibratePixelsPerMeter(
  p1: Point2D,
  p2: Point2D,
  knownLengthM: number
): number {
  if (knownLengthM <= 0) {
    throw new Error('Reference length must be greater than zero.');
  }
  const px = distanceBetween(p1, p2);
  if (px <= 0) {
    throw new Error('Calibration points must be distinct.');
  }
  return px / knownLengthM;
}

/**
 * Shoelace formula area for any non-self-intersecting polygon.
 * Coordinates may be in meters or pixels (divide by pixelsPerMeter^2 if pixels).
 */
export function calculatePolygonArea(vertices: Point2D[], pixelsPerMeter = 1): number {
  if (vertices.length < 3 || pixelsPerMeter <= 0) return 0;
  let sum = 0;
  for (let i = 0; i < vertices.length; i++) {
    const curr = vertices[i];
    const next = vertices[(i + 1) % vertices.length];
    sum += curr.x * next.y - next.x * curr.y;
  }
  const areaPx = Math.abs(sum) / 2;
  return round2(areaPx / (pixelsPerMeter * pixelsPerMeter));
}

export function calculateEdgeLengthsM(
  vertices: Point2D[],
  pixelsPerMeter = 1
): number[] {
  if (vertices.length < 2 || pixelsPerMeter <= 0) return [];
  const lengths: number[] = [];
  for (let i = 0; i < vertices.length; i++) {
    const curr = vertices[i];
    const next = vertices[(i + 1) % vertices.length];
    lengths.push(round2(distanceBetween(curr, next) / pixelsPerMeter));
  }
  return lengths;
}

export function calculateBoundingBoxM(
  vertices: Point2D[],
  pixelsPerMeter = 1
): { widthM: number; depthM: number; perimeterM: number } {
  if (vertices.length < 2 || pixelsPerMeter <= 0) {
    return { widthM: 0, depthM: 0, perimeterM: 0 };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of vertices) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const edges = calculateEdgeLengthsM(vertices, pixelsPerMeter);
  const perimeterM = round2(edges.reduce((a, b) => a + b, 0));
  return {
    widthM: round2((maxX - minX) / pixelsPerMeter),
    depthM: round2((maxY - minY) / pixelsPerMeter),
    perimeterM,
  };
}

export function isIrregularPolygon(vertices: Point2D[]): boolean {
  if (vertices.length !== 4) return true;
  const edges = calculateEdgeLengthsM(vertices, 1);
  if (edges.length !== 4) return true;
  const diff1 = Math.abs(edges[0] - edges[2]) / Math.max(edges[0], edges[2], 1);
  const diff2 = Math.abs(edges[1] - edges[3]) / Math.max(edges[1], edges[3], 1);
  return diff1 > 0.04 || diff2 > 0.04;
}
