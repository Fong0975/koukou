// @vitest-environment node
import { describe, expect, it } from "vitest";
import { formatDays, formatReserve, formatSchedule, formatSubscriptionStatus } from "./subscription";

describe("formatSchedule", () => {
  const tests = [
    { name: "daily", schedule: { cycle: "DAILY", dayOfWeek: null, dayOfMonth: null, month: null }, expected: "每天" },
    {
      name: "weekly Sunday",
      schedule: { cycle: "WEEKLY", dayOfWeek: 0, dayOfMonth: null, month: null },
      expected: "每週日",
    },
    {
      name: "weekly Wednesday",
      schedule: { cycle: "WEEKLY", dayOfWeek: 3, dayOfMonth: null, month: null },
      expected: "每週三",
    },
    {
      name: "monthly",
      schedule: { cycle: "MONTHLY", dayOfWeek: null, dayOfMonth: 15, month: null },
      expected: "每月 15 日",
    },
    {
      name: "yearly",
      schedule: { cycle: "YEARLY", dayOfWeek: null, dayOfMonth: 1, month: 3 },
      expected: "每年 3 月 1 日",
    },
  ] as const;

  for (const tt of tests) {
    it(tt.name, () => {
      expect(formatSchedule(tt.schedule)).toBe(tt.expected);
    });
  }
});

describe("formatDays", () => {
  const tests = [
    { name: "single day", days: [5], expected: "5 日" },
    { name: "several days", days: [1, 15, 28], expected: "1、15、28 日" },
  ];

  for (const tt of tests) {
    it(tt.name, () => {
      expect(formatDays(tt.days)).toBe(tt.expected);
    });
  }
});

describe("formatSubscriptionStatus", () => {
  const tests = [
    { name: "paused until a day", status: { kind: "paused", until: "2026-04-30" }, expected: "暫停中・至 2026/04/30" },
    { name: "ended on a day", status: { kind: "ended", endDate: "2026-06-30" }, expected: "已到期・2026/06/30" },
  ] as const;

  for (const tt of tests) {
    it(tt.name, () => {
      expect(formatSubscriptionStatus(tt.status)).toBe(tt.expected);
    });
  }
});

describe("formatReserve", () => {
  const tests = [
    { name: "TWD", currency: "TWD", reserveCents: 8400, expected: "NT$ 84" },
    { name: "groups thousands", currency: "TWD", reserveCents: 125000, expected: "NT$ 1,250" },
    { name: "USD shows a whole amount without cents", currency: "USD", reserveCents: 900, expected: "US$ 9" },
  ] as const;

  for (const tt of tests) {
    it(tt.name, () => {
      expect(formatReserve(tt.currency, tt.reserveCents)).toEqual(tt.expected);
    });
  }
});
