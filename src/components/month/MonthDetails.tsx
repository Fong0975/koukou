"use client";

import { useId, useState } from "react";
import type { Reserve } from "@/lib/billing/amortization";
import type { Occurrence } from "@/lib/billing/billingOccurrences";
import type { ChargeOrder } from "@/lib/billing/chargeGroups";
import type { ContractExpiry } from "@/lib/billing/contractExpiries";
import type { ExchangeRateDto } from "@/types/dto";
import { Tabs, type TabItem } from "../ui/Tabs";
import { MonthChargeList } from "./MonthChargeList";
import { MonthExpiryList } from "./MonthExpiryList";
import { MonthReserveList } from "./MonthReserveList";
import { MonthSubtotals } from "./MonthSubtotals";

type DetailTab = "charges" | "subtotals" | "reserves" | "expiries";

interface MonthDetailsProps {
  year: number;
  /** The month's number, 1 to 12. */
  month: number;
  occurrences: Occurrence[];
  reserves: Reserve[];
  expiries: ContractExpiry[];
  /** The year's USD→TWD rates, or null to show amounts per currency. */
  rates: ExchangeRateDto[] | null;
}

/**
 * Tabbed panel of the month's charges, subtotals, reserves and contract expiries. The tabs show how many
 * entries they hold, and the expiry tab stands out when contracts end this month.
 *
 * @param props.year - The shown year.
 * @param props.month - The shown month.
 * @param props.occurrences - The month's charges.
 * @param props.reserves - The month's reserves.
 * @param props.expiries - The month's contract expiries.
 * @param props.rates - The year's exchange rates.
 */
export function MonthDetails({ year, month, occurrences, reserves, expiries, rates }: MonthDetailsProps) {
  const [tab, setTab] = useState<DetailTab>("charges");
  // Held here so the grouping survives switching tabs.
  const [order, setOrder] = useState<ChargeOrder>("date");
  const idPrefix = useId();

  const tabs: TabItem<DetailTab>[] = [
    { id: "charges", label: "扣款", count: occurrences.length },
    { id: "subtotals", label: "小計" },
    { id: "reserves", label: "預扣", count: reserves.length },
    { id: "expiries", label: "到期", count: expiries.length, alert: expiries.length > 0 },
  ];

  return (
    <section aria-label="本月明細" className="card flex flex-col gap-3 p-4 xl:min-h-0">
      <Tabs tabs={tabs} value={tab} onChange={setTab} idPrefix={idPrefix} aria-label="明細分類" />
      <div
        role="tabpanel"
        id={`${idPrefix}-${tab}-panel`}
        aria-labelledby={`${idPrefix}-${tab}-tab`}
        className="flex flex-col gap-3 xl:min-h-0 xl:flex-1"
      >
        {tab === "charges" && (
          <MonthChargeList occurrences={occurrences} rates={rates} order={order} onOrderChange={setOrder} />
        )}
        {tab === "subtotals" && <MonthSubtotals occurrences={occurrences} year={year} month={month} rates={rates} />}
        {tab === "reserves" && <MonthReserveList reserves={reserves} rates={rates} />}
        {tab === "expiries" && <MonthExpiryList expiries={expiries} />}
      </div>
    </section>
  );
}
