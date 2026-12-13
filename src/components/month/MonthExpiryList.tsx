import type { ContractExpiry } from "@/lib/billing/contractExpiries";
import { formatChargeDate } from "@/lib/format/date";
import { IconLabel } from "../ui/IconLabel";
import { DetailBody } from "./DetailBody";
import { DetailDescription } from "./DetailDescription";

/**
 * The contracts that end in the shown month, one row per subscription with its category icon, name
 * and end date. Without expiries it says so.
 *
 * @param props.expiries - The month's contract expiries, already in display order.
 */
export function MonthExpiryList({ expiries }: { expiries: ContractExpiry[] }) {
  return (
    <DetailBody>
      {expiries.length === 0 ? (
        <p className="py-3 text-sm text-ink-soft">這個月沒有到期的項目。</p>
      ) : (
        <>
          <DetailDescription>合約在本月到期的項目，到期日之後不再扣款</DetailDescription>
          <ul aria-label="到期項目" className="divided-list *:first:pt-0">
            {expiries.map(({ date, subscription }) => (
              <li key={subscription.id} className="py-3 text-sm">
                <p className="break-words">
                  <IconLabel icon={subscription.category.icon} label={subscription.name} />
                </p>
                <p className="text-xs text-ink-soft">{formatChargeDate(date)}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </DetailBody>
  );
}
