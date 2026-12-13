import type { Currency } from "@/generated/prisma/enums";
import type { BillingScheduleDto } from "@/types/dto";
import { CURRENCY_PREFIX, CYCLE_LABELS, WEEKDAY_LABELS } from "../labels";
import type { SubscriptionStatus } from "../billing/subscriptionStatus";
import { formatFullDate } from "./date";

/**
 * Describes a billing rule in plain Chinese, e.g. "每月 15 日" or "每週三".
 *
 * @param schedule - The billing rule.
 * @returns A human-readable description.
 */
export function formatSchedule(
  schedule: Pick<BillingScheduleDto, "cycle" | "dayOfWeek" | "dayOfMonth" | "month">,
): string {
  const label = CYCLE_LABELS[schedule.cycle];
  switch (schedule.cycle) {
    case "DAILY":
      return label;
    case "WEEKLY":
      return `${label}${WEEKDAY_LABELS[schedule.dayOfWeek ?? 0]}`;
    case "MONTHLY":
      return `${label} ${schedule.dayOfMonth} 日`;
    case "YEARLY":
      return `${label} ${schedule.month} 月 ${schedule.dayOfMonth} 日`;
  }
}

/**
 * Lists days of a month in plain Chinese, e.g. "1、15 日".
 *
 * @param days - Days of the month, already in display order.
 * @returns The joined days with the "日" suffix.
 */
export function formatDays(days: number[]): string {
  return `${days.join("、")} 日`;
}

/**
 * Describes why a subscription does not charge, e.g. "暫停中・至 2026/04/30" or "已到期・2026/06/30".
 *
 * @param status - The subscription's status.
 */
export function formatSubscriptionStatus(status: SubscriptionStatus): string {
  return status.kind === "paused"
    ? `暫停中・至 ${formatFullDate(status.until)}`
    : `已到期・${formatFullDate(status.endDate)}`;
}

/**
 * Formats a monthly reserve, which is always a whole currency unit, without cents, e.g. "US$ 9".
 *
 * @param currency - The currency.
 * @param reserveCents - The rounded-up reserve in cents.
 */
export function formatReserve(currency: Currency, reserveCents: number): string {
  return `${CURRENCY_PREFIX[currency]} ${(reserveCents / 100).toLocaleString("en-US")}`;
}
