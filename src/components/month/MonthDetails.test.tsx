import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ContractExpiry } from "@/lib/billing/contractExpiries";
import { makeOccurrence, makeSubscription } from "@/test/fixtures";
import { MonthDetails } from "./MonthDetails";

const netflix = makeSubscription({ id: 1, name: "Netflix" });
const expiry: ContractExpiry = { day: 5, date: "2026-10-05", subscription: netflix };
const openTab = (label: string) => fireEvent.click(screen.getByRole("tab", { name: new RegExp(`^${label}`) }));

describe("MonthDetails", () => {
  const tests: {
    name: string;
    expiries: ContractExpiry[];
    steps: () => void;
    expectedTabs: string[];
    expectedPanel: string;
  }[] = [
    {
      name: "opens on the charges, with the count of each tab",
      expiries: [],
      steps: () => {},
      expectedTabs: ["扣款 1", "小計", "預扣 0", "到期 0"],
      expectedPanel: "Netflix",
    },
    {
      name: "shows the subtotals",
      expiries: [],
      steps: () => openTab("小計"),
      expectedTabs: ["扣款 1", "小計", "預扣 0", "到期 0"],
      expectedPanel: "不含預扣",
    },
    {
      name: "shows the reserves",
      expiries: [],
      steps: () => openTab("預扣"),
      expectedTabs: ["扣款 1", "小計", "預扣 0", "到期 0"],
      expectedPanel: "這個月沒有需要預扣的項目。",
    },
    {
      name: "shows the expiries",
      expiries: [expiry],
      steps: () => openTab("到期"),
      expectedTabs: ["扣款 1", "小計", "預扣 0", "到期 1"],
      expectedPanel: "🎬 Netflix10/5（一）",
    },
    {
      name: "keeps the charge grouping across tabs",
      expiries: [],
      steps: () => {
        fireEvent.click(screen.getByRole("radio", { name: "分類" }));
        openTab("小計");
        openTab("扣款");
      },
      expectedTabs: ["扣款 1", "小計", "預扣 0", "到期 0"],
      expectedPanel: "日期分類🎬 影音串流",
    },
  ];

  for (const tt of tests) {
    it(tt.name, () => {
      render(
        <MonthDetails
          year={2026}
          month={10}
          occurrences={[makeOccurrence(1, netflix)]}
          reserves={[]}
          expiries={tt.expiries}
          rates={null}
        />,
      );

      tt.steps();

      expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual(tt.expectedTabs);
      expect(screen.getByRole("tabpanel")).toHaveTextContent(tt.expectedPanel);
    });
  }
});
