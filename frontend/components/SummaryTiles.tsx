import type { Severity } from "@/lib/api";
import SeverityBadge, { SEVERITY_BORDER } from "./SeverityBadge";

export const SEVERITIES: Severity[] = ["Critical", "High", "Medium", "Low", "Unknown"];

type Props = {
  counts: Record<Severity, number>;
  selected: Severity | "all";
  onSelect: (severity: Severity | "all") => void;
};

/** One tile per severity. Each tile is also a toggle that shows only that severity (FR-11). */
export default function SummaryTiles({ counts, selected, onSelect }: Props) {
  return (
    <ul aria-label="Findings by severity" className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {SEVERITIES.map((severity) => {
        const pressed = selected === severity;
        const empty = counts[severity] === 0;
        return (
          <li key={severity}>
            <button
              type="button"
              aria-pressed={pressed}
              onClick={() => onSelect(pressed ? "all" : severity)}
              className={`flex w-full flex-col items-center gap-1.5 rounded-xl border border-t-4 bg-white px-2 py-3 transition-colors ${
                SEVERITY_BORDER[severity]
              } ${pressed ? "border-brand bg-brand-soft ring-2 ring-brand" : "border-border hover:bg-surface"}`}
            >
              <span className={`text-[28px] leading-none font-semibold tabular-nums ${empty ? "text-muted" : ""}`}>
                {counts[severity]}
              </span>
              <SeverityBadge severity={severity} size="sm" />
              <span className="sr-only">findings{pressed ? ", shown alone" : ""}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
