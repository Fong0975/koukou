import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { YearMonth } from "@/lib/date/calendarMonth";
import { MonthPicker } from "./MonthPicker";

const current = { year: 2026, month: 10 };
const value = { year: 2026, month: 4 };

const title = () => screen.getByRole("button", { name: "2026 年 4 月" });
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("MonthPicker", () => {
  const tests: {
    name: string;
    act: () => void;
    expectedOpen: boolean;
    expectedFocus?: () => HTMLElement;
    /** Undefined when nothing changes; null is the jump back to the current month. */
    expectedChange?: YearMonth | null;
  }[] = [
    {
      name: "opening focuses the shown month",
      act: () => {},
      expectedOpen: true,
      expectedFocus: () => screen.getByRole("button", { name: "4 月" }),
    },
    {
      name: "pressing the title again closes the panel",
      act: () => fireEvent.click(title()),
      expectedOpen: false,
    },
    {
      name: "choosing a month closes the panel and returns focus",
      act: () => click("7 月"),
      expectedOpen: false,
      expectedFocus: title,
      expectedChange: { year: 2026, month: 7 },
    },
    {
      name: "jumping back closes the panel",
      act: () => click("回到本月"),
      expectedOpen: false,
      expectedChange: null,
    },
    {
      name: "changing the year keeps the panel open",
      act: () => click("下一年"),
      expectedOpen: true,
      expectedChange: { year: 2027, month: 4 },
    },
    {
      name: "Escape closes the panel and returns focus",
      act: () => fireEvent.keyDown(document, { key: "Escape" }),
      expectedOpen: false,
      expectedFocus: title,
    },
    {
      name: "a press outside closes the panel",
      act: () => fireEvent.pointerDown(document.body),
      expectedOpen: false,
    },
    {
      name: "moving focus elsewhere closes the panel",
      act: () => fireEvent.focusOut(title(), { relatedTarget: document.body }),
      expectedOpen: false,
    },
    {
      name: "losing focus to nothing keeps the panel open",
      act: () => fireEvent.focusOut(title(), { relatedTarget: null }),
      expectedOpen: true,
    },
  ];

  for (const tt of tests) {
    it(tt.name, () => {
      const onChange = vi.fn();
      render(<MonthPicker titleId="t" value={value} current={current} onChange={onChange} />);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

      fireEvent.click(title());
      tt.act();

      if (tt.expectedOpen) expect(screen.getByRole("dialog", { name: "選擇月份" })).toBeInTheDocument();
      else expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(title()).toHaveAttribute("aria-expanded", String(tt.expectedOpen));
      if (tt.expectedFocus) expect(tt.expectedFocus()).toHaveFocus();
      if (tt.expectedChange !== undefined) expect(onChange).toHaveBeenCalledWith(tt.expectedChange);
      else expect(onChange).not.toHaveBeenCalled();
    });
  }
});
