"use client";

import { useState } from "react";
import type { Report, Severity } from "@/lib/api";
import FindingCard from "./FindingCard";
import ReportActions from "./ReportActions";
import SummaryTiles, { SEVERITIES } from "./SummaryTiles";

type TypeFilter = "all" | "code" | "dependency";

export default function ReportView({ report }: { report: Report }) {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [severityFilter, setSeverityFilter] = useState<Severity | "all">("all");

  const visible = report.findings.filter(
    (finding) =>
      (typeFilter === "all" || finding.type === typeFilter) &&
      (severityFilter === "all" || finding.severity === severityFilter),
  );
  const notScanned = report.files.filter((file) => !file.scanned);
  const expires = new Date(report.expires_at).toLocaleDateString(undefined, { dateStyle: "long" });

  return (
    <>
      <h1 className="text-[28px] font-semibold">Security report</h1>
      <p className="mt-2 text-muted">
        {report.total} finding{report.total === 1 ? "" : "s"} · Available until {expires}
      </p>

      <div className="mt-4">
        <ReportActions report={report} />
      </div>

      {report.dependency_check === "unavailable" && (
        <p role="alert" className="mt-6 rounded-lg border-l-4 border-danger bg-red-50 p-4">
          The dependency check could not be completed. Code findings are shown below. Scan again later to
          check your packages.
        </p>
      )}

      {notScanned.map((file) => (
        <p key={file.name} className="mt-4 rounded-lg border-l-4 border-medium bg-yellow-50 p-4">
          {file.name} could not be scanned because of a syntax error
          {file.error_line ? ` on line ${file.error_line}` : ""}.
        </p>
      ))}

      <section aria-labelledby="summary-heading" className="mt-8">
        <h2 id="summary-heading" className="mb-4 text-lg font-semibold">
          Summary
        </h2>
        <SummaryTiles counts={report.counts} />
      </section>

      {report.upgrades.length > 0 && (
        <section aria-labelledby="upgrades-heading" className="mt-8">
          <h2 id="upgrades-heading" className="mb-2 text-lg font-semibold">
            Packages to upgrade
          </h2>
          <ul className="list-disc space-y-1 pl-6">
            {report.upgrades.map((upgrade) => (
              <li key={upgrade.package}>
                {upgrade.recommended_version ? (
                  <>
                    Upgrade <strong>{upgrade.package}</strong> from {upgrade.current_version} to{" "}
                    <strong>{upgrade.recommended_version}</strong> or later to fix{" "}
                    {upgrade.vulnerabilities - upgrade.without_fix} of {upgrade.vulnerabilities} known
                    vulnerabilities.
                  </>
                ) : (
                  <>
                    <strong>{upgrade.package}</strong> {upgrade.current_version} has {upgrade.vulnerabilities} known
                    vulnerabilities with no fixed version listed. Read each advisory for a workaround.
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {report.unpinned.length > 0 && (
        <section aria-labelledby="unpinned-heading" className="mt-8">
          <h2 id="unpinned-heading" className="mb-2 text-lg font-semibold">
            Packages not checked
          </h2>
          <p className="mb-2 text-muted">
            These lines do not name one exact version, so PySentinel cannot tell which version you install. Pin
            each one with == (for example requests==2.32.4) to have it checked.
          </p>
          <ul className="list-disc space-y-1 pl-6 font-mono text-sm">
            {report.unpinned.map((item) => (
              <li key={item.line}>
                {item.package}
                {item.version_spec} (line {item.line})
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="findings-heading" className="mt-8">
        <h2 id="findings-heading" className="mb-4 text-lg font-semibold">
          Findings
        </h2>

        <div className="mb-4 flex flex-col gap-4 sm:flex-row">
          <label className="flex flex-col text-sm font-medium">
            Type
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value as TypeFilter)}
              className="mt-1 rounded-md border border-line px-3 py-2 text-base font-normal"
            >
              <option value="all">All findings</option>
              <option value="code">Code</option>
              <option value="dependency">Dependencies</option>
            </select>
          </label>
          <label className="flex flex-col text-sm font-medium">
            Severity
            <select
              value={severityFilter}
              onChange={(event) => setSeverityFilter(event.target.value as Severity | "all")}
              className="mt-1 rounded-md border border-line px-3 py-2 text-base font-normal"
            >
              <option value="all">All severities</option>
              {SEVERITIES.map((severity) => (
                <option key={severity} value={severity}>
                  {severity}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p role="status" className="mb-4 text-sm text-muted">
          Showing {visible.length} of {report.total} findings
        </p>

        {report.total === 0 ? (
          <p>No problems found. PySentinel checks for 10 code patterns and known package vulnerabilities.</p>
        ) : (
          <ul className="space-y-3">
            {visible.map((finding, index) => (
              <li key={`${finding.type}-${finding.file}-${finding.line}-${index}`}>
                <FindingCard finding={finding} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
