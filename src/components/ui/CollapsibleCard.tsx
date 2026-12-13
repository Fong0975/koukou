"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDownIcon } from "./Icons";

interface CollapsibleCardProps {
  title: string;
  /** More header content under the title, e.g. a description or a headline total; kept visible while collapsed. */
  header?: ReactNode;
  /** Shown below the body whether or not it is collapsed. */
  footer?: ReactNode;
  /** False shows the body without a toggle, e.g. for an empty-state message. */
  collapsible?: boolean;
  /** The body, hidden while collapsed; without one the card has no body. */
  children?: ReactNode;
}

/**
 * Card whose body folds away, leaving only the header and footer. It starts collapsed, and the title is the
 * toggle.
 *
 * @param props.title - The card's heading.
 * @param props.header - More header content under the title.
 * @param props.footer - Footer kept visible while collapsed.
 * @param props.collapsible - Whether the body can be collapsed.
 * @param props.children - The body.
 */
export function CollapsibleCard({ title, header, footer, collapsible = true, children }: CollapsibleCardProps) {
  const titleId = useId();
  const bodyId = useId();
  const [expanded, setExpanded] = useState(false);

  return (
    <section aria-labelledby={titleId} className="card flex flex-col gap-3 p-5 sm:p-6">
      <div>
        <h2 id={titleId} className="text-xl font-semibold">
          {collapsible ? (
            <button
              type="button"
              className="touch-target flex items-center gap-2 text-left"
              aria-expanded={expanded}
              aria-controls={bodyId}
              onClick={() => setExpanded((open) => !open)}
            >
              {title}
              <ChevronDownIcon className={`text-ink-soft transition-transform ${expanded ? "rotate-180" : ""}`} />
            </button>
          ) : (
            title
          )}
        </h2>
        {header}
      </div>
      {children && (
        <div id={bodyId} hidden={collapsible && !expanded}>
          {children}
        </div>
      )}
      {footer}
    </section>
  );
}
