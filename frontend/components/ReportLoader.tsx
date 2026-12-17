"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getReport, type Report } from "@/lib/api";
import ReportSkeleton from "./ReportSkeleton";
import ReportView from "./ReportView";
import { AlertIcon, ArrowRightIcon } from "./icons";

type LoadState =
  | { kind: "loading" }
  | { kind: "ready"; report: Report }
  | { kind: "missing" }
  | { kind: "error" };

export default function ReportLoader() {
  const { id } = useParams<{ id: string }>();
  const [state, setState] = useState<LoadState>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true; // ignore a late answer if the user has already moved to another report

    getReport(id)
      .then((report) => {
        if (active) setState(report ? { kind: "ready", report } : { kind: "missing" });
      })
      .catch(() => {
        if (active) setState({ kind: "error" });
      });

    return () => {
      active = false;
    };
  }, [id, attempt]);

  if (state.kind === "loading") {
    return <ReportSkeleton />;
  }
  if (state.kind === "missing") {
    return (
      <div className="mx-auto max-w-xl px-4 pt-16 text-center">
        <h1 className="text-[28px] font-semibold tracking-tight">Report not found</h1>
        <p className="mt-3 text-muted">This report does not exist or has expired. Reports are kept for 30 days.</p>
        <Link
          href="/#scan"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark"
        >
          Start a new scan <ArrowRightIcon className="size-4" />
        </Link>
      </div>
    );
  }
  if (state.kind === "error") {
    return (
      <div className="mx-auto max-w-xl px-4 pt-16 text-center">
        <AlertIcon className="mx-auto size-10 text-danger" />
        <p role="alert" className="mt-4 font-medium text-danger">
          PySentinel could not be reached. Check your connection and reload the page.
        </p>
        <button
          type="button"
          onClick={() => {
            setState({ kind: "loading" });
            setAttempt((n) => n + 1);
          }}
          className="mt-6 rounded-lg border border-line px-5 py-2.5 font-medium hover:border-brand hover:text-brand"
        >
          Try again
        </button>
      </div>
    );
  }
  return <ReportView report={state.report} />;
}
