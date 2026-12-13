import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useChipCapacity } from "./useChipCapacity";

/** A table with one day cell of the given height. */
function makeTable(cellHeight: number): HTMLTableElement {
  const table = document.createElement("table");
  table.innerHTML = '<tbody><tr><td></td><td aria-label="1 日"></td></tr></tbody>';
  Object.defineProperty(table.querySelector("td[aria-label]"), "offsetHeight", { value: cellHeight });
  return table;
}

describe("useChipCapacity", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const tests: { name: string; enabled: boolean; observed: boolean; cellHeight: number; expected: number | null }[] = [
    { name: "measures the day cell", enabled: true, observed: true, cellHeight: 98, expected: 3 },
    { name: "is null while disabled", enabled: false, observed: true, cellHeight: 84, expected: null },
    { name: "is null without ResizeObserver", enabled: true, observed: false, cellHeight: 84, expected: null },
    { name: "is null for an unlaid-out cell", enabled: true, observed: true, cellHeight: 0, expected: null },
  ];

  for (const tt of tests) {
    it(tt.name, () => {
      let notify: () => void = () => {};
      vi.stubGlobal(
        "ResizeObserver",
        tt.observed
          ? class {
              constructor(callback: () => void) {
                notify = callback;
              }
              observe() {}
              disconnect() {}
            }
          : undefined,
      );
      const ref = { current: makeTable(tt.cellHeight) };

      const { result } = renderHook(() => useChipCapacity(ref, tt.enabled, 5));
      act(() => notify());

      expect(result.current).toBe(tt.expected);
    });
  }
});
