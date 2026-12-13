/** Chips a day lists before collapsing the rest when the calendar does not size its cells to the window. */
const DEFAULT_MAX_CHIPS = 3;

/** Height in px a day cell needs besides its chips: padding, date number and the gap under it. */
const CELL_CHROME_HEIGHT = 30;

/** Gap in px between two chips. */
const CHIP_GAP = 4;

/** Height in px of a one-line chip plus the gap after it. */
const CHIP_PITCH = 20 + CHIP_GAP;

/**
 * Lines of one-line chips that fit in a day cell, at least one so that "+N" always has room.
 *
 * @param cellHeight - The cell's height in px.
 */
export function chipCapacity(cellHeight: number): number {
  return Math.max(1, Math.floor((cellHeight - CELL_CHROME_HEIGHT + CHIP_GAP) / CHIP_PITCH));
}

/**
 * How many of a day's chips to list by name; the others go behind a "+N" chip.
 *
 * @param total - All of the day's chips.
 * @param capacity - Lines that fit in the cell, one of which "+N" takes when not all chips fit; null when the
 *   cell grows with its content, which then lists up to three chips followed by "+N".
 */
export function visibleChipCount(total: number, capacity: number | null): number {
  if (capacity === null) return Math.min(total, DEFAULT_MAX_CHIPS);
  return total <= capacity ? total : capacity - 1;
}
