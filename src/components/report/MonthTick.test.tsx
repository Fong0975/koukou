import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MonthTick } from "./MonthTick";

describe("MonthTick", () => {
  const tests = [
    { name: "labels a single-digit month", month: 5, expected: "5 月" },
    { name: "labels a double-digit month", month: 12, expected: "12 月" },
  ];

  for (const tt of tests) {
    it(tt.name, () => {
      const { container } = render(
        <svg>
          <MonthTick x={10} y={20} payload={{ value: tt.month }} />
        </svg>,
      );

      expect(container.querySelector("text")?.textContent).toBe(tt.expected);
      // The unit is dropped on narrow screens.
      expect(container.querySelector("tspan")).toHaveClass("max-sm:hidden");
    });
  }
});
