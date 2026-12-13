import { useMemo } from "react";
import type { Occurrence } from "@/lib/billing/billingOccurrences";
import { totalsByCategory, totalsByPaymentType } from "@/lib/billing/billingSummary";
import type { ExchangeRateDto } from "@/types/dto";
import { DetailBody } from "./DetailBody";
import { DetailDescription } from "./DetailDescription";
import { SubtotalsTable } from "./SubtotalsTable";

interface MonthSubtotalsProps {
  occurrences: Occurrence[];
  year: number;
  /** The month's number, 1 to 12. */
  month: number;
  /** USD→TWD rates for converting the subtotals, or null to show them per currency. */
  rates: ExchangeRateDto[] | null;
}

/**
 * The month's charges added up per category and per payment method (sectioned by payment type), under a line
 * saying which month and what the figures cover.
 *
 * @param props.occurrences - The month's charges.
 * @param props.year - The year, named in the description.
 * @param props.month - The month, named in the description.
 * @param props.rates - The year's exchange rates.
 */
export function MonthSubtotals({ occurrences, year, month, rates }: MonthSubtotalsProps) {
  const byCategory = useMemo(() => totalsByCategory(occurrences), [occurrences]);
  const byPaymentType = useMemo(() => totalsByPaymentType(occurrences), [occurrences]);

  if (occurrences.length === 0) {
    return (
      <DetailBody>
        <p className="py-3 text-sm text-ink-soft">這個月沒有扣款。</p>
      </DetailBody>
    );
  }

  return (
    <DetailBody>
      <DetailDescription>
        {year} 年 {month} 月扣款依類型與扣款方式分別加總，不含預扣。
      </DetailDescription>
      <div className="flex flex-col gap-8">
        <SubtotalsTable
          title="依類型"
          columnLabel="類型"
          sections={[{ key: "category", groups: byCategory }]}
          rates={rates}
        />
        <SubtotalsTable
          title="依扣款方式"
          columnLabel="扣款方式"
          sections={byPaymentType.map(({ type, label, groups }) => ({ key: type, label, groups }))}
          rates={rates}
        />
      </div>
    </DetailBody>
  );
}
