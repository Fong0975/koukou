import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { YearMonth } from "@/lib/date/calendarMonth";
import { MonthPanel } from "./MonthPanel";

const current = { year: 2026, month: 10 };

describe("MonthPanel", () => {
  const tests: {
    name: string;
    value: YearMonth;
    button?: string;
    expectedYearChange?: YearMonth;
    /** Undefined when nothing is selected; null is the jump back to the current month. */
    expectedSelect?: YearMonth | null;
    expectedResetDisabled: boolean;
  }[] = [
    {
      name: "marks the shown month and disables the reset on the current month",
      value: current,
      expectedResetDisabled: true,
    },
    {
      name: "choosing a month keeps the year",
      value: { year: 2026, month: 4 },
      button: "7 月",
      expectedSelect: { year: 2026, month: 7 },
      expectedResetDisabled: false,
    },
    {
      name: "previous year keeps the month",
      value: { year: 2026, month: 4 },
      button: "上一年",
      expectedYearChange: { year: 2025, month: 4 },
      expectedResetDisabled: false,
    },
    {
      name: "the year has no upper limit",
      value: { year: 2099, month: 4 },
      button: "下一年",
      expectedYearChange: { year: 2100, month: 4 },
      expectedResetDisabled: false,
    },
    {
      name: "jumps back to the current month with null",
      value: { year: 2026, month: 4 },
      button: "回到本月",
      expectedSelect: null,
      expectedResetDisabled: false,
    },
  ];

  for (const tt of tests) {
    it(tt.name, () => {
      const onYearChange = vi.fn();
      const onSelect = vi.fn();
      render(<MonthPanel value={tt.value} current={current} onYearChange={onYearChange} onSelect={onSelect} />);

      expect(screen.getByText(`${tt.value.year} 年`)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: `${tt.value.month} 月`, pressed: true })).toBeInTheDocument();
      const reset = screen.getByRole("button", { name: "回到本月" });
      if (tt.expectedResetDisabled) expect(reset).toBeDisabled();
      else expect(reset).toBeEnabled();

      if (tt.button) fireEvent.click(screen.getByRole("button", { name: tt.button }));

      if (tt.expectedYearChange) expect(onYearChange).toHaveBeenCalledWith(tt.expectedYearChange);
      else expect(onYearChange).not.toHaveBeenCalled();
      if (tt.expectedSelect !== undefined) expect(onSelect).toHaveBeenCalledWith(tt.expectedSelect);
      else expect(onSelect).not.toHaveBeenCalled();
    });
  }
});
