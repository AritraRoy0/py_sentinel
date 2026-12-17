import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import SeverityBadge from "@/components/SeverityBadge";
import { ArrowRightIcon, PackageIcon } from "@/components/icons";
import { RULES } from "@/lib/rules";
import { SITE, pageMetadata } from "@/lib/site";

const DESCRIPTION =
  `The ${RULES.length} insecure Python code patterns PySentinel finds, from eval() to SQL injection, each ` +
  "with its CWE, an example and a plain-language fix.";

export const metadata = pageMetadata({
  title: "Python security rules",
  description: DESCRIPTION,
  path: "/rules",
});

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name: "Python security rules",
      description: DESCRIPTION,
      url: `${SITE.url}/rules`,
      isPartOf: { "@id": `${SITE.url}/#website` },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: RULES.map((rule, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: `${rule.rule_id}: ${rule.name}`,
          url: `${SITE.url}/rules/${rule.slug}`,
        })),
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
        { "@type": "ListItem", position: 2, name: "Rules", item: `${SITE.url}/rules` },
      ],
    },
  ],
};

export default function RulesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:pt-14">
      <JsonLd data={STRUCTURED_DATA} />

      <h1 className="text-[32px] leading-tight font-semibold tracking-tight sm:text-4xl">Security rules</h1>
      <p className="mt-4 text-lg text-muted">
        PySentinel reads every uploaded .py file as a syntax tree and checks it against these {RULES.length} rules.
        Each one finds a common, risky pattern, is linked to its entry in MITRE&apos;s Common Weakness Enumeration
        (CWE), and comes with a plain-language fix.
      </p>

      <ul className="mt-10 space-y-4">
        {RULES.map((rule) => (
          <li key={rule.rule_id}>
            <Link
              href={`/rules/${rule.slug}`}
              className="group block rounded-2xl border border-border p-5 transition-colors hover:border-brand/50 hover:bg-brand-soft/40"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-mono text-sm text-muted">{rule.rule_id}</span>
                <SeverityBadge severity={rule.severity} size="sm" />
                <span className="text-sm text-muted">
                  {rule.cwe_id}: {rule.cwe_name}
                </span>
              </div>
              <h2 className="mt-2 flex items-center justify-between gap-4 text-lg font-semibold group-hover:text-brand">
                {rule.name}
                <ArrowRightIcon className="size-5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
              </h2>
              <p className="mt-1 text-muted">{rule.why}</p>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="deps-heading" className="mt-12 rounded-2xl bg-surface p-6">
        <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
          <PackageIcon />
        </span>
        <h2 id="deps-heading" className="mt-3 text-xl font-semibold">
          And the dependency check
        </h2>
        <p className="mt-2 text-muted">
          Besides these rules, every package pinned with == in your requirements.txt is looked up in the{" "}
          <a href="https://osv.dev" className="text-brand underline" rel="noreferrer">
            OSV.dev
          </a>{" "}
          vulnerability database. Each match is reported with its severity and advisory, and each package gets one
          recommended upgrade that fixes the vulnerabilities it can.
        </p>
      </section>
    </div>
  );
}
