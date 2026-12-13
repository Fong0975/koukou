import type { RankedSubscription } from "@/lib/billing/yearReport";
import { ConvertedAmounts } from "../month/ConvertedAmounts";
import { IconLabel } from "../ui/IconLabel";
import { ShareBarRow } from "./ShareBarRow";

/**
 * Subscriptions ranked by what they charged over the year, each with its category, charge count, total and a
 * bar relative to the most expensive one.
 *
 * @param props.ranking - The ranked subscriptions, most expensive first.
 */
export function SubscriptionRanking({ ranking }: { ranking: RankedSubscription[] }) {
  return (
    <ol aria-label="項目排行" className="flex flex-col gap-3">
      {ranking.map(({ subscription, count, totals, twdCents, share }, index) => (
        <ShareBarRow
          key={subscription.id}
          label={
            <>
              <span className="mr-2 inline-block w-5 font-num text-ink-soft tabular-nums">{index + 1}</span>
              {subscription.name}
              <span className="ml-2 text-xs text-ink-soft">
                <IconLabel icon={subscription.category.icon} label={subscription.category.name} />・{count} 次
              </span>
            </>
          }
          value={<ConvertedAmounts totals={totals} twdCents={twdCents} layout="popup" />}
          share={share}
          barClassName="ml-7"
        />
      ))}
    </ol>
  );
}
