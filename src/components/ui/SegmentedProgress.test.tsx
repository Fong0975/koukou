import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SegmentedProgress } from "./SegmentedProgress";

describe("SegmentedProgress", () => {
  const tests = [
    { name: "nothing filled yet", value: 0, total: 12 },
    { name: "partly filled", value: 3, total: 12 },
    { name: "full", value: 12, total: 12 },
  ];

  for (const tt of tests) {
    it(tt.name, () => {
      const { container } = render(<SegmentedProgress value={tt.value} total={tt.total} />);

      expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
      expect(container.querySelectorAll("span")).toHaveLength(tt.total);
      expect(container.querySelectorAll("span.bg-leaf-600")).toHaveLength(tt.value);
    });
  }
});
