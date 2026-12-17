"use client";

import { useState } from "react";
import type { Report } from "@/lib/api";

export default function ReportActions({ report }: { report: Report }) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  }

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
    <div className="flex flex-wrap gap-3">
      <button type="button" onClick={copyLink} className="rounded-md border border-line px-4 py-2 font-medium">
        {copied ? "Link copied" : "Copy report link"}
      </button>
      <button type="button" onClick={downloadJson} className="rounded-md border border-line px-4 py-2 font-medium">
        Download JSON
      </button>
      <p role="status" className="sr-only">
        {copied ? "Report link copied to the clipboard." : ""}
      </p>
    </div>
  );
}
