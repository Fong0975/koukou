import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useMediaQuery } from "./useMediaQuery";

describe("useMediaQuery", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const tests: { name: string; supported: boolean; initial: boolean; next?: boolean; expected: boolean[] }[] = [
    { name: "is false without matchMedia", supported: false, initial: false, expected: [false, false] },
    { name: "reports a matching query", supported: true, initial: true, expected: [true, true] },
    { name: "follows changes", supported: true, initial: false, next: true, expected: [false, true] },
  ];

  for (const tt of tests) {
    it(tt.name, () => {
      let matches = tt.initial;
      const listeners = new Set<() => void>();
      vi.stubGlobal(
        "matchMedia",
        tt.supported
          ? () => ({
              get matches() {
                return matches;
              },
              addEventListener: (_: string, listener: () => void) => listeners.add(listener),
              removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
            })
          : undefined,
      );

      const { result, unmount } = renderHook(() => useMediaQuery("(min-width: 80rem)"));
      const before = result.current;
      if (tt.next !== undefined) {
        act(() => {
          matches = tt.next!;
          listeners.forEach((listener) => listener());
        });
      }

      expect([before, result.current]).toEqual(tt.expected);
      unmount();
      expect(listeners.size).toBe(0);
    });
  }
});
