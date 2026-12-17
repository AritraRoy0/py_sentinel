import type { Severity } from "@/lib/api";

// Full class names, written out, so Tailwind can find them when it builds the CSS
const COLORS: Record<Severity, string> = {
  Critical: "bg-critical",
  High: "bg-high",
  Medium: "bg-medium",
  Low: "bg-low",
  Unknown: "bg-unknown",
};

export const SEVERITY_TEXT: Record<Severity, string> = {
  Critical: "text-critical",
  High: "text-high",
  Medium: "text-medium",
  Low: "text-low",
  Unknown: "text-unknown",
};

export const SEVERITY_BORDER: Record<Severity, string> = {
  Critical: "border-t-critical",
  High: "border-t-high",
  Medium: "border-t-medium",
  Low: "border-t-low",
  Unknown: "border-t-unknown",
};

type Props = { severity: Severity; size?: "sm" | "md" };

/** Severity always shown as a word on a colored background, never as color alone (WCAG 1.4.1). */
export default function SeverityBadge({ severity, size = "md" }: Props) {
  const sizing = size === "sm" ? "px-1.5 py-px align-[1px] text-xs" : "px-2 py-0.5 text-sm";
  return (
    <span className={`inline-block shrink-0 rounded-md font-semibold text-white ${sizing} ${COLORS[severity]}`}>
      {severity}
    </span>
  );
}
