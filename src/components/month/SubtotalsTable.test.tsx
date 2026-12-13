import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeOccurrence, makeSubscription } from "@/test/fixtures";
import type { ExchangeRateDto } from "@/types/dto";
import { SubtotalsTable, type SubtotalSection } from "./SubtotalsTable";

const netflix = makeSubscription({ id: 1, name: "Netflix", currency: "TWD", amount: "390.00" });
const spotify = makeSubscription({ id: 2, name: "Spotify", currency: "USD", amount: "15.49" });

const groups = [
  { key: 1, label: "音樂", icon: "🎵", totals: { USD: 1549 }, occurrences: [makeOccurrence(1, spotify)] },
  { key: 2, label: "影音串流", icon: null, totals: { TWD: 39000 }, occurrences: [makeOccurrence(1, netflix)] },
];

describe("SubtotalsTable", () => {
  const tests: {
    name: string;
    sections: SubtotalSection[];
    rates?: ExchangeRateDto[];
    /** Text of each row after the column headings. */
    expectedRows: string[];
    expectedPopups: number;
  }[] = [
    {
      name: "without rates lists each group with its icon and per-currency totals",
      sections: [{ key: "all", groups }],
      expectedRows: ["🎵 音樂US$ 15.49", "影音串流NT$ 390"],
      expectedPopups: 0,
    },
    {
      // 15.49 × 32 = 495.68 → 496.
      name: "with rates shows TWD, keeping what it was converted from in a popup",
      sections: [{ key: "all", groups }],
      rates: [{ date: "2026-01-01", rate: 32 }],
      expectedRows: ["🎵 音樂NT$ 496", "影音串流NT$ 390"],
      expectedPopups: 1,
    },
    {
      name: "heads each labelled section with its own row",
      sections: [
        { key: "card", label: "信用卡", groups: [groups[0]] },
        { key: "other", label: "其他", groups: [groups[1]] },
      ],
      expectedRows: ["信用卡", "🎵 音樂US$ 15.49", "其他", "影音串流NT$ 390"],
      expectedPopups: 0,
    },
  ];

  for (const tt of tests) {
    it(tt.name, () => {
      render(<SubtotalsTable title="依類型" columnLabel="類型" sections={tt.sections} rates={tt.rates ?? null} />);

      const table = screen.getByRole("table", { name: "依類型" });
      const [heading, ...rows] = within(table).getAllByRole("row");
      expect(heading.textContent).toBe("類型金額");
      expect(rows.map((row) => row.textContent)).toEqual(tt.expectedRows);
      expect(within(table).queryAllByRole("button", { name: /查看換算前金額$/ })).toHaveLength(tt.expectedPopups);
    });
  }
});
