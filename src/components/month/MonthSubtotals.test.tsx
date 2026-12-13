import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Occurrence } from "@/lib/billing/billingOccurrences";
import { makeOccurrence, makeSubscription } from "@/test/fixtures";
import type { ExchangeRateDto } from "@/types/dto";
import { MonthSubtotals } from "./MonthSubtotals";

const netflix = makeSubscription({ id: 1, name: "Netflix", currency: "TWD", amount: "390.00" });
const spotify = makeSubscription({ id: 2, name: "Spotify", currency: "USD", amount: "15.49" });
const mixedMonth = [makeOccurrence(1, netflix), makeOccurrence(1, spotify)];

describe("MonthSubtotals", () => {
  const tests: {
    name: string;
    occurrences: Occurrence[];
    rates?: ExchangeRateDto[];
    /** Names of the tables. */
    expectedTables: string[];
    /** Converted subtotals keeping their breakdown in a popup. */
    expectedPopups: number;
  }[] = [
    { name: "a month without charges says so", occurrences: [], expectedTables: [], expectedPopups: 0 },
    {
      name: "breaks the month down per category and payment method",
      occurrences: mixedMonth,
      expectedTables: ["依類型", "依扣款方式"],
      expectedPopups: 0,
    },
    {
      // Both subscriptions share the fixture's category and payment method, so each breakdown has one group.
      name: "with rates keeps what each subtotal was converted from in a popup",
      occurrences: mixedMonth,
      rates: [{ date: "2026-01-01", rate: 32 }],
      expectedTables: ["依類型", "依扣款方式"],
      expectedPopups: 2,
    },
  ];

  for (const tt of tests) {
    it(tt.name, () => {
      render(<MonthSubtotals occurrences={tt.occurrences} year={2026} month={10} rates={tt.rates ?? null} />);

      const tables = screen.queryAllByRole("table");
      expect(tables.map((table) => table.querySelector("caption")?.textContent)).toEqual(tt.expectedTables);
      expect(screen.queryAllByRole("button", { name: /查看換算前金額$/ })).toHaveLength(tt.expectedPopups);
      const description = screen.queryByText("2026 年 10 月扣款依類型與扣款方式分別加總，不含預扣。");
      expect(description === null).toBe(tt.occurrences.length === 0);
    });
  }
});
