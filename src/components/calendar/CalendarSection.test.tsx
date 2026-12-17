import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LoadStatus } from "@/hooks/useApiResource";
import { makeSubscription } from "@/test/fixtures";
import { reserveDetailText } from "@/test/reserveDetail";
import type { ExchangeRateDto, SubscriptionDto } from "@/types/dto";

const { useYearRates } = vi.hoisted(() => ({ useYearRates: vi.fn() }));
vi.mock("@/hooks/useYearRates", () => ({ useYearRates }));

import { CalendarSection } from "./CalendarSection";

const netflix = makeSubscription({
  id: 1,
  name: "Netflix",
  schedules: [{ id: 10, cycle: "YEARLY", dayOfWeek: null, dayOfMonth: 5, month: 11 }],
});
const domain = makeSubscription({
  id: 2,
  name: "網域",
  amount: "1000.00",
  amortize: true,
  schedules: [{ id: 20, cycle: "YEARLY", dayOfWeek: null, dayOfMonth: 11, month: 10 }],
});
const spotify = makeSubscription({
  id: 3,
  name: "Spotify",
  currency: "USD",
  amount: "10.00",
  schedules: [{ id: 30, cycle: "MONTHLY", dayOfWeek: null, dayOfMonth: 1, month: null }],
});
const phone = makeSubscription({
  id: 4,
  name: "中華電信",
  amount: "599.00",
  contractEndDate: "2026-10-20",
  schedules: [{ id: 40, cycle: "MONTHLY", dayOfWeek: null, dayOfMonth: 25, month: null }],
});
const rates: ExchangeRateDto[] = [{ date: "2026-01-01", rate: 32 }];

const openTab = (label: string) => fireEvent.click(screen.getByRole("tab", { name: new RegExp(`^${label}`) }));
const panel = () => screen.getByRole("tabpanel");
/** The figure shown after a label of the overview or a footer. */
const figure = (label: string) => screen.getByText(label).nextElementSibling;

