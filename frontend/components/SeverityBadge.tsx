import type { Severity } from "@/lib/api";

// Full class names, written out, so Tailwind can find them when it builds the CSS
const COLORS: Record<Severity, string> = {
  Critical: "bg-critical",
  High: "bg-high",
  Medium: "bg-medium",
  Low: "bg-low",
  Unknown: "bg-unknown",
};

export default function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-sm font-semibold text-white ${COLORS[severity]}`}>
      {severity}
    </span>
  );
}
