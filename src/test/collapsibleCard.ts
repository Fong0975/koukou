import { fireEvent, screen } from "@testing-library/react";

/**
 * Expands a collapsed card by clicking its toggle.
 *
 * @param title - The card's title, e.g. "本月預扣".
 */
export function expandCard(title: string): void {
  fireEvent.click(screen.getByRole("button", { name: title, expanded: false }));
}
