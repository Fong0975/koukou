import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { GroupShare } from "@/lib/billing/yearReport";
import { DistributionList } from "./DistributionList";

const music: GroupShare = { key: 1, label: "音樂", icon: "🎵", totals: { TWD: 25000 }, twdCents: 25000, share: 0.25 };
const video: GroupShare = {
  key: 2,
  label: "影音串流",
  icon: null,
  totals: { TWD: 75000 },
  twdCents: 75000,
  share: 0.75,
};

/** Nine TWD 100 groups, one more than the list shows. */
const nine: GroupShare[] = Array.from({ length: 9 }, (_, index) => ({
  key: index + 1,
  label: `類別 ${index + 1}`,
  icon: null,
  totals: { TWD: 10000 },
  twdCents: 10000,
  share: 1 / 9,
}));

describe("DistributionList", () => {
  const tests: {
    name: string;
    groups: GroupShare[];
    expectedItems: string[];
    expectedBars: number;
    expectedPending: boolean;
  }[] = [
    {
      name: "lists each group's total and share",
      groups: [music, video],
      expectedItems: ["🎵 音樂NT$ 25025%", "影音串流NT$ 75075%"],
      expectedBars: 2,
      expectedPending: false,
    },
    {
      name: "shows per-currency totals without shares while the rates load",
      groups: [
        { ...music, totals: { USD: 1549 }, twdCents: null, share: 0 },
        { ...video, share: 0 },
      ],
      expectedItems: ["🎵 音樂US$ 15.49", "影音串流NT$ 750"],
      expectedBars: 0,
      expectedPending: true,
    },
    {
      name: "merges groups beyond its limit into 其他",
      groups: nine,
      expectedItems: [...Array.from({ length: 7 }, (_, index) => `類別 ${index + 1}NT$ 10011%`), "其他NT$ 20022%"],
      expectedBars: 8,
      expectedPending: false,
    },
  ];

  for (const tt of tests) {
    it(tt.name, () => {
      render(<DistributionList title="依類型" groups={tt.groups} />);

      expect(screen.getByRole("heading", { name: "依類型" })).toBeInTheDocument();
      const list = screen.getByRole("list", { name: "依類型" });
      expect(
        within(list)
          .getAllByRole("listitem")
          .map((item) => item.textContent),
      ).toEqual(tt.expectedItems);
      expect(list.querySelectorAll("li > [aria-hidden]")).toHaveLength(tt.expectedBars);
      expect(screen.queryByText(/匯率載入中/) !== null).toBe(tt.expectedPending);
    });
  }
});
