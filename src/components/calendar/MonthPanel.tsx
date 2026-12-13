import type { Ref } from "react";
import { shiftMonth, type YearMonth } from "@/lib/date/calendarMonth";
import { ChevronLeftIcon, ChevronRightIcon } from "../ui/Icons";

interface MonthPanelProps {
  /** The month being shown. */
  value: YearMonth;
  /** The current month in local time. */
  current: YearMonth;
  /** Set on the button of the shown month, so the opener can focus it. */
  selectedRef?: Ref<HTMLButtonElement>;
  /** Receives the same month of the previous or next year. */
  onYearChange: (value: YearMonth) => void;
  /** Receives the chosen month, or null to return to the current one. */
  onSelect: (value: YearMonth | null) => void;
}

const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);

/**
 * Contents of the month selection panel: a year stepper without limits, the twelve months of the shown year
 * and a button that jumps back to the current month.
 *
 * @returns The panel's contents.
 */
export function MonthPanel({ value, current, selectedRef, onYearChange, onSelect }: MonthPanelProps) {
  const isCurrentMonth = value.year === current.year && value.month === current.month;

  return (
    <>
      <div className="flex items-center justify-between">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onYearChange(shiftMonth(value, -12))}
          aria-label="上一年"
        >
          <ChevronLeftIcon />
        </button>
        <span className="font-num text-base font-semibold" aria-live="polite">
          {value.year} 年
        </span>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onYearChange(shiftMonth(value, 12))}
          aria-label="下一年"
        >
          <ChevronRightIcon />
        </button>
      </div>
      <div className="mt-2 grid grid-cols-4 gap-1">
        {MONTHS.map((month) => {
          const selected = month === value.month;
          const isToday = value.year === current.year && month === current.month;
          return (
            <button
              key={month}
              ref={selected ? selectedRef : undefined}
              type="button"
              className={`h-9 rounded-control pointer-coarse:h-11 ${
                selected
                  ? "bg-leaf-600 text-white"
                  : `hover:bg-raised ${isToday ? "ring-1 ring-leaf-600 ring-inset" : ""}`
              }`}
              aria-pressed={selected}
              aria-current={isToday ? "date" : undefined}
              onClick={() => onSelect({ year: value.year, month })}
            >
              {month} 月
            </button>
          );
        })}
      </div>
      <div className="mt-2 border-t border-line pt-2">
        <button type="button" className="btn btn-ghost w-full" onClick={() => onSelect(null)} disabled={isCurrentMonth}>
          回到本月
        </button>
      </div>
    </>
  );
}
