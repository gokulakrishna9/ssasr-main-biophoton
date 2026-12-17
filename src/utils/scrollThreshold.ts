/** True once scrollY has passed the given sticky-header threshold. */
export function isPastStickyThreshold(scrollY: number, thresholdPx: number): boolean {
  return scrollY > thresholdPx;
}
