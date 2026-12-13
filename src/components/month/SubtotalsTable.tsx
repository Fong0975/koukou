import type { GroupTotal } from "@/lib/billing/billingSummary";
import { convertedTwdCents } from "@/lib/billing/currencyConversion";
import type { ExchangeRateDto } from "@/types/dto";
import { IconLabel } from "../ui/IconLabel";
import { ConvertedAmounts } from "./ConvertedAmounts";

export interface SubtotalSection {
  key: string;
  /** Heading row above the section's groups; omitted for a table that is not sectioned. */
  label?: string;
  groups: GroupTotal[];
}

interface SubtotalsTableProps {
  /** The table's caption and accessible name. */
  title: string;
  /** Heading of the name column. */
  columnLabel: string;
  sections: SubtotalSection[];
  /** USD→TWD rates for converting the subtotals, or null to show them per currency. */
  rates: ExchangeRateDto[] | null;
}

/**
 * Table of subtotals, one row per group with its name on the left and its amount on the right; a converted
 * amount keeps what it was converted from in a popup.
 *
 * @param props.title - The caption.
 * @param props.columnLabel - What the rows are, e.g. "類型".
 * @param props.sections - The subtotals, already in display order.
 * @param props.rates - Rates for converting the subtotals to TWD.
 */
export function SubtotalsTable({ title, columnLabel, sections, rates }: SubtotalsTableProps) {
  return (
    <table className="w-full text-sm">
      <caption className="mb-1 text-left font-semibold">{title}</caption>
      <thead>
        <tr className="border-b border-line-strong text-ink-soft">
          <th scope="col" className="py-1.5 text-left font-normal">
            {columnLabel}
          </th>
          <th scope="col" className="py-1.5 text-right font-normal">
            金額
          </th>
        </tr>
      </thead>
      {sections.map((section) => (
        <tbody key={section.key}>
          {section.label && (
            <tr>
              {/* The space above sets the section apart; a table row group cannot take a margin. */}
              <th scope="rowgroup" colSpan={2} className="pt-4 text-left font-normal">
                <div className="rounded-control bg-raised px-2 py-1">{section.label}</div>
              </th>
            </tr>
          )}
          {section.groups.map((group) => (
            <tr key={group.key} className="border-b border-line">
              <th scope="row" className="py-2 pr-3 text-left align-top font-normal break-words">
                <IconLabel icon={group.icon} label={group.label} />
              </th>
              <td className="py-2 align-top whitespace-nowrap">
                <div className="flex justify-end">
                  <ConvertedAmounts
                    totals={group.totals}
                    twdCents={convertedTwdCents(group.occurrences, rates)}
                    layout="popup"
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  );
}