describe("CalendarSection", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 9, 16, 9, 0));
    useYearRates.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const tests: {
    name: string;
    status: LoadStatus;
    items: SubscriptionDto[];
    rates?: ExchangeRateDto[];
    act?: () => void;
    expectDom: () => void;
    expectedRetries?: number;
    expectedRateRequest?: [number | undefined, boolean];
  }[] = [
    {
      name: "first load shows a placeholder",
      status: "loading",
      items: [],
      expectDom: () => expect(screen.getByLabelText("讀取中")).toHaveAttribute("aria-busy", "true"),
    },
    {
      name: "a load error shows the reason and retries",
      status: "error",
      items: [],
      act: () => fireEvent.click(screen.getByRole("button", { name: "重新讀取" })),
      expectDom: () => expect(screen.getByRole("alert")).toHaveTextContent("連不上伺服器"),
      expectedRetries: 1,
    },
    {
      name: "opens on the current month",
      status: "ready",
      items: [netflix],
      expectDom: () => {
        expect(screen.getByRole("heading", { name: "2026 年 10 月" })).toBeInTheDocument();
        expect(screen.getByRole("cell", { name: "16 日（今天）" })).toBeInTheDocument();
        expect(figure("2026 年度總計")).toHaveTextContent("NT$ 390");
        expect(screen.getByRole("cell", { name: "5 日" })).toBeInTheDocument();
        expect(panel()).toHaveTextContent("這個月沒有扣款。");
        expect(screen.getByText("共 0 次扣款")).toBeInTheDocument();
        expect(figure("本月到期")).toHaveTextContent("0 項");
      },
      expectedRateRequest: [2026, false],
    },
    {
      name: "a year with foreign charges asks for rates and converts the totals",
      status: "ready",
      items: [netflix, spotify],
      rates,
      expectDom: () => {
        expect(panel()).toHaveTextContent("US$ 10.00≈ NT$ 320");
        expect(figure("本月總計")?.textContent).toBe("NT$ 320");
        expect(figure("2026 年度總計")?.textContent).toBe("NT$ 4,230");
        expect(figure("扣款小計")?.textContent).toBe("NT$ 320");
        const popups = (total: string) => screen.queryAllByRole("button", { name: `${total}，查看換算前金額` });
        // The headline, the date group and the charge subtotal, then the headline, the category and the payment method.
        expect(popups("NT$ 320")).toHaveLength(3);
        expect(popups("NT$ 4,230")).toHaveLength(1);
        openTab("小計");
        expect(popups("NT$ 320")).toHaveLength(3);
      },
      expectedRateRequest: [2026, true],
    },
    {
      name: "foreign charges stay per currency until rates arrive",
      status: "ready",
      items: [spotify],
      expectDom: () => {
        expect(panel()).not.toHaveTextContent("≈");
        expect(figure("本月總計")).toHaveTextContent("US$ 10.00");
      },
      expectedRateRequest: [2026, true],
    },
    {
      name: "an amortized yearly charge saves for next year from its charge month",
      status: "ready",
      items: [domain],
      expectDom: () => {
        expect(figure("本月總計")).toHaveTextContent("NT$ 1,000");
        expect(figure("本月預扣")).toHaveTextContent("NT$ 84");
        openTab("預扣");
        expect(screen.getByRole("list", { name: "本月預扣" })).toHaveTextContent(
          `🎬 網域NT$ 84${reserveDetailText("1/12", "2027/10/11")}`,
        );
        expect(figure("預留小計")).toHaveTextContent("NT$ 84");
      },
    },
    {
      name: "the month before an amortized charge saves for it",
      status: "ready",
      items: [domain],
      act: () => fireEvent.click(screen.getByRole("button", { name: "上個月" })),
      expectDom: () => {
        expect(screen.getByRole("heading", { name: "2026 年 9 月" })).toBeInTheDocument();
        openTab("預扣");
        expect(screen.getByRole("list", { name: "本月預扣" })).toHaveTextContent(
          reserveDetailText("12/12", "2026/10/11"),
        );
      },
    },
    {
      name: "a contract ending this month is marked and listed, and stops charging after it",
      status: "ready",
      items: [phone],
      expectDom: () => {
        expect(screen.getByRole("cell", { name: "20 日：到期：中華電信" })).toBeInTheDocument();
        expect(screen.getByRole("cell", { name: "25 日" })).toBeInTheDocument();
        expect(figure("本月到期")).toHaveTextContent("1 項");
        expect(panel()).toHaveTextContent("這個月沒有扣款。");
        openTab("到期");
        expect(screen.getByRole("list", { name: "到期項目" }).textContent).toBe("🎬 中華電信10/20（二）");
      },
    },
    {
      name: "reloading keeps showing the calendar",
      status: "loading",
      items: [netflix],
      expectDom: () => expect(screen.getByRole("heading", { name: "2026 年 10 月" })).toBeInTheDocument(),
    },
    {
      name: "moving to another month shows its charges",
      status: "ready",
      items: [netflix],
      act: () => fireEvent.click(screen.getByRole("button", { name: "下個月" })),
      expectDom: () => {
        expect(screen.getByRole("heading", { name: "2026 年 11 月" })).toBeInTheDocument();
        expect(screen.getByRole("cell", { name: "5 日：Netflix" })).toBeInTheDocument();
        expect(screen.queryByRole("cell", { name: /今天/ })).not.toBeInTheDocument();
        expect(panel()).toHaveTextContent("Netflix");
        // The month's and the year's counts, this being the only charge of the year.
        expect(screen.getAllByText("共 1 次扣款")).toHaveLength(2);
      },
    },
    {
      name: "jumping back returns to the current month",
      status: "ready",
      items: [netflix],
      act: () => {
        fireEvent.click(screen.getByRole("button", { name: "下個月" }));
        fireEvent.click(screen.getByRole("button", { name: "2026 年 11 月" }));
        fireEvent.click(screen.getByRole("button", { name: "回到本月" }));
      },
      expectDom: () => {
        expect(screen.getByRole("heading", { name: "2026 年 10 月" })).toBeInTheDocument();
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      },
    },
  ];

  for (const tt of tests) {
    it(tt.name, () => {
      const onRetry = vi.fn();
      useYearRates.mockReturnValue(tt.rates ?? null);
      render(<CalendarSection items={tt.items} status={tt.status} loadError="連不上伺服器" onRetry={onRetry} />);

      tt.act?.();

      tt.expectDom();
      expect(onRetry).toHaveBeenCalledTimes(tt.expectedRetries ?? 0);
      if (tt.expectedRateRequest) expect(useYearRates).toHaveBeenLastCalledWith(...tt.expectedRateRequest);
    });
  }
});
