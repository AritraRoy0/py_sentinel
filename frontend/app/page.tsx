import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Scanner from "@/components/Scanner";
import SeverityBadge from "@/components/SeverityBadge";
import {
  ArrowRightIcon,
  CheckIcon,
  ClockIcon,
  EyeOffIcon,
  FileCodeIcon,
  LinkIcon,
  LockIcon,
  PackageIcon,
  ShieldCheckIcon,
} from "@/components/icons";
import { RULES } from "@/lib/rules";
import { SITE, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: SITE.title,
  description: SITE.description,
  path: "/",
  absoluteTitle: true,
});

const STEPS = [
  {
    title: "Upload your files",
    text: "Add your requirements.txt and .py files. Nothing is installed, imported or run.",
  },
  {
    title: "PySentinel checks them",
    text: "Pinned packages are looked up in the OSV.dev vulnerability database, and your code is read for 10 insecure patterns.",
  },
  {
    title: "Fix what matters first",
    text: "One report, sorted from Critical to Low, says what is wrong, why it matters and exactly how to fix it.",
  },
];

const PRIVACY = [
  {
    icon: LockIcon,
    title: "Your code is never run",
    text: "Files are parsed into a syntax tree and inspected. No uploaded code is imported or executed.",
  },
  {
    icon: EyeOffIcon,
    title: "Files are not stored",
    text: "Uploads are held in memory during the scan only. The report keeps just the lines that have a finding.",
  },
  {
    icon: ClockIcon,
    title: `Deleted after ${SITE.retentionDays} days`,
    text: `Reports, and everything in them, are removed automatically ${SITE.retentionDays} days after the scan.`,
  },
  {
    icon: LinkIcon,
    title: "Private links",
    text: "Each report has a random address that cannot be guessed. Only people you share it with can open it.",
  },
];

