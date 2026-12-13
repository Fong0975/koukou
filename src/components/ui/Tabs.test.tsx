import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Tabs } from "./Tabs";

const TABS = [
  { id: "a", label: "扣款", count: 3 },
  { id: "b", label: "小計" },
  { id: "c", label: "到期", count: 1, alert: true },
] as const;

describe("Tabs", () => {
  const tests: { name: string; click?: string; key?: string; expectedChange?: string }[] = [
    { name: "marks the selected tab and shows the counts" },
    { name: "clicking a tab picks it", click: "小計", expectedChange: "b" },
    { name: "the right arrow picks the next tab", key: "ArrowRight", expectedChange: "b" },
    { name: "the left arrow wraps to the last tab", key: "ArrowLeft", expectedChange: "c" },
    { name: "other keys pick nothing", key: "a" },
  ];

  for (const tt of tests) {
    it(tt.name, () => {
      const onChange = vi.fn();
      render(<Tabs tabs={[...TABS]} value="a" onChange={onChange} idPrefix="x" aria-label="明細" />);

      expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual(["扣款 3", "小計", "到期 1"]);
      const selected = screen.getByRole("tab", { selected: true });
      expect(selected).toHaveAttribute("aria-controls", "x-a-panel");

      if (tt.click) fireEvent.click(screen.getByRole("tab", { name: tt.click }));
      if (tt.key) fireEvent.keyDown(selected, { key: tt.key });

      if (tt.expectedChange) expect(onChange).toHaveBeenCalledWith(tt.expectedChange);
      else expect(onChange).not.toHaveBeenCalled();
    });
  }
});
