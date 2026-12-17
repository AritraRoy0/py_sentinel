"use client";

import Link from "next/link";
import { AlertIcon } from "@/components/icons";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 pt-20 text-center">
      <AlertIcon className="mx-auto size-10 text-danger" />
      <h1 className="mt-4 text-[28px] font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-3 text-muted">This page could not be shown. Try again, or start a new scan.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-lg bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark"
        >
          Try again
        </button>
        <Link href="/" className="rounded-lg border border-line px-5 py-2.5 font-medium hover:border-brand hover:text-brand">
          Go to the home page
        </Link>
      </div>
    </div>
  );
}
