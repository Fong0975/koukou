import type { Chip } from "@/lib/date/calendarDay";

/**
 * One chip of a calendar day: its name, and its amount on a second line, or on the same line in the
 * side-by-side layout, where a long name is truncated.
 *
 * @param props.chip - The charge, contract expiry or reserve total.
 */
export function CalendarChip({ chip }: { chip: Chip }) {
  return (
    <li title={chip.title} className={`cal-chip cal-chip-${chip.variant}`}>
      <span className="xl:min-w-0 xl:truncate">
        {chip.icon && <span aria-hidden="true">{chip.icon} </span>}
        {chip.label}
      </span>
      {chip.amount && <span className="self-end font-num tabular-nums xl:shrink-0">{chip.amount}</span>}
    </li>
  );
}
