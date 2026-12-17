import Link from "next/link";
import { SITE } from "@/lib/site";
import { LogoMark } from "./Logo";

export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-surface print:hidden">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="flex items-center gap-2 font-semibold">
            <LogoMark className="size-6" />
            PySentinel
          </p>
          <p className="mt-3 max-w-sm text-sm text-muted">
            Checks Python projects for vulnerable packages and insecure code, and explains how to fix each
            problem. Your code is read, never run, and reports are deleted after {SITE.retentionDays} days.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold">PySentinel</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/" className="text-muted hover:text-brand hover:underline">
                Scan a project
              </Link>
            </li>
            <li>
              <Link href="/rules" className="text-muted hover:text-brand hover:underline">
                Security rules
              </Link>
            </li>
            <li>
              <Link href="/about" className="text-muted hover:text-brand hover:underline">
                About and privacy
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Data sources</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a href="https://osv.dev" className="text-muted hover:text-brand hover:underline" rel="noreferrer">
                OSV.dev vulnerability database
              </a>
            </li>
            <li>
              <a href="https://cwe.mitre.org" className="text-muted hover:text-brand hover:underline" rel="noreferrer">
                MITRE CWE list
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
