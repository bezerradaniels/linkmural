/** Round whole-number ticks from zero to at least `max`, in up to 4 steps. */
export function integerTicks(max: number): number[] {
  const rough = Math.max(1, max / 4);
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step =
    [1, 2, 2.5, 5, 10]
      .map((n) => n * magnitude)
      .find((n) => n >= rough && Number.isInteger(n)) ?? 10 * magnitude;
  const count = Math.max(1, Math.ceil(max / step));
  return Array.from({ length: count + 1 }, (_, i) => i * step);
}
