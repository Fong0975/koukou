import type { ReactNode } from "react";

/**
 * Short line at the top of a detail panel saying what it lists, spaced the same from the data in every panel.
 *
 * @param props.children - The text.
 */
export function DetailDescription({ children }: { children: ReactNode }) {
  return <p className="mb-4 text-sm text-ink-soft">{children}</p>;
}
