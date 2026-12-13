import { describe, expect, it } from "vitest";
import { chipCapacity, visibleChipCount } from "./chipLayout";

describe("chipCapacity", () => {
  const tests = [
    { name: "keeps one line for a cell too short for any chip", cellHeight: 20, expected: 1 },
    { name: "fits one line just under two", cellHeight: 73, expected: 1 },
    { name: "fits two lines", cellHeight: 74, expected: 2 },
    { name: "fits five lines in a tall cell", cellHeight: 146, expected: 5 },
  ] as const;

  for (const tt of tests) {
    it(tt.name, () => {
      expect(chipCapacity(tt.cellHeight)).toBe(tt.expected);
    });
  }
});

describe("visibleChipCount", () => {
  const tests = [
    { name: "lists everything under the default limit", total: 2, capacity: null, expected: 2 },
    { name: "caps a growing cell at three chips", total: 5, capacity: null, expected: 3 },
    { name: "lists every chip that fits", total: 5, capacity: 5, expected: 5 },
    { name: "leaves a line for +N when not all fit", total: 5, capacity: 3, expected: 2 },
    { name: "shows only +N in a one-line cell", total: 2, capacity: 1, expected: 0 },
  ] as const;

  for (const tt of tests) {
    it(tt.name, () => {
      expect(visibleChipCount(tt.total, tt.capacity)).toBe(tt.expected);
    });
  }
});
