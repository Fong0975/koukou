import { useMemo } from "react";
import { formatPercent } from "@/lib/format/money";
import { foldGroupShares, type GroupShare } from "@/lib/billing/yearReport";
import { ConvertedAmounts } from "../month/ConvertedAmounts";
import { IconLabel } from "../ui/IconLabel";
import { RatesPending } from "./RatesPending";
import { ReportSection } from "./ReportSection";
import { ShareBarRow } from "./ShareBarRow";

/** Most groups listed before the smallest are merged into "其他". */
const MAX_GROUPS = 8;

interface DistributionListProps {
  title: string;
  groups: GroupShare[];
}

/**
 * How the year's spending splits across groups, such as categories: each group's total and share over a bar of
 * that share. Groups beyond {@link MAX_GROUPS} are merged into "其他".
 *
 * @param props.title - Section heading, also the list's accessible name.
 * @param props.groups - The groups, in display order; shares and bars wait for rates while any lacks a TWD total.
 */
export function DistributionList({ title, groups }: DistributionListProps) {
  const shown = useMemo(() => foldGroupShares(groups, MAX_GROUPS), [groups]);
  const converted = shown.every((group) => group.twdCents !== null);

  return (
    <ReportSection title={title}>
      {!converted && <RatesPending />}
      <ul aria-label={title} className="flex flex-col gap-3">
        {shown.map((group) => (
          <ShareBarRow
            key={group.key}
            label={<IconLabel icon={group.icon} label={group.label} />}
            value={
              <span className="flex shrink-0 items-start gap-2">
                <ConvertedAmounts totals={group.totals} twdCents={group.twdCents} layout="popup" />
                {converted && (
                  <span className="w-10 text-right font-num text-ink-soft tabular-nums">
                    {formatPercent(group.share)}
                  </span>
                )}
              </span>
            }
            share={converted ? group.share : null}
          />
        ))}
      </ul>
    </ReportSection>
  );
}
