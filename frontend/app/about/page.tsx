import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { ArrowRightIcon } from "@/components/icons";
import { RULES } from "@/lib/rules";
import { SITE, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About PySentinel: how the scan works and what happens to your code",
  absoluteTitle: true,
  description:
    "How PySentinel checks Python packages and code without running it, what it stores, when reports are " +
    "deleted, and what an automated scan cannot find.",
  path: "/about",
});

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-12">
      <h2 id={id} className="text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      <div className="mt-4 space-y-4 text-lg text-pretty [&_ul]:space-y-2 [&_ul>li]:ml-5 [&_ul>li]:list-disc [&_ul>li]:pl-1">
        {children}
      </div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:pt-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "About PySentinel",
          url: `${SITE.url}/about`,
          isPartOf: { "@id": `${SITE.url}/#website` },
        }}
      />
      <h1 className="text-[32px] leading-tight font-semibold tracking-tight sm:text-4xl">About PySentinel</h1>
      <p className="mt-4 text-lg text-muted">
        PySentinel helps Python developers find and fix two common kinds of security problem: packages with
        published vulnerabilities, and risky patterns in their own code. Every finding comes with a plain-language
        explanation of what is wrong, why it matters and how to fix it.
      </p>

      <Section id="how-heading" title="How a scan works">
        <ol className="space-y-4">
          <li>
            <strong>1. Your upload is checked.</strong> Only one requirements.txt and up to 24 .py files are
            accepted, each up to 500 KB and 4 MB in total. The server checks this again even when your browser
            already has.
          </li>
          <li>
            <strong>2. Packages are looked up.</strong> Every line pinned to an exact version, such as
            requests==2.30.0, is sent to{" "}
            <a href="https://osv.dev" className="text-brand underline" rel="noreferrer">
              OSV.dev
            </a>{" "}
            in one batch. Only package names and versions leave PySentinel, never your code. If OSV.dev cannot be
            reached, the report says so and still shows your code findings.
          </li>
          <li>
            <strong>3. Code is read, not run.</strong> Each .py file is parsed into a syntax tree with Python&apos;s
            own ast module and checked against{" "}
            <Link href="/rules" className="text-brand underline">
              {RULES.length} rules
            </Link>
            . A file with a syntax error is listed as not scanned, and the other files are still checked.
          </li>
          <li>
            <strong>4. One report is built.</strong> Findings from both checks are merged, sorted from Critical
            to Low, and counted. Each vulnerable package gets one recommended upgrade that fixes everything it can.
          </li>
        </ol>
      </Section>

      <Section id="privacy-heading" title="What happens to your code">
        <ul>
          <li>Uploaded files are held in memory while the scan runs and are not saved.</li>
          <li>
            The report stores only what it needs: file names and sizes, package names and versions, and the single
            line of code for each finding.
          </li>
          <li>
            Reports are deleted {SITE.retentionDays} days after the scan. An expired link shows &quot;Report not
            found&quot;.
          </li>
          <li>
            Each report address contains a random ID that cannot be guessed, and report pages ask search engines
            not to index them.
          </li>
          <li>There are no accounts, and no tracking or advertising scripts.</li>
        </ul>
      </Section>

      <Section id="limits-heading" title="What PySentinel cannot do">
        <p>
          Automated scanning catches common mistakes quickly, but it is not a complete security review. Be aware
          that PySentinel:
        </p>
        <ul>
          <li>
            only checks packages pinned with ==, because a range such as django&gt;=4.2 does not say which version
            you install. Those lines are listed so you can pin them.
          </li>
          <li>
            does not follow data through your program. A query built on one line and run on the next is not
            connected, so some problems are missed.
          </li>
          <li>
            can report a pattern that is safe in your situation, such as MD5 used only as a checksum. Each{" "}
            <Link href="/rules" className="text-brand underline">
              rule page
            </Link>{" "}
            explains exactly what it does and does not catch.
          </li>
          <li>only knows about vulnerabilities that have been published to OSV.dev.</li>
        </ul>
      </Section>

      <Section id="sources-heading" title="Data sources">
        <ul>
          <li>
            Package vulnerabilities:{" "}
            <a href="https://osv.dev" className="text-brand underline" rel="noreferrer">
              OSV.dev
            </a>
            , which includes the GitHub Advisory Database and the Python Packaging Advisory Database.
          </li>
          <li>
            Weakness categories:{" "}
            <a href="https://cwe.mitre.org" className="text-brand underline" rel="noreferrer">
              MITRE Common Weakness Enumeration (CWE)
            </a>
            .
          </li>
        </ul>
      </Section>

      <div className="mt-14">
        <Link
          href="/#scan"
          className="inline-flex items-center gap-2 rounded-lg bg-brand px-6 py-3 font-semibold text-white shadow-sm hover:bg-brand-dark"
        >
          Scan your project <ArrowRightIcon />
        </Link>
      </div>
    </div>
  );
}
