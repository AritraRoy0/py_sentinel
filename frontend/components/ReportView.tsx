"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import type { Finding, Report, Severity } from "@/lib/api";
import { RULES } from "@/lib/rules";
import CopyButton from "./CopyButton";
import FindingCard from "./FindingCard";
import ReportActions from "./ReportActions";
import { SEVERITY_TEXT } from "./SeverityBadge";
import SummaryTiles, { SEVERITIES } from "./SummaryTiles";
import {
  AlertIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  FileCodeIcon,
  InfoIcon,
  PackageIcon,
  ShieldCheckIcon,
  XIcon,
} from "./icons";

type TypeFilter = "all" | "code" | "dependency";

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "code", label: "Code" },
  { value: "dependency", label: "Packages" },
];

function plural(count: number, word: string, many = `${word}s`): string {
  return `${count} ${count === 1 ? word : many}`;
}

function Verdict({ report }: { report: Report }) {
  const scannedFiles = report.files.filter((file) => file.scanned).length;

  if (report.total === 0) {
    const packagesNote =
      report.dependency_check === "not_requested"
        ? " Packages were not checked, because no requirements.txt was uploaded."
        : report.dependency_check === "unavailable"
          ? " Packages could not be checked this time."
          : "";
    return (
      <div className="flex gap-4 rounded-2xl border border-ok/30 bg-ok-soft p-5">
        <CheckCircleIcon className="size-7 text-ok" />
        <div>
          <p className="text-lg font-semibold">No problems found</p>
          <p className="mt-1 text-muted">
            PySentinel checked {plural(scannedFiles, "file")} and found no known vulnerabilities or insecure
            patterns.{packagesNote}
          </p>
        </div>
      </div>
    );
  }

  const worst = SEVERITIES.find((severity) => report.counts[severity] > 0) as Severity;
  const breakdown = SEVERITIES.filter((severity) => report.counts[severity] > 0)
    .map((severity) => `${report.counts[severity]} ${severity}`)
    .join(" · ");

  return (
    <div className="flex gap-4 rounded-2xl border border-border bg-surface p-5">
      <AlertIcon className={`size-7 ${SEVERITY_TEXT[worst]}`} />
      <div>
        <p className="text-lg font-semibold">{plural(report.total, "problem")} to fix</p>
        <p className="mt-1 text-muted">
          {breakdown}. Start with the {worst} findings at the top of the list.
        </p>
      </div>
    </div>
  );
}

