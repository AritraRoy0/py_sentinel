import Link from "next/link";
import type { Finding } from "@/lib/api";
import { cweUrl, ruleById } from "@/lib/rules";
import CodeBlock from "./CodeBlock";
import SeverityBadge from "./SeverityBadge";
import { ArrowRightIcon, ChevronIcon, ExternalIcon } from "./icons";

type Props = {
  finding: Finding;
  open: boolean;
  onToggle: (open: boolean) => void;
};

const EXTERNAL = "inline-flex items-center gap-1 text-brand underline";

export default function FindingCard({ finding, open, onToggle }: Props) {
  const rule = finding.type === "code" ? ruleById(finding.rule_id) : undefined;

  return (
    <details
      open={open}
      onToggle={(event) => onToggle(event.currentTarget.open)}
      className="group break-inside-avoid rounded-xl border border-border bg-white transition-shadow open:shadow-sm"
    >
      <summary className="flex cursor-pointer items-start gap-3 rounded-xl p-4 hover:bg-surface group-open:rounded-b-none">
        <ChevronIcon className="mt-0.5 size-5 text-muted transition-transform group-open:rotate-90 print:hidden" />
        <span className="min-w-0 flex-1">
          <span className="block leading-7">
            <SeverityBadge severity={finding.severity} size="sm" />
            <span className="ml-2 font-semibold">{finding.title}</span>
          </span>
          <span className="mt-1 block text-sm text-muted">
            <span className="font-mono break-all">
              {finding.file}:{finding.line}
            </span>
            {finding.type === "code"
              ? ` · Rule ${finding.rule_id}`
              : ` · ${finding.package} ${finding.version} · ${finding.advisory_id}`}
          </span>
        </span>
      </summary>

      <div className="space-y-5 border-t border-border p-4 sm:px-12">
        {finding.type === "code" ? (
          <CodeBlock code={finding.code} firstLine={finding.line} label={finding.file} />
        ) : (
          <dl className="flex flex-wrap gap-x-8 gap-y-2 rounded-lg bg-surface px-4 py-3 text-sm">
            <div>
              <dt className="text-muted">Package</dt>
              <dd className="font-mono font-medium">{finding.package}</dd>
            </div>
            <div>
              <dt className="text-muted">Your version</dt>
              <dd className="font-mono font-medium">{finding.version}</dd>
            </div>
            <div>
              <dt className="text-muted">Fixed in</dt>
              <dd className="font-mono font-medium text-ok">{finding.fixed_version ?? "No fix listed"}</dd>
            </div>
          </dl>
        )}

        <section>
          <h3 className="font-semibold">What is wrong</h3>
          <p className="mt-1">{finding.what}</p>
        </section>
        <section>
          <h3 className="font-semibold">Why it matters</h3>
          <p className="mt-1">{finding.why}</p>
        </section>
        <section className="rounded-lg border-l-4 border-ok bg-ok-soft px-4 py-3">
          <h3 className="font-semibold">How to fix it</h3>
          <p className="mt-1">{finding.fix}</p>
        </section>

        <p className="flex flex-wrap gap-x-5 gap-y-2 text-sm print:hidden">
          {finding.type === "code" ? (
            <>
              {rule && (
                <Link href={`/rules/${rule.slug}`} className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
                  More about rule {finding.rule_id}, with a safer example
                  <ArrowRightIcon className="size-4" />
                </Link>
              )}
              <a href={cweUrl(finding.cwe_id)} className={EXTERNAL} target="_blank" rel="noreferrer">
                {finding.cwe_id}: {finding.cwe_name}
                <ExternalIcon className="size-3.5" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </>
          ) : (
            <a href={finding.advisory_url} className={EXTERNAL} target="_blank" rel="noreferrer">
              Read advisory {finding.advisory_id}
              <ExternalIcon className="size-3.5" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
        </p>
      </div>
    </details>
  );
}
