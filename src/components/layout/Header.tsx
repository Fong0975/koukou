import Image from "next/image";
import { APP_VERSION_LABEL } from "@/lib/appVersion";
import { DataMenu } from "./DataMenu";
import { ChartIcon, ListIcon } from "../ui/Icons";

interface HeaderProps {
  onOpenList: () => void;
  onOpenReport: () => void;
  onOpenSettings: () => void;
  /** Saves all data to a backup file. */
  onExport: () => Promise<void>;
  /** Reads a chosen backup file, ahead of confirming its import. */
  onImportFile: (file: File) => Promise<void>;
  /** Version label shown next to the brand; defaults to the running build's version. */
  versionLabel?: string;
  /** Receives the empty slot in the header where the month bar is rendered as part of the same block. */
  toolbarSlotRef?: (element: HTMLDivElement | null) => void;
}

/**
 * Top bar with the KouKou brand, the app version, the menu (notification settings and backups) and the
 * buttons that open the annual report (in the menu on narrow screens) and the full subscription list. The
 * month bar sits between the brand and the buttons, or on a row of its own where they do not fit side by side.
 *
 * @param props.onOpenList - Opens the subscription list dialog.
 * @param props.onOpenReport - Opens the annual report dialog.
 * @param props.onOpenSettings - Opens the notification settings dialog.
 * @param props.onExport - Saves all data to a backup file.
 * @param props.onImportFile - Reads a chosen backup file.
 * @param props.versionLabel - Overrides the displayed version (used by tests).
 * @param props.toolbarSlotRef - Receives the slot inside the header for the month bar.
 */
export function Header({
  onOpenList,
  onOpenReport,
  onOpenSettings,
  onExport,
  onImportFile,
  versionLabel = APP_VERSION_LABEL,
  toolbarSlotRef,
}: HeaderProps) {
  return (
    <header className="relative z-20 shrink-0">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-2 min-[56rem]:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center gap-2">
          <Image src="/logo192.png" alt="" width={40} height={40} priority className="cycle-turn" />
          {/* One baseline row so the subtitle and the version badge sit on the same text line. */}
          <div className="flex items-baseline gap-2">
            <h1 className="flex items-baseline gap-2">
              <span className="font-num text-2xl font-bold tracking-tight text-leaf-800">KouKou</span>
              <span className="hidden text-sm text-ink-soft sm:inline">扣扣帳本</span>
            </h1>
            <span className="badge badge-neutral px-2 font-num text-xs" aria-label={`版本 ${versionLabel}`}>
              {versionLabel}
            </span>
          </div>
        </div>
        <div
          ref={toolbarSlotRef}
          className="col-span-2 row-start-2 min-[56rem]:col-span-1 min-[56rem]:col-start-2 min-[56rem]:row-start-1"
        />
        <div className="flex items-center gap-1 justify-self-end min-[56rem]:col-start-3 min-[56rem]:row-start-1">
          <DataMenu
            onOpenReport={onOpenReport}
            onOpenSettings={onOpenSettings}
            onExport={onExport}
            onImportFile={onImportFile}
          />
          {/* Narrow screens have no room for a third button, so the report moves into the menu there. */}
          <button type="button" className="btn btn-ghost hidden sm:inline-flex" onClick={onOpenReport}>
            <ChartIcon />
            年度報表
          </button>
          {/* Icon only on narrow screens; the label stays as the accessible name. */}
          <button
            type="button"
            className="btn btn-primary w-10 px-0 sm:w-auto sm:px-4"
            onClick={onOpenList}
            aria-label="所有扣款"
          >
            <ListIcon />
            <span className="hidden sm:inline">所有扣款</span>
          </button>
        </div>
      </div>
    </header>
  );
}