export default function ReportView({ report }: { report: Report }) {
  const ids = useId();
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [severityFilter, setSeverityFilter] = useState<Severity | "all">("all");
  const [openKeys, setOpenKeys] = useState<Set<number>>(() => new Set());

  const allKeys = useMemo(() => report.findings.map((_, index) => index), [report]);
  const typeCounts: Record<TypeFilter, number> = {
    all: report.findings.length,
    code: report.findings.filter((f) => f.type === "code").length,
    dependency: report.findings.filter((f) => f.type === "dependency").length,
  };
  const visible = report.findings
    .map((finding, key): [Finding, number] => [finding, key])
    .filter(
      ([finding]) =>
        (typeFilter === "all" || finding.type === typeFilter) &&
        (severityFilter === "all" || finding.severity === severityFilter),
    );
  const filtered = typeFilter !== "all" || severityFilter !== "all";
  const notScanned = report.files.filter((file) => !file.scanned);
  const created = new Date(report.created_at).toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" });
  const expires = new Date(report.expires_at).toLocaleDateString(undefined, { dateStyle: "long" });
  const upgradeLines = report.upgrades
    .filter((upgrade) => upgrade.recommended_version)
    .map((upgrade) => `${upgrade.package}==${upgrade.recommended_version}`)
    .join("\n");

  const setOpen = useCallback((key: number, open: boolean) => {
    setOpenKeys((current) => {
      if (current.has(key) === open) return current;
      const next = new Set(current);
      if (open) next.add(key);
      else next.delete(key);
      return next;
    });
  }, []);

  // A printed report shows every finding in full, whether it is printed with the button or Ctrl+P
  const expandForPrint = useCallback(() => {
    flushSync(() => setOpenKeys(new Set(allKeys)));
  }, [allKeys]);

  useEffect(() => {
    window.addEventListener("beforeprint", expandForPrint);
    return () => window.removeEventListener("beforeprint", expandForPrint);
  }, [expandForPrint]);

  function clearFilters() {
    setTypeFilter("all");
    setSeverityFilter("all");
  }

  const heading = (name: string) => `${ids}-${name}`;

  return (
    <div className="mx-auto max-w-3xl animate-fade-in px-4 pt-8 sm:pt-12">
      <header>
        <p className="flex items-center gap-1.5 text-sm font-medium text-brand">
          <ShieldCheckIcon className="size-4" />
          PySentinel report
        </p>
        <h1 className="mt-2 text-[32px] leading-tight font-semibold tracking-tight">Security report</h1>
        <p className="mt-2 text-muted">
          Scanned {created} · {plural(report.files.length, "file")} · {(report.duration_ms / 1000).toFixed(1)} s ·
          Available until {expires}
        </p>
        <div className="mt-5">
          <ReportActions
            report={report}
            onPrint={() => {
              expandForPrint();
              window.print();
            }}
          />
        </div>
      </header>

      <div className="mt-8 space-y-3">
        <Verdict report={report} />

        {report.dependency_check === "unavailable" && (
          <p role="alert" className="flex gap-3 rounded-xl border-l-4 border-danger bg-danger-soft p-4">
            <AlertIcon className="mt-0.5 text-danger" />
            The dependency check could not be completed. Code findings are shown below. Scan again later to check
            your packages.
          </p>
        )}
        {report.dependency_check === "not_requested" && (
          <p className="flex gap-3 rounded-xl border-l-4 border-brand bg-brand-soft p-4">
            <InfoIcon className="mt-0.5 text-brand" />
            Packages were not checked, because no requirements.txt was uploaded. Add one to your next scan to find
            vulnerable packages.
          </p>
        )}
        {notScanned.map((file) => (
          <p key={file.name} className="flex gap-3 rounded-xl border-l-4 border-medium bg-warn-soft p-4">
            <AlertIcon className="mt-0.5 text-medium" />
            <span>
              <span className="font-mono">{file.name}</span> could not be scanned because of a syntax error
              {file.error_line ? ` on line ${file.error_line}` : ""}.
            </span>
          </p>
        ))}
      </div>

      <section aria-labelledby={heading("summary")} className="mt-10">
        <h2 id={heading("summary")} className="text-xl font-semibold">
          Summary
        </h2>
        <p className="mt-1 mb-4 text-sm text-muted print:hidden">Select a severity to show only those findings.</p>
        <SummaryTiles counts={report.counts} selected={severityFilter} onSelect={setSeverityFilter} />
      </section>

      {report.upgrades.length > 0 && (
        <section aria-labelledby={heading("upgrades")} className="mt-10">
          <h2 id={heading("upgrades")} className="text-xl font-semibold">
            Packages to upgrade
          </h2>
          <p className="mt-1 text-muted">One upgrade per package fixes every vulnerability that has a fix.</p>
          <ul className="mt-4 divide-y divide-border rounded-xl border border-border">
            {report.upgrades.map((upgrade) => (
              <li key={upgrade.package} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                <PackageIcon className="text-brand" />
                <span className="font-mono font-semibold">{upgrade.package}</span>
                {upgrade.recommended_version ? (
                  <>
                    <span className="flex items-center gap-2 font-mono text-sm">
                      <span className="rounded bg-danger-soft px-1.5 py-0.5 text-danger">{upgrade.current_version}</span>
                      <ArrowRightIcon className="size-4 text-muted" />
                      <span className="sr-only">upgrade to</span>
                      <span className="rounded bg-ok-soft px-1.5 py-0.5 text-ok">{upgrade.recommended_version}</span>
                    </span>
                    <span className="text-sm text-muted sm:ml-auto">
                      Fixes {upgrade.vulnerabilities - upgrade.without_fix} of{" "}
                      {plural(upgrade.vulnerabilities, "known vulnerability", "known vulnerabilities")}
                    </span>
                  </>
                ) : (
                  <span className="text-sm text-muted sm:ml-auto">
                    {upgrade.current_version} has{" "}
                    {plural(upgrade.vulnerabilities, "known vulnerability", "known vulnerabilities")} with no
                    fixed version listed. Read each advisory for a workaround.
                  </span>
                )}
              </li>
            ))}
          </ul>
          {upgradeLines && (
            <div className="mt-4 rounded-xl border border-border bg-surface">
              <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2">
                <span className="text-sm font-medium">Updated lines for requirements.txt</span>
                <CopyButton
                  text={upgradeLines}
                  label="Copy"
                  announcement="Updated requirement lines copied to the clipboard."
                  className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-brand hover:bg-brand-soft print:hidden"
                />
              </div>
              <pre className="px-4 py-3 font-mono text-sm leading-6 whitespace-pre-wrap">{upgradeLines}</pre>
            </div>
          )}
        </section>
      )}

      {report.unpinned.length > 0 && (
        <section aria-labelledby={heading("unpinned")} className="mt-10">
          <h2 id={heading("unpinned")} className="text-xl font-semibold">
            Packages not checked
          </h2>
          <p className="mt-1 text-muted">
            These lines do not name one exact version, so PySentinel cannot tell which version you install. Pin each
            one with == (for example requests==2.32.4) to have it checked.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {report.unpinned.map((item) => (
              <li key={item.line} className="rounded-lg border border-border bg-white px-3 py-1.5 font-mono text-sm">
                {item.package}
                {item.version_spec}
                <span className="ml-2 font-sans text-muted">line {item.line}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby={heading("findings")} className="mt-10">
        <h2 id={heading("findings")} className="text-xl font-semibold">
          Findings
        </h2>

        {report.total > 0 && (
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
            <fieldset className="flex rounded-lg border border-line p-1">
              <legend className="sr-only">Show findings of type</legend>
              {TYPE_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted has-checked:bg-brand has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-brand sm:flex-none"
                >
                  <input
                    type="radio"
                    name={`${ids}-type`}
                    value={option.value}
                    checked={typeFilter === option.value}
                    onChange={() => setTypeFilter(option.value)}
                    className="sr-only"
                  />
                  {option.label}
                  <span className="tabular-nums opacity-80">{typeCounts[option.value]}</span>
                </label>
              ))}
            </fieldset>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setOpenKeys(new Set(allKeys))}
                className="rounded-md px-2.5 py-1.5 text-sm font-medium text-brand hover:bg-brand-soft"
              >
                Expand all
              </button>
              <button
                type="button"
                onClick={() => setOpenKeys(new Set())}
                className="rounded-md px-2.5 py-1.5 text-sm font-medium text-brand hover:bg-brand-soft"
              >
                Collapse all
              </button>
            </div>
          </div>
        )}

        <div className="mt-4 mb-4 flex flex-wrap items-center gap-2 text-sm text-muted">
          <p role="status">
            Showing {visible.length} of {plural(report.total, "finding")}
          </p>
          {severityFilter !== "all" && (
            <button
              type="button"
              onClick={() => setSeverityFilter("all")}
              className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-0.5 font-medium text-ink hover:border-brand print:hidden"
            >
              {severityFilter} only
              <XIcon className="size-3.5" />
              <span className="sr-only">: show all severities</span>
            </button>
          )}
        </div>

        {report.total === 0 ? (
          <p className="rounded-xl border border-border p-5 text-muted">
            No problems found. PySentinel checks for {RULES.length} code patterns and known package vulnerabilities.
          </p>
        ) : visible.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line p-6 text-center">
            <p className="font-medium">No findings match these filters.</p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 rounded-lg border border-line bg-white px-4 py-2 text-sm font-medium hover:border-brand hover:text-brand"
            >
              Show all findings
            </button>
          </div>
        ) : (
          <ul className="space-y-3">
            {visible.map(([finding, key]) => (
              <li key={key}>
                <FindingCard finding={finding} open={openKeys.has(key)} onToggle={(open) => setOpen(key, open)} />
              </li>
            ))}
          </ul>
        )}
        {filtered && visible.length > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 text-sm font-medium text-brand hover:underline print:hidden"
          >
            Show all {plural(report.total, "finding")}
          </button>
        )}
      </section>

      <section aria-labelledby={heading("files")} className="mt-10">
        <h2 id={heading("files")} className="text-xl font-semibold">
          Files in this scan
        </h2>
        <ul className="mt-4 divide-y divide-border rounded-xl border border-border">
          {report.files.map((file) => (
            <li key={file.name} className="flex items-center gap-3 px-4 py-2.5 text-sm">
              {file.kind === "requirements" ? (
                <PackageIcon className="size-4 text-muted" />
              ) : (
                <FileCodeIcon className="size-4 text-muted" />
              )}
              <span className="flex-1 font-mono break-all">{file.name}</span>
              {file.scanned ? (
                <span className="flex items-center gap-1 text-ok">
                  <CheckCircleIcon className="size-4" />
                  {file.kind === "requirements" ? "Read" : "Scanned"}
                </span>
              ) : (
                <span className="flex items-center gap-1 text-medium">
                  <AlertIcon className="size-4" />
                  Syntax error{file.error_line ? `, line ${file.error_line}` : ""}
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-12 flex flex-col items-start gap-4 rounded-2xl bg-surface p-6 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <p className="font-semibold">Fixed something?</p>
          <p className="mt-1 text-muted">Scan your files again to check the result.</p>
        </div>
        <Link
          href="/#scan"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark"
        >
          New scan <ArrowRightIcon className="size-4" />
        </Link>
      </div>
    </div>
  );
}
