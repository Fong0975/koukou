import type { ReactNode } from "react";
import { formatCents } from "@/lib/format/money";
import type { MonthTotal, YearHighlights } from "@/lib/billing/yearReport";
import { ConvertedAmounts } from "../month/ConvertedAmounts";

/** Shown in place of a TWD figure that is not known yet. */
const UNKNOWN = "—";

/**
 * Tile of an extreme month: the month goes in the label, e.g. "最高月份・5 月", so the value is only its TWD total
 * and fits on one line.
 *
 * @param name - What the month is, e.g. "最高月份".
 * @param month - The month, or null when there is none to show.
 */
function monthTile(name: string, month: MonthTotal | null): { label: string; value: string } {
  return month === null || month.twdCents === null
    ? { label: name, value: UNKNOWN }
    : { label: `${name}・${month.month} 月`, value: formatCents("TWD", month.twdCents) };
}

/**
 * Tiles of the year's headline figures: the total, set apart across the full width, then the monthly average,
 * charge and subscription counts, and the most and least expensive months.
 *
 * @param props.highlights - The year's figures.
 */
export function ReportHighlights({ highlights }: { highlights: YearHighlights }) {
  const { totals, twdCents, monthlyAverageTwdCents, chargeCount, subscriptionCount, highest, lowest } = highlights;
  const tiles: { label: string; value: ReactNode; featured?: boolean }[] = [
    {
      label: "年度總計",
      featured: true,
      value: (
        <ConvertedAmounts
          totals={totals}
          twdCents={twdCents}
          layout="popup"
          popupAlign="start"
          className="items-start"
        />
      ),
    },
    {
      label: "每月平均",
      value: monthlyAverageTwdCents === null ? UNKNOWN : formatCents("TWD", monthlyAverageTwdCents),
    },
    { label: "扣款次數", value: `${chargeCount} 次` },
    { label: "扣款項目", value: `${subscriptionCount} 個` },
    monthTile("最高月份", highest),
    monthTile("最低月份", lowest),
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {tiles.map(({ label, value, featured }) => (
        <div key={label} className={`report-panel px-4 py-3 ${featured ? "col-span-full" : ""}`}>
          <dt className="text-xs text-ink-soft">{label}</dt>
          <dd className={`mt-1 font-num font-semibold tabular-nums ${featured ? "text-3xl" : "whitespace-nowrap"}`}>
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
