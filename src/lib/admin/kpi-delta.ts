export type KpiDelta = {
  text: string;
  direction: "up" | "down" | "flat";
  tone: "good" | "bad" | "neutral";
};

const number = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

/** Change of something counted per period, such as visits. */
export function periodDelta(current: number, previous: number): KpiDelta {
  if (current === previous)
    return { text: "igual", direction: "flat", tone: "neutral" };
  // A percentage from zero means nothing, so it is not shown.
  if (previous <= 0) return { text: "novo", direction: "up", tone: "good" };
  const pct = ((current - previous) / previous) * 100;
  return {
    text: `${number.format(Math.abs(pct))}%`,
    direction: pct > 0 ? "up" : "down",
    tone: pct > 0 ? "good" : "bad",
  };
}

/** Totals show what the period added, not a percentage of another number. */
export function addedDelta(count: number, text: string): KpiDelta {
  return count > 0
    ? { text: `+${text}`, direction: "flat", tone: "good" }
    : { text: "Nada novo", direction: "flat", tone: "neutral" };
}

/** Difference between two rates where a lower rate is better. */
export function lowerIsBetterDelta(
  current: number,
  previous: number,
): KpiDelta {
  const diff = Number((current - previous).toFixed(1));
  if (diff === 0) return { text: "igual", direction: "flat", tone: "neutral" };
  return {
    text: `${number.format(Math.abs(diff))} p.p.`,
    direction: diff > 0 ? "up" : "down",
    tone: diff > 0 ? "bad" : "good",
  };
}
