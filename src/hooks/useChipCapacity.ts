"use client";

import { useEffect, useState, type RefObject } from "react";
import { chipCapacity } from "@/lib/date/chipLayout";

/**
 * Measures how many one-line chips fit in a calendar day, again whenever the table is resized or gains or
 * loses a week.
 *
 * @param tableRef - The calendar table; its day cells are the ones with an accessible name.
 * @param enabled - Whether the cells have a fixed height; otherwise they grow with their content.
 * @param weekCount - Weeks shown, which changes the cell height without resizing the table.
 * @returns The lines that fit, or null when disabled or not measured yet.
 */
export function useChipCapacity(
  tableRef: RefObject<HTMLTableElement | null>,
  enabled: boolean,
  weekCount: number,
): number | null {
  const [capacity, setCapacity] = useState<number | null>(null);

  useEffect(() => {
    const table = tableRef.current;
    if (!enabled || !table || typeof ResizeObserver === "undefined") return;

    // Observing also reports the current size, so no separate first measurement is needed.
    const observer = new ResizeObserver(() => {
      const height = table.querySelector<HTMLElement>("td[aria-label]")?.offsetHeight;
      if (height) setCapacity(chipCapacity(height));
    });
    observer.observe(table);
    return () => observer.disconnect();
  }, [tableRef, enabled, weekCount]);

  return enabled ? capacity : null;
}
