import { useMemo } from "react";
import { sumReserves, type Reserve } from "@/lib/billing/amortization";
import { convertedReserveTwdCents } from "@/lib/billing/currencyConversion";
import type { ExchangeRateDto } from "@/types/dto";
import { CardFooter } from "../ui/CardFooter";
import { ConvertedAmounts } from "./ConvertedAmounts";
import { DetailBody } from "./DetailBody";
import { DetailDescription } from "./DetailDescription";
import { MonthReserveItem } from "./MonthReserveItem";

interface MonthReserveListProps {
  /** The month's reserves, already in display order. */
  reserves: Reserve[];
  /** USD→TWD rates for showing foreign reserves in TWD, or null to keep them per currency. */
  rates: ExchangeRateDto[] | null;
}

/**
 * What to set aside this month for upcoming amortized yearly charges, one row per charge, with a footer
 * holding the rounded-up subtotal: in TWD with the per-currency amounts behind an info icon when exchange
 * rates are available, otherwise per currency. Without reserves it says so.
 *
 * @param props.reserves - The month's reserves.
 * @param props.rates - The year's exchange rates.
 */
export function MonthReserveList({ reserves, rates }: MonthReserveListProps) {
  const totals = useMemo(() => sumReserves(reserves), [reserves]);
  const twdCents = useMemo(() => convertedReserveTwdCents(reserves, rates), [reserves, rates]);

  if (reserves.length === 0) {
    return (
      <DetailBody>
        <p className="py-3 text-sm text-ink-soft">這個月沒有需要預扣的項目。</p>
      </DetailBody>
    );
  }

  return (
    <DetailBody
      footer={
        <CardFooter label="預留小計">
          <ConvertedAmounts
            totals={totals}
            twdCents={twdCents}
            layout="popup"
            popupPlacement="above"
            className="items-end font-semibold"
          />
        </CardFooter>
      }
    >
      <DetailDescription>年繳項目均攤到扣款前 12 個月，本月應先預留的金額</DetailDescription>
      <ul aria-label="本月預扣" className="divided-list *:first:pt-0">
        {reserves.map((reserve) => (
          <MonthReserveItem key={reserve.key} reserve={reserve} rates={rates} />
        ))}
      </ul>
    </DetailBody>
  );
}
