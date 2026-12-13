"use client";

import type { KeyboardEvent } from "react";

export interface TabItem<T extends string> {
  id: T;
  label: string;
  /** Number of entries in the tab's panel, shown after the label. */
  count?: number;
  /** Draws attention to the tab and its count. */
  alert?: boolean;
}

interface TabsProps<T extends string> {
  tabs: TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  "aria-label": string;
  /** Prefix of the tab ids and of the `aria-controls` panel ids, as `${idPrefix}-${id}-tab` / `-panel`. */
  idPrefix: string;
}

const ARROW_STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

/**
 * A pill-shaped tab list. The arrow keys move between the tabs; the caller renders the selected panel.
 *
 * @param props.tabs - The tabs in display order.
 * @param props.value - The selected tab.
 * @param props.onChange - Called with the tab the user picks.
 * @param props.idPrefix - Makes the tab and panel ids unique.
 */
export function Tabs<T extends string>({ tabs, value, onChange, idPrefix, ...aria }: TabsProps<T>) {
  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = ARROW_STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const index = (tabs.findIndex((tab) => tab.id === value) + step + tabs.length) % tabs.length;
    onChange(tabs[index].id);
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[index].focus();
  };

  return (
    <div role="tablist" {...aria} onKeyDown={move} className="flex shrink-0 gap-0.5 rounded-full bg-raised p-0.5">
      {tabs.map(({ id, label, count, alert }) => {
        const selected = id === value;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            id={`${idPrefix}-${id}-tab`}
            aria-selected={selected}
            aria-controls={selected ? `${idPrefix}-${id}-panel` : undefined}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(id)}
            className={`min-h-8 flex-1 rounded-full px-1 text-sm whitespace-nowrap pointer-coarse:min-h-10 ${
              selected ? "bg-surface font-semibold shadow-sm" : ""
            } ${alert ? "font-semibold text-berry" : ""}`}
          >
            {label}
            {count !== undefined && (
              <>
                {" "}
                <span
                  className={`font-num text-xs tabular-nums ${
                    alert
                      ? "inline-block min-w-4.5 rounded-full bg-berry px-1 leading-4.5 text-white"
                      : "font-normal text-ink-soft"
                  }`}
                >
                  {count}
                </span>
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
