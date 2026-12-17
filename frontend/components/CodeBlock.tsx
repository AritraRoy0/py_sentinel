import { CheckCircleIcon, XIcon } from "./icons";

type Props = {
  code: string;
  /** Number shown next to the first line, such as the line a finding was found on. */
  firstLine?: number;
  tone?: "neutral" | "insecure" | "safer";
  label?: string;
};

const TONES = {
  neutral: { frame: "border-border", head: "bg-code text-muted" },
  insecure: { frame: "border-danger/40", head: "bg-danger-soft text-danger" },
  safer: { frame: "border-ok/40", head: "bg-ok-soft text-ok" },
} as const;

/** Code shown as text with line numbers. Long lines wrap (a wrapped line has no number of its own),
    so nothing is hidden on narrow screens. React escapes the text, so uploaded code can never run here. */
export default function CodeBlock({ code, firstLine = 1, tone = "neutral", label }: Props) {
  const lines = code.split("\n");
  const width = String(firstLine + lines.length - 1).length;
  const colors = TONES[tone];

  return (
    <figure className={`overflow-hidden rounded-lg border ${colors.frame} break-inside-avoid`}>
      {label && (
        <figcaption className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold ${colors.head}`}>
          {tone === "insecure" && <XIcon className="size-4" />}
          {tone === "safer" && <CheckCircleIcon className="size-4" />}
          {label}
        </figcaption>
      )}
      <pre className="bg-surface py-3 font-mono text-[13px] leading-6 sm:text-sm">
        <code className="grid">
          {lines.map((line, index) => (
            <span key={index} className="flex min-w-0 px-3">
              <span
                aria-hidden="true"
                className="mr-4 shrink-0 text-right text-line select-none"
                style={{ width: `${width}ch` }}
              >
                {firstLine + index}
              </span>
              <span className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]">{line || " "}</span>
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
