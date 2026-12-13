"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCents } from "@/lib/format/money";
import type { MonthTotal } from "@/lib/billing/yearReport";
import { AXIS_TICK, TOOLTIP_STYLE, barOpacity, formatChartTwd, toChartValue } from "./chartTheme";
import { MonthTick } from "./MonthTick";
import { RatesPending } from "./RatesPending";

interface MonthlyBarChartProps {
  months: MonthTotal[];
  /** The monthly average in TWD cents, drawn as a dashed line; null or 0 draws none. */
  averageTwdCents: number | null;
  /** The month to single out, such as the current one; null treats every month alike. */
  highlightMonth?: number | null;
}

// Chart props kept at module level so a re-render passes recharts the same objects and functions.
const MARGIN = { top: 16, right: 8, bottom: 0, left: 0 };
const CURSOR = { fill: "var(--color-ink)", fillOpacity: 0.06 };
const BAR_RADIUS: [number, number, number, number] = [4, 4, 0, 0];
const formatTick = (value: number) => value.toLocaleString("en-US");
const formatTooltip = (value: unknown): [string, string] => [formatChartTwd(value), "扣款"];
const formatTooltipTitle = (month: unknown) => `${month} 月`;

/**
 * Bar chart of the year's twelve monthly totals in TWD, with the monthly average as a dashed reference line that
 * a legend below the chart names, so no bar can cover its label. The chart is hidden from screen readers, which
 * get the same figures as a list instead.
 *
 * @param props.months - The twelve monthly totals; any without a TWD total shows the loading placeholder.
 * @param props.averageTwdCents - The monthly average.
 * @param props.highlightMonth - The month marked as the current one.
 */
export function MonthlyBarChart({ months, averageTwdCents, highlightMonth = null }: MonthlyBarChartProps) {
  const data = useMemo(
    () => months.map(({ month, twdCents }) => ({ month, twd: toChartValue(twdCents ?? 0) })),
    [months],
  );
  if (months.some((month) => month.twdCents === null)) return <RatesPending />;
  const average = averageTwdCents !== null && averageTwdCents > 0 ? toChartValue(averageTwdCents) : null;

  return (
    <figure>
      <div aria-hidden="true" className="h-56">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 224 }}>
          <BarChart data={data} margin={MARGIN}>
            <CartesianGrid vertical={false} stroke="var(--color-line)" />
            <XAxis dataKey="month" interval={0} tickLine={false} axisLine={false} tick={<MonthTick />} />
            <YAxis width={56} tickLine={false} axisLine={false} tick={AXIS_TICK} tickFormatter={formatTick} />
            <Tooltip
              cursor={CURSOR}
              contentStyle={TOOLTIP_STYLE}
              formatter={formatTooltip}
              labelFormatter={formatTooltipTitle}
            />
            {average !== null && <ReferenceLine y={average} stroke="var(--color-ink-soft)" strokeDasharray="4 4" />}
            <Bar dataKey="twd" fill="var(--color-leaf-600)" radius={BAR_RADIUS} maxBarSize={28}>
              {months.map(({ month }) => (
                <Cell key={month} fillOpacity={barOpacity(month, highlightMonth)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      {average !== null && (
        <figcaption className="mt-2 flex items-center justify-end gap-2 text-xs text-ink-soft">
          <span aria-hidden="true" className="w-6 border-t border-dashed border-ink-soft" />
          每月平均
        </figcaption>
      )}
      <ul aria-label="每月扣款" className="sr-only">
        {months.map(({ month, twdCents }) => (
          <li key={month}>
            {month} 月 {formatCents("TWD", twdCents ?? 0)}
            {month === highlightMonth && "（本月）"}
          </li>
        ))}
      </ul>
    </figure>
  );
}
