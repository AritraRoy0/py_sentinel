import Link from "next/link";
import { notFound } from "next/navigation";
import CodeBlock from "@/components/CodeBlock";
import JsonLd from "@/components/JsonLd";
import SeverityBadge from "@/components/SeverityBadge";
import { ArrowRightIcon, ChevronIcon, ExternalIcon, InfoIcon } from "@/components/icons";
import { RULES, cweUrl, ruleBySlug } from "@/lib/rules";
import { SITE, pageMetadata } from "@/lib/site";

export function generateStaticParams() {
  return RULES.map((rule) => ({ slug: rule.slug }));
}

function describe(rule: (typeof RULES)[number]): string {
  return (
    `${rule.rule_id}: ${rule.name}. ${rule.cwe_name} (${rule.cwe_id}) explained for Python, with a flagged ` +
    "example, a safer fix and what the rule cannot catch."
  );
}

export async function generateMetadata({ params }: PageProps<"/rules/[slug]">) {
  const rule = ruleBySlug((await params).slug);
  if (!rule) return {};
  return pageMetadata({
    title: `${rule.name}: ${rule.cwe_name} in Python`,
    description: describe(rule),
    path: `/rules/${rule.slug}`,
  });
}

export default async function RulePage({ params }: PageProps<"/rules/[slug]">) {
  const rule = ruleBySlug((await params).slug);
  if (!rule) notFound();

  const index = RULES.indexOf(rule);
  const previous = RULES[index - 1];
  const next = RULES[index + 1];
  const url = `${SITE.url}/rules/${rule.slug}`;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        headline: `${rule.rule_id}: ${rule.name}`,
        description: describe(rule),
        url,
        inLanguage: "en",
        proficiencyLevel: "Beginner",
        about: { "@type": "Thing", name: `${rule.cwe_id}: ${rule.cwe_name}`, sameAs: cweUrl(rule.cwe_id) },
        isPartOf: { "@id": `${SITE.url}/#website` },
        publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "Rules", item: `${SITE.url}/rules` },
          { "@type": "ListItem", position: 3, name: rule.rule_id, item: url },
        ],
      },
    ],
  };

  return (
    <article className="mx-auto max-w-3xl px-4 pt-8 sm:pt-12">
      <JsonLd data={structuredData} />

      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link href="/rules" className="hover:text-brand hover:underline">
              Rules
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronIcon className="size-4" />
          </li>
          <li>
            <span aria-current="page">{rule.rule_id}</span>
          </li>
        </ol>
      </nav>

      <header className="mt-4">
        <h1 className="text-[32px] leading-tight font-semibold tracking-tight sm:text-4xl">{rule.name}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span className="font-mono text-muted">Rule {rule.rule_id}</span>
          <span className="flex items-center gap-1.5">
            <span className="text-muted">Severity</span>
            <SeverityBadge severity={rule.severity} size="sm" />
          </span>
          <a
            href={cweUrl(rule.cwe_id)}
            className="inline-flex items-center gap-1 text-brand underline"
            target="_blank"
            rel="noreferrer"
          >
            {rule.cwe_id}: {rule.cwe_name}
            <ExternalIcon className="size-3.5" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
        <p className="mt-6 text-lg text-pretty">{rule.what.replace(/^This line /, "PySentinel flags code that ")}</p>
      </header>

      <section aria-labelledby="example-heading" className="mt-10">
        <h2 id="example-heading" className="text-2xl font-semibold tracking-tight">
          What it looks like
        </h2>
        <div className="mt-4">
          <CodeBlock code={rule.example} tone="insecure" label="Flagged by PySentinel" />
        </div>
      </section>

      <section aria-labelledby="why-heading" className="mt-10">
        <h2 id="why-heading" className="text-2xl font-semibold tracking-tight">
          Why it matters
        </h2>
        <p className="mt-3 text-lg text-pretty">{rule.why}</p>
      </section>

      <section aria-labelledby="fix-heading" className="mt-10">
        <h2 id="fix-heading" className="text-2xl font-semibold tracking-tight">
          How to fix it
        </h2>
        <p className="mt-3 text-lg text-pretty">{rule.fix}</p>
        <div className="mt-4">
          <CodeBlock code={rule.safe_example} tone="safer" label="Safer: passes every PySentinel rule" />
        </div>
      </section>

      <section aria-labelledby="limits-heading" className="mt-10 rounded-2xl bg-surface p-6">
        <h2 id="limits-heading" className="flex items-center gap-2 text-lg font-semibold">
          <InfoIcon className="text-brand" />
          What this rule does not catch
        </h2>
        <p className="mt-2 text-muted">{rule.limitations}</p>
      </section>

      <div className="mt-10 flex flex-col items-start gap-4 rounded-2xl border border-border p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold">Does your project have this problem?</h2>
          <p className="mt-1 text-muted">Upload your .py files and find out in seconds.</p>
        </div>
        <Link
          href="/#scan"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark"
        >
          Scan your project <ArrowRightIcon className="size-4" />
        </Link>
      </div>

      <nav aria-label="Other rules" className="mt-10 grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
        {previous ? (
          <Link href={`/rules/${previous.slug}`} className="group rounded-xl p-3 hover:bg-surface">
            <span className="text-sm text-muted">Previous rule</span>
            <span className="mt-1 block font-medium group-hover:text-brand">
              {previous.rule_id}: {previous.name}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/rules/${next.slug}`} className="group rounded-xl p-3 text-right hover:bg-surface">
            <span className="text-sm text-muted">Next rule</span>
            <span className="mt-1 block font-medium group-hover:text-brand">
              {next.rule_id}: {next.name}
            </span>
          </Link>
        )}
      </nav>
    </article>
  );
}
