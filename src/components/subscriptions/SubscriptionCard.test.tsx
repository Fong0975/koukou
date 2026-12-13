import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { SubscriptionStatus } from "@/lib/billing/subscriptionStatus";
import { makeSubscription } from "@/test/fixtures";
import type { SubscriptionDto } from "@/types/dto";
import { SubscriptionCard } from "./SubscriptionCard";

const item = makeSubscription({
  schedules: [
    { id: 10, cycle: "MONTHLY", dayOfWeek: null, dayOfMonth: 1, month: null },
    { id: 11, cycle: "MONTHLY", dayOfWeek: null, dayOfMonth: 15, month: null },
  ],
});

describe("SubscriptionCard", () => {
  const tests: {
    name: string;
    item: SubscriptionDto;
    texts: string[];
    absentTexts?: string[];
    schedules: string[];
    /** Whether LINE reminders go out; defaults to true. */
    remindersActive?: boolean;
    /** Accessible name of the reminder bell, or undefined when there should be none. */
    bell?: string;
    status?: SubscriptionStatus;
    showCategory?: boolean;
  }[] = [
    {
      name: "renders name, amount, schedules and card",
      item,
      texts: ["Netflix", "NT$", "390", "信用卡", "國泰 CUBE"],
      schedules: ["每月 1 日", "每月 15 日"],
    },
    {
      name: "renders USD with cents, bank account and note",
      item: {
        ...item,
        currency: "USD",
        amount: "15.49",
        note: "家庭方案",
        paymentMethod: { id: 4, type: "BANK_ACCOUNT", name: "台新 Richart", note: null, sortOrder: 10 },
        schedules: [{ id: 12, cycle: "YEARLY", dayOfWeek: null, dayOfMonth: 1, month: 3 }],
      },
      texts: ["US$", "15.49", "帳戶扣款", "台新 Richart", "家庭方案"],
      absentTexts: ["NT$"],
      schedules: ["每年 3 月 1 日"],
    },
    {
      name: "renders the contract end date",
      item: { ...item, contractEndDate: "2099-12-31" },
      texts: ["2099/12/31"],
      schedules: ["每月 1 日", "每月 15 日"],
    },
    {
      name: "leaves out the contract note without an end date",
      item,
      texts: ["Netflix"],
      absentTexts: ["到期"],
      schedules: ["每月 1 日", "每月 15 日"],
    },
    {
      // The category is shown by the list's group heading instead.
      name: "leaves out the category",
      item,
      texts: ["Netflix"],
      absentTexts: ["影音串流", "🎬"],
      schedules: ["每月 1 日", "每月 15 日"],
    },
    {
      name: "shows the category when asked",
      item,
      showCategory: true,
      texts: ["影音串流"],
      schedules: ["每月 1 日", "每月 15 日"],
    },
    {
      name: "labels a paused subscription",
      item,
      status: { kind: "paused", until: "2026-04-30" },
      texts: ["暫停中・至 2026/04/30"],
      schedules: ["每月 1 日", "每月 15 日"],
    },
    {
      name: "labels an ended subscription without repeating its end date note",
      item: { ...item, contractEndDate: "2026-06-30" },
      status: { kind: "ended", endDate: "2026-06-30" },
      texts: ["已到期・2026/06/30"],
      absentTexts: ["暫停中", "2026/06/30"],
      schedules: ["每月 1 日", "每月 15 日"],
    },
    {
      name: "shows a bell describing the reminders",
      item: {
        ...item,
        contractEndDate: "2099-12-31",
        reminders: { chargeDaysBefore: [0, 3], expiryDaysBefore: [7] },
      },
      texts: ["Netflix"],
      schedules: ["每月 1 日", "每月 15 日"],
      bell: "LINE 提醒：扣款當日、扣款前 3 天、到期前 7 天",
    },
    {
      name: "hides the bell while LINE reminders are off",
      item: { ...item, reminders: { chargeDaysBefore: [0], expiryDaysBefore: [] } },
      remindersActive: false,
      texts: ["Netflix"],
      schedules: ["每月 1 日", "每月 15 日"],
    },
  ];

  for (const tt of tests) {
    it(tt.name, () => {
      render(
        <SubscriptionCard
          item={tt.item}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
          remindersActive={tt.remindersActive ?? true}
          status={tt.status}
          showCategory={tt.showCategory}
        />,
      );

      for (const text of tt.texts) expect(screen.getByText(text)).toBeInTheDocument();
      for (const text of tt.absentTexts ?? []) expect(screen.queryByText(text)).not.toBeInTheDocument();
      const list = screen.getByRole("list", { name: "扣款日" });
      expect(
        within(list)
          .getAllByRole("listitem")
          .map((li) => li.textContent),
      ).toEqual(tt.schedules);
      for (const li of within(list).getAllByRole("listitem")) {
        expect(li).toHaveClass(tt.status ? "badge-muted" : "badge-coin");
      }
      expect(list.nextElementSibling).toHaveTextContent(tt.item.paymentMethod.name);
      if (tt.bell) {
        expect(screen.getByRole("img", { name: tt.bell })).toHaveAttribute("title", tt.bell);
      } else {
        expect(screen.queryByRole("img", { name: /LINE 提醒/ })).not.toBeInTheDocument();
      }
      const article = screen.getByRole("article", { name: tt.item.name });
      if (tt.status) expect(article).toHaveClass("bg-ink-soft/10");
      else expect(article).not.toHaveClass("bg-ink-soft/10");
    });
  }

  const actionTests = [
    { name: "edit button calls onEdit", label: "編輯「Netflix」", handler: "onEdit" },
    { name: "delete button calls onDelete", label: "刪除「Netflix」", handler: "onDelete" },
  ] as const;

  for (const tt of actionTests) {
    it(tt.name, () => {
      const handlers = { onEdit: vi.fn(), onDelete: vi.fn() };
      render(<SubscriptionCard item={item} {...handlers} remindersActive />);

      fireEvent.click(screen.getByRole("button", { name: tt.label }));

      expect(handlers[tt.handler]).toHaveBeenCalledWith(item);
      const other = tt.handler === "onEdit" ? handlers.onDelete : handlers.onEdit;
      expect(other).not.toHaveBeenCalled();
    });
  }
});
