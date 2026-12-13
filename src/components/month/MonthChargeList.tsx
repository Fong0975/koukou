import { useMemo } from "react";
import type { Occurrence } from "@/lib/billing/billingOccurrences";
import { sumByCurrency } from "@/lib/billing/money";
import { CHARGE_ORDER_LABELS, chargeGroups, type ChargeOrder } from "@/lib/billing/chargeGroups";
import { convertedTwdCents } from "@/lib/billing/currencyConversion";
import type { ExchangeRateDto } from "@/types/dto";
import { CardFooter } from "../ui/CardFooter";
import { SegmentedControl } from "../ui/SegmentedControl";
import { ChargeGroupSection } from "./ChargeGroupSection";
import { ConvertedAmounts } from "./ConvertedAmounts";
import { DetailBody } from "./DetailBody";

interface MonthChargeListProps {
  occurrences: Occurrence[];
  /** USD→TWD rates for showing the approximate TWD of foreign charges, or null to omit it. */
  rates: ExchangeRateDto[] | null;
  order: ChargeOrder;
  onOrderChange: (order: ChargeOrder) => void;
}

/**
 * The month's charges, grouped by charge date or by category as picked at the top. Each group has a heading
 * with its subtotal, followed by one row per subscription; only dates or categories with charges are shown.
 * A footer holds the month's subtotal, in TWD when exchange rates are available.
 *
 * @param props.occurrences - The month's charges.
 * @param props.rates - The year's exchange rates.
 * @param props.order - The picked grouping.
 * @param props.onOrderChange - Called with the grouping the user picks.
 */
export function MonthChargeList({ occurrences, rates, order, onOrderChange }: MonthChargeListProps) {
  const groups = useMemo(() => chargeGroups(occurrences, order), [occurrences, order]);
  const totals = useMemo(() => sumByCurrency(occurrences), [occurrences]);
  const twdCents = useMemo(() => convertedTwdCents(occurrences, rates), [occurrences, rates]);

  if (groups.length === 0) {
    return (
      <DetailBody>
        <p className="py-3 text-sm text-ink-soft">這個月沒有扣款。</p>
      </DetailBody>
    );
  }

  return (
    <DetailBody
      footer={
        <CardFooter label="扣款小計">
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
      <div className="flex flex-col gap-5">
        <SegmentedControl
          labels={CHARGE_ORDER_LABELS}
          value={order}
          onChange={onOrderChange}
          aria-label="排序方式"
          className="self-end"
        />
        {groups.map((group) => (
          <ChargeGroupSection key={group.key} group={group} order={order} rates={rates} />
        ))}
      </div>
    </DetailBody>
  );
}
