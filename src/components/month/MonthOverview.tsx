import { useMemo } from "react";
import { sumReserves, type Reserve } from "@/lib/billing/amortization";
import type { Occurrence } from "@/lib/billing/billingOccurrences";
import { convertedReserveTwdCents, convertedTwdCents } from "@/lib/billing/currencyConversion";
import { sumByCurrency, type CurrencyTotals } from "@/lib/billing/money";
import type { ExchangeRateDto } from "@/types/dto";
import { ConvertedAmounts } from "./ConvertedAmounts";
import { OverviewFigure } from "./OverviewFigure";

interface MonthOverviewProps {
  occurrences: Occurrence[];
  reserves: Reserve[];
  /** How many contracts end this month. */
  expiryCount: number;
  year: number;
  /** How many charges `year` has. */
  yearCount: number;
  /** All charges of `year`, per currency. */
  yearTotal: CurrencyTotals;
  /** `yearTotal` converted to TWD, or null without exchange rates. */
  yearTwdCents: number | null;
  /** USD→TWD rates of `year`, or null to show every total per currency. */
  rates: ExchangeRateDto[] | null;
}

/**
 * The key figures above the calendar: the month's and the year's total and charge count, what to set aside
 * this month and how many contracts end. With exchange rates each amount is in TWD, with what it was converted
 * from in a popup.
 *
 * @param props.occurrences - The month's charges.
 * @param props.reserves - The month's reserves.
 * @param props.expiryCount - The month's contract expiries.
 * @param props.year - The year the month belongs to.
 * @param props.yearCount - That year's charge count.
 * @param props.yearTotal - That year's totals.
 * @param props.yearTwdCents - That year's total in TWD.
 * @param props.rates - That year's exchange rates.
 */
export function MonthOverview({
  occurrences,
  reserves,
  expiryCount,
  year,
  yearCount,
  yearTotal,
  yearTwdCents,
  rates,
}: MonthOverviewProps) {
  const totals = useMemo(() => sumByCurrency(occurrences), [occurrences]);
  const twdCents = useMemo(() => convertedTwdCents(occurrences, rates), [occurrences, rates]);
  const reserveTotals = useMemo(() => sumReserves(reserves), [reserves]);
  const reserveTwdCents = useMemo(() => convertedReserveTwdCents(reserves, rates), [reserves, rates]);

  return (
    <dl
      aria-label="本月摘要"
      className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-baseline sm:gap-x-0 sm:gap-y-1 sm:divide-x sm:divide-line-strong sm:px-1"
    >
      <OverviewFigure label="本月總計" note={`共 ${occurrences.length} 次扣款`}>
        <ConvertedAmounts
          totals={totals}
          twdCents={twdCents}
          layout="popup"
          popupAlign="start"
          className="items-center sm:items-start"
        />
      </OverviewFigure>
      <OverviewFigure label={`${year} 年度總計`} note={`共 ${yearCount} 次扣款`}>
        <ConvertedAmounts
          totals={yearTotal}
          twdCents={yearTwdCents}
          layout="popup"
          className="items-center sm:items-start"
        />
      </OverviewFigure>
      <OverviewFigure label="本月預扣">
        <ConvertedAmounts
          totals={reserveTotals}
          twdCents={reserveTwdCents}
          layout="popup"
          className="items-center sm:items-start"
        />
      </OverviewFigure>
      <OverviewFigure label="本月到期">
        <span className={expiryCount > 0 ? "text-berry" : undefined}>{expiryCount} 項</span>
      </OverviewFigure>
    </dl>
  );
}
