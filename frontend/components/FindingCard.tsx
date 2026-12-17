import type { Finding } from "@/lib/api";
import SeverityBadge from "./SeverityBadge";

function cweUrl(cweId: string): string {
  return `https://cwe.mitre.org/data/definitions/${cweId.replace("CWE-", "")}.html`;
}

export default function FindingCard({ finding }: { finding: Finding }) {
  const location =
    finding.type === "code"
      ? `${finding.file}, line ${finding.line}`
      : `${finding.package} ${finding.version} (${finding.file}, line ${finding.line})`;

  return (
    <details className="group rounded-lg border border-line">
      <summary className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 p-4">
        <SeverityBadge severity={finding.severity} />
        <span className="font-semibold">{finding.title}</span>
        <span className="w-full text-sm text-muted">{location}</span>
      </summary>

      <div className="space-y-4 border-t border-line/40 p-4">
        {finding.type === "code" && (
          <pre className="overflow-x-auto rounded bg-code p-3 font-mono text-sm">
            <code>{finding.code}</code>
          </pre>
        )}

        <section>
          <h3 className="font-semibold">What is wrong</h3>
          <p>{finding.what}</p>
        </section>
        <section>
          <h3 className="font-semibold">Why it matters</h3>
          <p>{finding.why}</p>
        </section>
        <section>
          <h3 className="font-semibold">How to fix it</h3>
          <p>{finding.fix}</p>
        </section>

        <p className="text-sm text-muted">
          {finding.type === "code" ? (
            <>
              Rule {finding.rule_id} ·{" "}
              <a href={cweUrl(finding.cwe_id)} className="text-brand underline" target="_blank" rel="noreferrer">
                {finding.cwe_id}: {finding.cwe_name}
              </a>
            </>
          ) : (
            <>
              Advisory{" "}
              <a href={finding.advisory_url} className="text-brand underline" target="_blank" rel="noreferrer">
                {finding.advisory_id}
              </a>
            </>
          )}
        </p>
      </div>
    </details>
  );
}
