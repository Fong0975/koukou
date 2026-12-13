import type { ReactNode } from "react";

interface OverviewFigureProps {
  label: string;
  /** The highlighted figure. */
  children: ReactNode;
  /** Quiet text after the figure. */
  note?: string;
}

/**
 * One labelled figure of the month overview: a box with the figure under its label on narrow screens, in a line
 * with its neighbours from `sm` up.
 *
 * @param props.label - What the figure is.
 * @param props.children - The figure.
 * @param props.note - Extra context after it.
 */
export function OverviewFigure({ label, children, note }: OverviewFigureProps) {
  return (
    <div className="flex flex-col items-start max-sm:frosted max-sm:p-3 sm:flex-row sm:items-baseline sm:gap-2 sm:px-4 sm:first:pl-0">
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="font-num text-lg font-semibold tabular-nums max-sm:self-center max-sm:text-center">{children}</dd>
      {note && <dd className="text-sm text-ink-soft">{note}</dd>}
    </div>
  );
}
