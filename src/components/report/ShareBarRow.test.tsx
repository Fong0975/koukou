import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ShareBarRow } from "./ShareBarRow";

describe("ShareBarRow", () => {
  const tests: { name: string; share: number | null; barClassName?: string; expectedWidth: string | null }[] = [
    { name: "draws a bar as long as the share", share: 0.25, expectedWidth: "25%" },
    { name: "passes extra classes to the bar", share: 1, barClassName: "ml-7", expectedWidth: "100%" },
    { name: "draws no bar without a share", share: null, expectedWidth: null },
  ];

  for (const tt of tests) {
    it(tt.name, () => {
      render(
        <ul>
          <ShareBarRow label="音樂" value={<span>NT$ 250</span>} share={tt.share} barClassName={tt.barClassName} />
        </ul>,
      );

      const row = screen.getByRole("listitem");
      expect(row).toHaveTextContent("音樂NT$ 250");
      const bar = row.querySelector<HTMLElement>(":scope > [aria-hidden]");
      expect((bar?.firstElementChild as HTMLElement | undefined)?.style.width ?? null).toBe(tt.expectedWidth);
      if (tt.barClassName) expect(bar).toHaveClass(tt.barClassName);
    });
  }
});
