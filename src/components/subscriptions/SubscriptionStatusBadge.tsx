import { formatSubscriptionStatus } from "@/lib/format/subscription";
import type { SubscriptionStatus } from "@/lib/billing/subscriptionStatus";

/**
 * Pill telling that a subscription is paused until a day or has ended.
 *
 * @param props.status - The subscription's status.
 */
export function SubscriptionStatusBadge({ status }: { status: SubscriptionStatus }) {
  const tone = status.kind === "paused" ? "badge-coin" : "badge-berry";
  return <span className={`badge shrink-0 ${tone}`}>{formatSubscriptionStatus(status)}</span>;
}
