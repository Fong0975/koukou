import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { YearMonth } from "@/lib/date/calendarMonth";
import { MonthToolbar } from "./MonthToolbar";

describe("MonthToolbar", () => {
  const today = { year: 2026, month: 5 };
  const tests: { name: string; cursor: YearMonth; button: string; expected: YearMonth }[] = [
    {
      name: "previous month rolls back over the year",
      cursor: { year: 2026, month: 1 },
      button: "上個月",
      expected: { year: 2025, month: 12 },
    },
    {
      name: "next month rolls over the year",
      cursor: { year: 2026, month: 12 },
      button: "下個月",
      expected: { year: 2027, month: 1 },
    },
  ];

  for (const tt of tests) {
    it(tt.name, () => {
      const onChange = vi.fn();
      render(<MonthToolbar titleId="t" cursor={tt.cursor} today={today} onChange={onChange} />);

      expect(screen.getByRole("heading", { name: `${tt.cursor.year} 年 ${tt.cursor.month} 月` })).toHaveAttribute(
        "id",
        "t",
      );
      fireEvent.click(screen.getByRole("button", { name: tt.button }));

      expect(onChange).toHaveBeenCalledWith(tt.expected);
    });
  }
});
