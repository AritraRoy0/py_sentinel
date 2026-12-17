import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";

export const metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 pt-20 text-center">
      <p className="font-mono text-sm font-medium text-brand">404</p>
      <h1 className="mt-2 text-[32px] font-semibold tracking-tight">Page not found</h1>
      <p className="mt-3 text-muted">The address may be mistyped, or the page may have moved.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark"
        >
          Scan a project <ArrowRightIcon className="size-4" />
        </Link>
        <Link href="/rules" className="rounded-lg border border-line px-5 py-2.5 font-medium hover:border-brand hover:text-brand">
          Browse the rules
        </Link>
      </div>
    </div>
  );
}