const FAQ = [
  {
    question: "Which files can I upload?",
    answer:
      "One requirements.txt and up to 24 .py files, each up to 500 KB and 4 MB in total. You can upload only " +
      ".py files, only a requirements.txt, or both.",
  },
  {
    question: "Is my code run or stored?",
    answer:
      "No. PySentinel reads your code as a syntax tree and never runs it. Uploaded files are held in memory " +
      `while the scan runs and are not saved. The report keeps only the lines that have a finding, and it is ` +
      `deleted after ${SITE.retentionDays} days.`,
  },
  {
    question: "Why is a package listed as “not checked”?",
    answer:
      "PySentinel needs one exact version to look up, such as requests==2.32.4. A line like django>=4.2 allows " +
      "many versions, so it is listed with a reminder to pin it instead.",
  },
  {
    question: "Where does the vulnerability data come from?",
    answer:
      "Package vulnerabilities come from OSV.dev, an open vulnerability database that includes the GitHub " +
      "Advisory Database and the Python Packaging Advisory Database. Each code rule links to its entry in " +
      "MITRE's Common Weakness Enumeration (CWE).",
  },
  {
    question: "Does PySentinel find every security problem?",
    answer:
      "No tool can. PySentinel looks for 10 common insecure patterns and for known package vulnerabilities, and " +
      "each rule page lists what that rule cannot catch. Use it alongside code review and testing, not " +
      "instead of them.",
  },
  {
    question: "Can I share or save a report?",
    answer:
      `Yes. Every report has its own link that works for ${SITE.retentionDays} days, and you can download it ` +
      "as JSON or print it.",
  },
];

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      name: SITE.name,
      url: SITE.url,
      description: SITE.description,
      inLanguage: "en",
    },
    {
      "@type": "WebApplication",
      name: SITE.name,
      url: SITE.url,
      description: SITE.description,
      applicationCategory: "SecurityApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      featureList: [
        "Checks pinned packages in requirements.txt against the OSV.dev vulnerability database",
        "Finds 10 insecure Python code patterns, each mapped to a CWE entry",
        "Explains what is wrong, why it matters and how to fix each finding",
        "Recommends one upgrade per package that fixes its known vulnerabilities",
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={STRUCTURED_DATA} />

      <section className="border-b border-border bg-linear-to-b from-brand-soft via-white to-white">
        <div className="mx-auto max-w-3xl px-4 pt-12 pb-10 sm:pt-16">
          <p className="mx-auto flex w-fit items-center gap-1.5 rounded-full border border-brand/20 bg-white px-3 py-1 text-sm font-medium text-brand">
            <ShieldCheckIcon className="size-4" />
            Python security scanner
          </p>
          <h1 className="mt-5 text-center text-[34px] leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
            Find security problems in your Python project
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-center text-lg text-pretty text-muted">
            Upload your requirements.txt and .py files. PySentinel checks your packages for known vulnerabilities
            and your code for insecure patterns, then explains how to fix each one in plain language.
          </p>
          <ul className="mx-auto mt-6 flex max-w-2xl flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted">
            {["Your code is never run", "No account needed", `Reports deleted after ${SITE.retentionDays} days`].map(
              (point) => (
                <li key={point} className="flex items-center gap-1.5">
                  <CheckIcon className="size-4 text-ok" />
                  {point}
                </li>
              ),
            )}
          </ul>

          <div id="scan" className="mt-10 scroll-mt-24">
            <Scanner />
          </div>
        </div>
      </section>

      <section aria-labelledby="how-heading" className="mx-auto max-w-5xl px-4 pt-20">
        <h2 id="how-heading" className="text-center text-3xl font-semibold tracking-tight">
          How it works
        </h2>
        <ol className="mt-10 grid gap-6 sm:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-border p-6">
              <span className="flex size-9 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">
                {index + 1}
              </span>
              <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="checks-heading" className="mx-auto max-w-5xl px-4 pt-20">
        <h2 id="checks-heading" className="text-center text-3xl font-semibold tracking-tight">
          What PySentinel checks
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-muted">
          Two checks in one scan: the packages your project depends on, and the code you wrote.
        </p>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <article className="flex flex-col rounded-2xl border border-border p-6">
            <span className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <PackageIcon className="size-6" />
            </span>
            <h3 className="mt-4 text-xl font-semibold">Known vulnerabilities in your packages</h3>
            <p className="mt-2 text-muted">
              Every package pinned in your requirements.txt is looked up in{" "}
              <a href="https://osv.dev" className="text-brand underline" rel="noreferrer">
                OSV.dev
              </a>
              , which collects published security advisories for Python packages.
            </p>
            <ul className="mt-5 space-y-3">
              {[
                "Each vulnerability with its severity, a summary and a link to the advisory",
                "One upgrade per package that fixes every known issue it can",
                "Lines without an exact version listed, so you can pin them and check again",
              ].map((point) => (
                <li key={point} className="flex gap-2.5">
                  <CheckIcon className="mt-0.5 size-5 text-ok" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <figure className="mt-8 rounded-xl border border-border bg-surface p-4 lg:mt-auto">
              <figcaption className="text-sm font-medium text-muted">Example from a report</figcaption>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                <PackageIcon className="text-brand" />
                <span className="font-mono font-semibold">requests</span>
                <span className="flex items-center gap-2 font-mono text-sm">
                  <span className="rounded bg-danger-soft px-1.5 py-0.5 text-danger">2.30.0</span>
                  <ArrowRightIcon className="size-4 text-muted" />
                  <span className="sr-only">upgrade to</span>
                  <span className="rounded bg-ok-soft px-1.5 py-0.5 text-ok">2.33.0</span>
                </span>
              </div>
              <p className="mt-2 text-sm text-muted">One upgrade fixes all 4 known vulnerabilities in this version.</p>
            </figure>
          </article>

          <article className="rounded-2xl border border-border p-6">
            <span className="flex size-11 items-center justify-center rounded-xl bg-code text-ink">
              <FileCodeIcon className="size-6" />
            </span>
            <h3 className="mt-4 text-xl font-semibold">{RULES.length} insecure patterns in your code</h3>
            <p className="mt-2 text-muted">
              Each .py file is read as a syntax tree and checked against these rules, each linked to its CWE entry.
            </p>
            <ul className="mt-5 divide-y divide-border">
              {RULES.map((rule) => (
                <li key={rule.rule_id}>
                  <Link
                    href={`/rules/${rule.slug}`}
                    className="group flex items-center gap-3 py-2 hover:text-brand"
                  >
                    <span className="w-12 font-mono text-sm text-muted">{rule.rule_id}</span>
                    <span className="flex-1 group-hover:underline">{rule.name}</span>
                    <SeverityBadge severity={rule.severity} size="sm" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/rules"
              className="mt-4 inline-flex items-center gap-1 font-medium text-brand hover:underline"
            >
              How each rule works <ArrowRightIcon className="size-4" />
            </Link>
          </article>
        </div>
      </section>

      <section aria-labelledby="privacy-heading" className="mx-auto max-w-5xl px-4 pt-20">
        <div className="rounded-3xl bg-ink px-6 py-12 text-white sm:px-10">
          <h2 id="privacy-heading" className="text-3xl font-semibold tracking-tight">
            Built to keep your code private
          </h2>
          <p className="mt-3 max-w-2xl text-gray-300">
            A security tool should not become a security risk. PySentinel is designed to see as little of your
            code as possible, for as short a time as possible.
          </p>
          <ul className="mt-10 grid gap-8 sm:grid-cols-2">
            {PRIVACY.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1 text-gray-300">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="faq-heading" className="mx-auto max-w-3xl px-4 pt-20">
        <h2 id="faq-heading" className="text-center text-3xl font-semibold tracking-tight">
          Questions and answers
        </h2>
        <div className="mt-10 divide-y divide-border rounded-2xl border border-border">
          {FAQ.map(({ question, answer }) => (
            <details key={question} className="group px-5">
              <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 font-medium">
                {question}
                <ArrowRightIcon className="size-5 text-muted transition-transform group-open:rotate-90" />
              </summary>
              <p className="pb-5 text-muted">{answer}</p>
            </details>
          ))}
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-2xl font-semibold tracking-tight">Ready to check your project?</h2>
          <a
            href="#scan"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand px-6 py-3 font-semibold text-white shadow-sm hover:bg-brand-dark"
          >
            Scan your files <ArrowRightIcon />
          </a>
        </div>
      </section>
    </>
  );
}
