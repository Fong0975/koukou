import type { ReactNode } from "react";

/**
 * Body of a month detail panel: the content, which scrolls on its own in the side-by-side layout, above an
 * optional footer that stays in view.
 *
 * @param props.children - The content.
 * @param props.footer - The footer, e.g. a subtotal.
 */
export function DetailBody({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <>
      {/*
       * Reaches over the panel's right padding (p-4) so the scrollbar sits at its edge. The gutter is always
       * reserved, keeping the content lined up with the footer; touch screens overlay their scrollbars, so
       * they keep the whole padding.
       */}
      <div className="xl:-mr-4 xl:min-h-0 xl:flex-1 xl:[scrollbar-gutter:stable] xl:overflow-y-auto xl:pr-1.5 xl:pointer-coarse:pr-4">
        {children}
      </div>
      {footer}
    </>
  );
}
