import { useMemo } from "react";
import type { Occurrence } from "@/lib/billing/billingOccurrences";
import { buildMonthGrid, groupByDay, type CalendarDate, type YearMonth } from "@/lib/date/calendarMonth";
import type { ContractExpiry } from "@/lib/billing/contractExpiries";
import { WEEKDAY_LABELS } from "@/lib/labels";
import { CalendarDayCell } from "./CalendarDayCell";
import type { PopupAlign } from "../ui/HoverTapPopup";

interface BillingCalendarProps {
  month: YearMonth;
  today: CalendarDate;
  occurrences: Occurrence[];
  expiries: ContractExpiry[];
  /** The month's formatted reserve total, shown on the 1st; null or omitted for none. */
  reserveTotal?: string | null;
}

/**
 * Lines a day's popup up with the cell edge nearest the calendar's side, so it does not run off screen.
 *
 * @param column - Weekday column, 0 (Sunday) to 6 (Saturday).
 */
function popupAlign(column: number): PopupAlign {
  if (column < 2) return "start";
  return column > 4 ? "end" : "center";
}

/**
 * Sunday-first month table marking each day's charges and contract expiries, and the month's reserve total on
 * the 1st, like a wall calendar.
 *
 * @param props.month - The month to show.
 * @param props.today - Today's date, highlighted when it falls in this month.
 * @param props.occurrences - The month's charges.
 * @param props.expiries - The month's contract expiries.
 * @param props.reserveTotal - The month's formatted reserve total, or null.
 */
export function BillingCalendar({ month, today, occurrences, expiries, reserveTotal = null }: BillingCalendarProps) {
  const byDay = useMemo(() => groupByDay(occurrences), [occurrences]);
  const expiriesOnDay = useMemo(() => groupByDay(expiries), [expiries]);
  const weeks = useMemo(() => buildMonthGrid(month), [month]);
  const todayDay = today.year === month.year && today.month === month.month ? today.day : null;

  return (
    <table className="w-full table-fixed border-separate border-spacing-1">
      <caption className="sr-only">
        {month.year} 年 {month.month} 月扣款行事曆
      </caption>
      <thead>
        <tr>
          {WEEKDAY_LABELS.map((label) => (
            <th
              key={label}
              scope="col"
              className="relative py-1.5 text-sm font-normal text-ink-soft after:absolute after:-inset-x-0.5 after:bottom-0 after:h-px after:bg-leaf-500/20"
            >
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week, row) => (
          <tr key={row}>
            {week.map((day, column) =>
              day === null ? (
                <td key={column} />
              ) : (
                <CalendarDayCell
                  key={column}
                  day={day}
                  isToday={day === todayDay}
                  occurrences={byDay.get(day) ?? []}
                  expiries={expiriesOnDay.get(day) ?? []}
                  reserveTotal={day === 1 ? reserveTotal : null}
                  popupAlign={popupAlign(column)}
                />
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
