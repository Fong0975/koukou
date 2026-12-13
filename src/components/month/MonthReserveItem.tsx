import { AMORTIZATION_MONTHS, type Reserve } from "@/lib/billing/amortization";
import { reserveTwdCents } from "@/lib/billing/currencyConversion";
import { toDateKey } from "@/lib/date/dateKey";
import { formatFullDate } from "@/lib/format/date";
import { formatReserve } from "@/lib/format/subscription";
import type { ExchangeRateDto } from "@/types/dto";
import { ApproxTwdLine } from "./ApproxTwdLine";
import { IconLabel } from "../ui/IconLabel";
import { SegmentedProgress } from "../ui/SegmentedProgress";

interface MonthReserveItemProps {
  reserve: Reserve;
  /** USD→TWD rates for showing the approximate TWD of a foreign reserve, or null to omit it. */
  rates: ExchangeRateDto[] | null;
}

/**
 * One reserve in the month's reserve list: the subscription name, with its category icon, and the rounded-up
 * amount to set aside, over a bar of the installments saved so far, the installment number, the charge date
 * and, for a foreign reserve, its approximate TWD.
 *
 * @param props.reserve - The reserve.
 * @param props.rates - The year's exchange rates.
 */
export function MonthReserveItem({ reserve, rates }: MonthReserveItemProps) {
  const { subscription, chargeDate, installment, reserveCents } = reserve;

  return (
    <li className="flex flex-col gap-2 py-3 text-sm">
      <div className="flex items-baseline justify-between gap-3">
        <p className="min-w-0 break-words">
          <IconLabel icon={subscription.category.icon} label={subscription.name} />
        </p>
        <p className="shrink-0 font-num font-semibold tabular-nums">
          {formatReserve(subscription.currency, reserveCents)}
        </p>
      </div>
      <SegmentedProgress value={installment} total={AMORTIZATION_MONTHS} />
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-ink-soft tabular-nums">
        <p className="text-xs">
          第 {installment}/{AMORTIZATION_MONTHS} 期 · {formatFullDate(toDateKey(chargeDate))} 扣款
        </p>
        <div className="ml-auto font-num">
          <ApproxTwdLine
            currency={subscription.currency}
            rates={rates}
            toTwdCents={(loaded) => reserveTwdCents(reserve, loaded)}
          />
        </div>
      </div>
    </li>
  );
}
