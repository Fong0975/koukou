import type { CSSProperties } from "react";
import { formatCents } from "@/lib/format/money";

/** Axis labels: small and recessive, in the soft ink. */
export const AXIS_TICK = { fontSize: 12, fill: "var(--color-ink-soft)" };

/** Hover tooltips, styled like the app's `.popup`. */
export const TOOLTIP_STYLE: CSSProperties = {
  border: "1px solid var(--color-line)",
  borderRadius: "var(--radius-row)",
  background: "var(--color-surface)",
  boxShadow: "var(--shadow-popup)",
  color: "var(--color-ink)",
  fontSize: "0.75rem",
};

/**
 * Opacity of a month's bar: the highlighted month is solid and the others recede; without a highlight, every bar
 * is solid.
 *
 * @param month - The bar's month.
 * @param highlightMonth - The month to single out, or null.
 */
export function barOpacity(month: number, highlightMonth: number | null): number {
  return highlightMonth === null || month === highlightMonth ? 1 : 0.45;
}

/**
 * Formats a charted value, which is in whole TWD dollars, for a tooltip.
 *
 * @param value - The value recharts hands the tooltip.
 */
export function formatChartTwd(value: unknown): string {
  return formatCents("TWD", Math.round(Number(value) * 100));
}

/**
 * Converts TWD cents to the whole-dollar values the charts plot, so axis ticks read as plain amounts.
 *
 * @param twdCents - The amount in whole cents.
 */
export function toChartValue(twdCents: number): number {
  return twdCents / 100;
}
