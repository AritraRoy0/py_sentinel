import type { Severity } from "@/lib/api";
import SeverityBadge from "./SeverityBadge";

export const SEVERITIES: Severity[] = ["Critical", "High", "Medium", "Low", "Unknown"];

export default function SummaryTiles({ counts }: { counts: Record<Severity, number> }) {
  return (
    <ul aria-label="Findings by severity" className="grid grid-cols-2 gap-4 sm:grid-cols-5">
      {SEVERITIES.map((severity) => (
        <li key={severity} className="rounded-lg border border-line p-4 text-center">
          <span className="block text-[28px] font-semibold">{counts[severity]}</span>
          <SeverityBadge severity={severity} />
        </li>
      ))}
    </ul>
  );
}
