"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import ReportView from "./ReportView";
import { getReport, type Report } from "@/lib/api";

type LoadState =
  | { kind: "loading" }
  | { kind: "ready"; report: Report }
  | { kind: "missing" }
  | { kind: "error" };

export default function ReportLoader() {
  const { id } = useParams<{ id: string }>();
  const [state, setState] = useState<LoadState>({ kind: "loading" });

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
  }, [id]);

  if (state.kind === "loading") {
    return <p role="status">Loading report…</p>;
  }
  if (state.kind === "missing") {
    return (
      <>
        <h1 className="text-[28px] font-semibold">Report not found</h1>
        <p className="mt-2">This report does not exist or has expired. Reports are kept for 30 days.</p>
        <Link href="/" className="mt-4 inline-block text-brand underline">
          Start a new scan
        </Link>
      </>
    );
  }
  if (state.kind === "error") {
    return (
      <p role="alert" className="text-danger">
        PySentinel could not be reached. Check your connection and reload the page.
      </p>
    );
  }
  return <ReportView report={state.report} />;
}
