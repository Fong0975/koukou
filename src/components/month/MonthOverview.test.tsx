import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Reserve } from "@/lib/billing/amortization";
import type { Occurrence } from "@/lib/billing/billingOccurrences";
import type { CurrencyTotals } from "@/lib/billing/money";
import { makeOccurrence, makeSubscription } from "@/test/fixtures";
import type { ExchangeRateDto } from "@/types/dto";
import { MonthOverview } from "./MonthOverview";

const netflix = makeSubscription({ id: 1, name: "Netflix", currency: "TWD", amount: "390.00" });
const spotify = makeSubscription({ id: 2, name: "Spotify", currency: "USD", amount: "15.49" });
const mixedMonth = [makeOccurrence(1, netflix), makeOccurrence(1, spotify)];
const reserve: Reserve = {
  key: "1",
  subscription: netflix,
  chargeDate: { year: 2026, month: 10, day: 11 },
  installment: 3,
  reserveCents: 8400,
  averageCents: 100000 / 12,
};

describe("MonthOverview", () => {
  const tests: {
    name: string;
    occurrences: Occurrence[];
    reserves: Reserve[];
    expiryCount: number;
    yearCount: number;
    yearTotal: CurrencyTotals;
    yearTwdCents?: number;
    rates?: ExchangeRateDto[];
    /** Month total, year total, reserve and expiries. */
    expectedFigures: string[];
    expectedPopups: number;
  }[] = [
    {
      name: "an empty month shows zeros",
      occurrences: [],
      reserves: [],
      expiryCount: 0,
      yearCount: 0,
      yearTotal: {},
      expectedFigures: ["NT$ 0", "NT$ 0", "NT$ 0", "0 項"],
      expectedPopups: 0,
    },
    {
      name: "without rates lists each currency",
      occurrences: mixedMonth,
      reserves: [reserve],
      expiryCount: 2,
      yearCount: 36,
      yearTotal: { TWD: 936000, USD: 18588 },
      expectedFigures: ["NT$ 390US$ 15.49", "NT$ 9,360US$ 185.88", "NT$ 84", "2 項"],
      expectedPopups: 0,
    },
    {
      // 15.49 × 32 = 495.68 → 496; 390 + 496 = 886.
      name: "with rates shows TWD totals with their breakdowns in popups",
      occurrences: mixedMonth,
      reserves: [],
      expiryCount: 0,
      yearCount: 36,
      yearTotal: { TWD: 936000, USD: 18588 },
      yearTwdCents: 1530800,
      rates: [{ date: "2026-01-01", rate: 32 }],
      expectedFigures: ["NT$ 886", "NT$ 15,308", "NT$ 0", "0 項"],
      expectedPopups: 2,
    },
  ];

  for (const tt of tests) {
    it(tt.name, () => {
      render(
        <MonthOverview
          occurrences={tt.occurrences}
          reserves={tt.reserves}
          expiryCount={tt.expiryCount}
          year={2026}
          yearCount={tt.yearCount}
          yearTotal={tt.yearTotal}
          yearTwdCents={tt.yearTwdCents ?? null}
          rates={tt.rates ?? null}
        />,
      );

      const labels = ["本月總計", "2026 年度總計", "本月預扣", "本月到期"];
      expect(labels.map((label) => screen.getByText(label).nextElementSibling?.textContent)).toEqual(
        tt.expectedFigures,
      );
      expect(
        ["本月總計", "2026 年度總計"].map(
          (label) => screen.getByText(label).nextElementSibling?.nextElementSibling?.textContent,
        ),
      ).toEqual([`共 ${tt.occurrences.length} 次扣款`, `共 ${tt.yearCount} 次扣款`]);
      expect(screen.queryAllByRole("button", { name: /查看換算前金額$/ })).toHaveLength(tt.expectedPopups);
      expect(screen.getByText(`${tt.expiryCount} 項`).classList.contains("text-berry")).toBe(tt.expiryCount > 0);
    });
  }
});
