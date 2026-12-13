"use client";

import { memo, useId, useMemo } from "react";
import { createPortal } from "react-dom";
import { useMonthCursor } from "@/hooks/useMonthCursor";
import { useMonthData } from "@/hooks/useMonthData";
import type { LoadStatus } from "@/hooks/useApiResource";
import { reserveTotalText } from "@/lib/billing/reserveTotal";
import type { SubscriptionDto } from "@/types/dto";
import { BillingCalendar } from "./BillingCalendar";
import { LoadErrorNotice } from "../ui/LoadErrorNotice";
import { MonthDetails } from "../month/MonthDetails";
import { MonthOverview } from "../month/MonthOverview";
import { MonthToolbar } from "./MonthToolbar";

interface CalendarSectionProps {
  items: SubscriptionDto[];
  status: LoadStatus;
  loadError: string | null;
  onRetry: () => void;
  /**
   * Element inside the sticky header that the month bar is rendered into. While it is null the bar is
   * rendered inline above the calendar instead.
   */
  toolbarSlot?: HTMLElement | null;
}

/**
 * Home screen calendar: month navigation, the month's key figures, its charges and contract expiries on a
 * calendar and a tabbed panel of details beside it (below it on narrower screens), plus loading and error
 * states. Memoized, since the home screen re-renders whenever one of its dialogs opens or closes.
 */
export const CalendarSection = memo(function CalendarSection({
  items,
  status,
  loadError,
  onRetry,
  toolbarSlot,
}: CalendarSectionProps) {
  const { today, cursor, setCursor } = useMonthCursor();
  const titleId = useId();
  const { occurrences, reserves, expiries, yearCount, yearTotal, yearTwdCents, rates } = useMonthData(items, cursor);
  const reserveTotal = useMemo(() => reserveTotalText(reserves, rates), [reserves, rates]);

  if (status === "error") return <LoadErrorNotice message={loadError} onRetry={onRetry} />;

  if (!today || !cursor || (status === "loading" && items.length === 0)) {
    return <div className="card h-[28rem] animate-pulse" aria-busy="true" aria-label="讀取中" />;
  }

  const toolbar = <MonthToolbar titleId={titleId} cursor={cursor} today={today} onChange={setCursor} />;

  return (
    <div className="flex flex-col gap-4 xl:h-full xl:gap-2">
      {toolbarSlot ? createPortal(toolbar, toolbarSlot) : toolbar}
      <MonthOverview
        occurrences={occurrences}
        reserves={reserves}
        expiryCount={expiries.length}
        year={cursor.year}
        yearCount={yearCount}
        yearTotal={yearTotal}
        yearTwdCents={yearTwdCents}
        rates={rates}
      />
      <div className="flex flex-col gap-4 xl:grid xl:min-h-[30rem] xl:flex-1 xl:grid-cols-[minmax(0,1fr)_21.25rem] xl:grid-rows-[minmax(0,1fr)] 2xl:grid-cols-[minmax(0,1fr)_25rem]">
        {/* Raised so a day's charge popup overlaps the panel after it instead of hiding behind it. */}
        <section aria-labelledby={titleId} className="card stitched z-10 p-3 sm:p-4 xl:min-h-0 xl:py-3">
          <BillingCalendar
            month={cursor}
            today={today}
            occurrences={occurrences}
            expiries={expiries}
            reserveTotal={reserveTotal}
          />
        </section>
        <MonthDetails
          year={cursor.year}
          month={cursor.month}
          occurrences={occurrences}
          reserves={reserves}
          expiries={expiries}
          rates={rates}
        />
      </div>
    </div>
  );
});
