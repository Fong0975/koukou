"use client";

import { shiftMonth, type YearMonth } from "@/lib/date/calendarMonth";
import { ChevronLeftIcon, ChevronRightIcon } from "../ui/Icons";
import { MonthPicker } from "./MonthPicker";

interface MonthToolbarProps {
  titleId: string;
  cursor: YearMonth;
  today: YearMonth;
  onChange: (next: YearMonth | null) => void;
}

/**
 * Centered month navigation: the visible month's title, which opens the month panel, between the previous
 * and next month buttons. It has no panel of its own: it is rendered inside the sticky header so both stay
 * in view together.
 */
export function MonthToolbar({ titleId, cursor, today, onChange }: MonthToolbarProps) {
  return (
    <div className="flex items-center justify-center gap-1 pt-1 pb-2">
      <button type="button" className="icon-btn" onClick={() => onChange(shiftMonth(cursor, -1))} aria-label="上個月">
        <ChevronLeftIcon />
      </button>
      <MonthPicker titleId={titleId} value={cursor} current={today} onChange={onChange} />
      <button type="button" className="icon-btn" onClick={() => onChange(shiftMonth(cursor, 1))} aria-label="下個月">
        <ChevronRightIcon />
      </button>
    </div>
  );
}
