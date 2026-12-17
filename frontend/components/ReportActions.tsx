"use client";

import type { Report } from "@/lib/api";
import CopyButton from "./CopyButton";
import { DownloadIcon, LinkIcon, PrinterIcon } from "./icons";

const BUTTON =
  "inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3.5 py-2 text-sm font-medium text-ink shadow-sm transition-colors hover:border-brand hover:text-brand";

export default function ReportActions({ report, onPrint }: { report: Report; onPrint: () => void }) {
  function downloadJson() {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pysentinel-report-${report.scan_id}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <CopyButton
        text={typeof window === "undefined" ? "" : window.location.href}
        label="Copy report link"
        copiedLabel="Link copied"
        announcement="Report link copied to the clipboard."
        icon={<LinkIcon className="size-4" />}
        className={BUTTON}
      />
      <button type="button" onClick={downloadJson} className={BUTTON}>
        <DownloadIcon className="size-4" />
        Download JSON
      </button>
      <button type="button" onClick={onPrint} className={BUTTON}>
        <PrinterIcon className="size-4" />
        Print
      </button>
    </div>
  );
}
