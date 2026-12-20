// Single-hue sequential ramp (nearest = darkest). Stacked translucent fills
// naturally get darker towards the origin, so the map reads as a heat-core.
export const ISOCHRONE_RAMP = [
  '#312e81',
  '#4338ca',
  '#4f46e5',
  '#6366f1',
  '#818cf8',
  '#a5b4fc',
];

export const ISOCHRONE_FILL_OPACITY = 0.14;

/** Spread N bands across the whole ramp so 3 bands don't all look dark. */
export function bandColorIndex(rank: number, total: number): number {
  const last = ISOCHRONE_RAMP.length - 1;
  if (total <= 1) return 0;
  return Math.round((rank * last) / (total - 1));
}

export function bandColor(rank: number, total: number): string {
  return ISOCHRONE_RAMP[bandColorIndex(rank, total)];
}
