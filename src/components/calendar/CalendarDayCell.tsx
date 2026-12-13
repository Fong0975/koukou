import type { Occurrence } from "@/lib/billing/billingOccurrences";
import { cellLabel, dayChips } from "@/lib/date/calendarDay";
import type { ContractExpiry } from "@/lib/billing/contractExpiries";
import { visibleChipCount } from "@/lib/date/chipLayout";
import { CalendarChip } from "./CalendarChip";
import { DayEventSummary } from "./DayEventSummary";
import { HiddenChipsPopup } from "./HiddenChipsPopup";
import type { PopupAlign, PopupPlacement } from "../ui/HoverTapPopup";

interface CalendarDayCellProps {
  day: number;
  isToday: boolean;
  occurrences: Occurrence[];
  /** Contracts ending on this day. */
  expiries: ContractExpiry[];
  /** The month's formatted reserve total when this is the day that shows it, otherwise null. */
  reserveTotal?: string | null;
  /** Edge the narrow-screen popup lines up with. */
  popupAlign: PopupAlign;
  /** Side the "+N" popup opens on. */
  popupPlacement?: PopupPlacement;
  /** One-line chips that fit in the cell, or null when the cell grows with its content. */
  capacity?: number | null;
}

/**
 * One day of the billing calendar. From `sm` up it lists the contract expiries, reserve total and charges as
 * chips, collapsing those that do not fit into a "+N" chip that pops them up; narrow screens show dots with their counts instead, which pop up the names on hover or tap.
 *
 * @param props.day - Day of the month.
 * @param props.isToday - Highlights the date number.
 * @param props.occurrences - Charges falling on this day.
 * @param props.expiries - Contracts ending on this day.
 * @param props.reserveTotal - The month's formatted reserve total on the day that shows it, otherwise null.
 * @param props.popupAlign - Edge the narrow-screen popup lines up with.
 * @param props.popupPlacement - Side the "+N" popup opens on.
 * @param props.capacity - Lines of chips that fit, or null when the cell grows.
 */
export function CalendarDayCell({
  day,
  isToday,
  occurrences,
  expiries,
  reserveTotal = null,
  popupAlign,
  popupPlacement,
  capacity = null,
}: CalendarDayCellProps) {
  const chips = dayChips(occurrences, expiries, reserveTotal);
  const shown = visibleChipCount(chips.length, capacity);

  return (
    <td
      aria-label={cellLabel(day, isToday, occurrences, expiries, reserveTotal)}
      className="h-16 rounded-row bg-white/45 p-1 align-top sm:h-28 sm:p-2 xl:relative xl:h-auto xl:p-0"
    >
      {/* Out of the flow in the side-by-side layout, so the weeks share the height evenly whatever they hold. */}
      <div className="xl:absolute xl:inset-0 xl:p-1">
        <span
          className={`inline-grid size-6 place-items-center rounded-full font-num text-sm xl:size-5 ${
            isToday ? "bg-leaf-600 font-semibold text-white" : "text-ink"
          }`}
        >
          {day}
        </span>
        {chips.length > 0 && (
          <>
            <ul className="mt-1 hidden flex-col gap-1 sm:flex xl:mt-0.5">
              {chips.slice(0, shown).map((chip) => (
                <CalendarChip key={chip.key} chip={chip} />
              ))}
              {chips.length > shown && (
                <li>
                  <HiddenChipsPopup chips={chips.slice(shown)} align={popupAlign} placement={popupPlacement} />
                </li>
              )}
            </ul>
            <DayEventSummary
              day={day}
              occurrences={occurrences}
              expiries={expiries}
              reserveTotal={reserveTotal}
              align={popupAlign}
            />
          </>
        )}
      </div>
    </td>
  );
}
