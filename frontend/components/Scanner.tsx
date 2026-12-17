"use client";

import { useRouter } from "next/navigation";
import { useCallback, useId, useLayoutEffect, useState } from "react";
import { createScan } from "@/lib/api";
import {
  MAX_TOTAL_BYTES,
  fileError,
  fileKey,
  fileKind,
  formatSize,
  selectionErrors,
  totalSize,
  type SelectedFile,
} from "@/lib/validation";
import FileDropZone from "./FileDropZone";
import FileList from "./FileList";
import { AlertIcon, ArrowRightIcon, SparkIcon, Spinner } from "./icons";

const SAMPLE_FILES = ["requirements.txt", "vulnerable_app.py"];

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

export default function Scanner() {
  const router = useRouter();
  const headingId = useId();
  const hintId = useId();
  const [selected, setSelected] = useState<SelectedFile[]>([]);
  const [scanning, setScanning] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [finished, setFinished] = useState(false);
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const [announcement, setAnnouncement] = useState("");

  // Next.js keeps this page in the DOM after moving to the report. Once a scan has succeeded,
  // clear the form as the page is hidden, so "New scan" always opens an empty, ready form.
  useLayoutEffect(() => {
    if (!finished) return;
    return () => {
      setSelected([]);
      setScanning(false);
      setServerErrors([]);
      setAnnouncement("");
      setFinished(false);
    };
  }, [finished]);

  const groupErrors = selectionErrors(selected);
  const hasErrors = groupErrors.length > 0 || selected.some((s) => s.error !== null);
  const canScan = selected.length > 0 && !hasErrors && !scanning;
  const busy = scanning || loadingSample;
  const total = totalSize(selected);
  const pythonCount = selected.filter((s) => fileKind(s.file.name) === "python").length;
  const hasRequirements = selected.some((s) => fileKind(s.file.name) === "requirements");

  const addFiles = useCallback(
    (files: File[]) => {
      if (files.length === 0) return;

      // The same file added twice (same name, size and date) is ignored
      const known = new Set(selected.map((item) => fileKey(item.file)));
      const added: SelectedFile[] = [];
      for (const file of files) {
        if (known.has(fileKey(file))) continue;
        known.add(fileKey(file));
        added.push({ id: crypto.randomUUID(), file, error: fileError(file) });
      }

      setSelected((current) => [...current, ...added]);
      setServerErrors([]);

      const skipped = files.length - added.length;
      const problems = added.filter((item) => item.error !== null).length;
      setAnnouncement(
        `${plural(added.length, "file")} added.` +
          (problems > 0 ? ` ${problems} need${problems === 1 ? "s" : ""} attention.` : "") +
          (skipped > 0 ? ` ${plural(skipped, "file")} already in the list.` : ""),
      );
    },
    [selected],
  );

  function removeFile(id: string) {
    const removed = selected.find((item) => item.id === id);
    setSelected((current) => current.filter((item) => item.id !== id));
    setServerErrors([]);
    if (removed) setAnnouncement(`${removed.file.name} removed.`);
  }

  function clearAll() {
    setSelected([]);
    setServerErrors([]);
    setAnnouncement("All files removed.");
  }

  async function loadSample() {
    setLoadingSample(true);
    setServerErrors([]);
    try {
      const files = await Promise.all(
        SAMPLE_FILES.map(async (name) => {
          const response = await fetch(`/samples/${name}`);
          if (!response.ok) throw new Error(`Could not load ${name}`);
          return new File([await response.blob()], name, { type: "text/plain" });
        }),
      );
      setSelected(files.map((file) => ({ id: crypto.randomUUID(), file, error: fileError(file) })));
      setAnnouncement("Sample project added: 2 files. Press Scan project to see its report.");
    } catch {
      setServerErrors(["The sample project could not be loaded. Check your connection and try again."]);
    }
    setLoadingSample(false);
  }

  async function startScan() {
    setScanning(true);
    setServerErrors([]);
    setAnnouncement("Scanning…");

    try {
      const result = await createScan(selected.map((item) => item.file));
      if (result.ok) {
        setAnnouncement("Report ready.");
        setFinished(true);
        router.push(`/report/${result.scanId}`);
        return;
      }
      // The server rejected the upload: attach each message to its file where possible
      setSelected((current) =>
        current.map((item) => {
          const match = result.errors.find((error) => error.file_name === item.file.name);
          return match ? { ...item, error: match.message } : item;
        }),
      );
      setServerErrors(result.errors.filter((error) => error.file_name === null).map((error) => error.message));
      setAnnouncement("The upload needs changes before it can be scanned.");
    } catch {
      setServerErrors(["PySentinel could not be reached. Check your connection and try again."]);
      setAnnouncement("The scan could not start.");
    }
    setScanning(false);
  }

  const messages = [...groupErrors, ...serverErrors];
  const hint =
    selected.length === 0
      ? "Add at least one file to start."
      : hasErrors
        ? "Remove the files marked in red to continue."
        : `Ready to scan ${plural(selected.length, "file")}.`;

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-2xl border border-border bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_-12px_rgba(16,24,40,0.12)] sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id={headingId} className="text-lg font-semibold">
          Project files
        </h2>
        {selected.length > 0 && (
          <button
            type="button"
            onClick={clearAll}
            disabled={busy}
            className="rounded-md px-2 py-1 text-sm font-medium text-brand hover:bg-brand-soft disabled:opacity-50"
          >
            Clear all
          </button>
        )}
      </div>

      <FileDropZone onFilesAdded={addFiles} disabled={busy} />
      <FileList files={selected} onRemove={removeFile} disabled={busy} />

      {selected.length > 0 && (
        <div className="mt-3 flex items-center gap-3 text-sm text-muted">
          <div aria-hidden="true" className="h-1.5 flex-1 overflow-hidden rounded-full bg-code">
            <div
              className={`h-full rounded-full ${total > MAX_TOTAL_BYTES ? "bg-danger" : "bg-brand"}`}
              style={{ width: `${Math.min(100, (total / MAX_TOTAL_BYTES) * 100)}%` }}
            />
          </div>
          <span>
            {formatSize(total)} of 4 MB
            {!hasRequirements && pythonCount > 0 && " · no requirements.txt, so packages won't be checked"}
          </span>
        </div>
      )}

      {messages.length > 0 && (
        <div role="alert" className="mt-4 flex gap-3 rounded-xl border border-danger/30 bg-danger-soft p-4 text-danger">
          <AlertIcon className="mt-0.5 size-5" />
          <div className="space-y-1 font-medium">
            {messages.map((message) => (
              <p key={message}>{message}</p>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={startScan}
            disabled={!canScan}
            aria-describedby={hintId}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-6 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-brand/50 sm:w-auto"
          >
            {scanning ? (
              <>
                <Spinner /> Scanning…
              </>
            ) : (
              <>
                Scan project <ArrowRightIcon />
              </>
            )}
          </button>
          <p id={hintId} className="mt-2 text-sm text-muted">
            {scanning
              ? "Checking your packages and reading your code. This usually takes a few seconds."
              : hint}
          </p>
        </div>

        <button
          type="button"
          onClick={loadSample}
          disabled={busy}
          className="flex items-center justify-center gap-2 self-start rounded-lg px-3 py-2 text-sm font-medium text-brand hover:bg-brand-soft disabled:opacity-50 sm:self-auto"
        >
          {loadingSample ? <Spinner className="size-4" /> : <SparkIcon className="size-4" />}
          No files handy? Try a sample project
        </button>
      </div>

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}
