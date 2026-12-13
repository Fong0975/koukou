import type { ReactNode } from "react";

interface ShareBarRowProps {
  /** What the row is about, on the left. */
  label: ReactNode;
  /** Its figures, on the right. */
  value: ReactNode;
  /** Length of the bar from 0 to 1; null draws none, e.g. while the share is unknown. */
  share: number | null;
  /** Extra classes for the bar, e.g. to indent it under the label. */
  barClassName?: string;
}

/**
 * One row of a ranked list: a label and its figures over a bar showing its share. The bar is hidden from screen
 * readers, since the figures carry the meaning.
 *
 * @param props.label - The row's subject.
 * @param props.value - The row's figures.
 * @param props.share - The bar's length, or null.
 * @param props.barClassName - Extra classes for the bar.
 */
export function ShareBarRow({ label, value, share, barClassName = "" }: ShareBarRowProps) {
  return (
    <li className="text-sm">
      <div className="flex items-start justify-between gap-3">
        <span className="min-w-0 break-words">{label}</span>
        {value}
      </div>
      {share !== null && (
        <div aria-hidden="true" className={`mt-2 h-1.5 rounded-full bg-raised ${barClassName}`}>
          <div className="h-full rounded-full bg-leaf-500" style={{ width: `${share * 100}%` }} />
        </div>
      )}
    </li>
  );
}
