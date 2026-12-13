"use client";

import { useCallback, useEffect, useRef, useState, type FocusEvent } from "react";
import { useDismiss } from "@/hooks/useDismiss";
import type { YearMonth } from "@/lib/date/calendarMonth";
import { ChevronDownIcon } from "../ui/Icons";
import { MonthPanel } from "./MonthPanel";

interface MonthPickerProps {
  /** Id of the heading, for labelling the section that shows the month. */
  titleId: string;
  /** The month being shown. */
  value: YearMonth;
  /** The current month in local time. */
  current: YearMonth;
  /** Receives the newly chosen month, or null to return to the current one. */
  onChange: (value: YearMonth | null) => void;
}

/**
 * Title of the visible month, which opens a panel to choose another one. The panel closes once a month is
 * chosen, on Escape, on a press outside or when focus moves elsewhere.
 *
 * @returns The heading with its panel.
 */
export function MonthPicker({ titleId, value, current, onChange }: MonthPickerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const selected = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  /** Closes the panel, handing focus back to the title if it was inside. */
  const close = useCallback(() => {
    if (ref.current?.contains(document.activeElement)) trigger.current?.focus();
    setOpen(false);
  }, []);
  useDismiss(ref, open, close);

  useEffect(() => {
    if (open) selected.current?.focus();
  }, [open]);

  const select = (next: YearMonth | null) => {
    onChange(next);
    close();
  };

  // A null target is ignored: iOS does not focus tapped buttons, so it would close the panel on any tap inside.
  const closeOnFocusLeave = (event: FocusEvent) => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  };

  return (
    <div ref={ref} className="relative" onBlur={closeOnFocusLeave}>
      <h2 id={titleId} className="font-num text-xl font-semibold">
        <button
          ref={trigger}
          type="button"
          className="touch-target flex min-w-[8em] items-center justify-center gap-1 rounded-full px-3 py-1 whitespace-nowrap tabular-nums hover:bg-white/70 aria-expanded:bg-white/70"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen((isOpen) => !isOpen)}
        >
          {value.year} 年 {value.month} 月
          <ChevronDownIcon />
        </button>
      </h2>
      {open && (
        <div role="dialog" aria-label="選擇月份" className="popup left-1/2 w-61 max-w-none -translate-x-1/2 text-sm">
          <MonthPanel
            value={value}
            current={current}
            selectedRef={selected}
            onYearChange={onChange}
            onSelect={select}
          />
        </div>
      )}
    </div>
  );
}
