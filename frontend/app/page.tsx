"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import FileDropZone from "@/components/FileDropZone";
import FileList from "@/components/FileList";
import { createScan } from "@/lib/api";
import { fileError, selectionErrors, type SelectedFile } from "@/lib/validation";

export default function UploadPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<SelectedFile[]>([]);
  const [scanning, setScanning] = useState(false);
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const [announcement, setAnnouncement] = useState("");

  const groupErrors = selectionErrors(selected);
  const hasErrors = groupErrors.length > 0 || selected.some((s) => s.error !== null);
  const canScan = selected.length > 0 && !hasErrors && !scanning;

  function addFiles(files: File[]) {
    const added = files.map((file) => ({ id: crypto.randomUUID(), file, error: fileError(file) }));
    setSelected((current) => [...current, ...added]);
    setServerErrors([]);

    const problems = added.filter((item) => item.error !== null).length;
    setAnnouncement(
      `${added.length} file${added.length === 1 ? "" : "s"} added.` +
        (problems > 0 ? ` ${problems} need${problems === 1 ? "s" : ""} attention.` : ""),
    );
  }

  function removeFile(id: string) {
    setSelected((current) => current.filter((item) => item.id !== id));
    setServerErrors([]);
  }

  async function startScan() {
    setScanning(true);
    setServerErrors([]);
    setAnnouncement("Scanning…");

    try {
      const result = await createScan(selected.map((item) => item.file));
      if (result.ok) {
        setAnnouncement("Report ready.");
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

  return (
    <>
      <h1 className="text-[28px] font-semibold">Scan a Python project</h1>
      <p className="mt-2 mb-6 text-muted">
        Upload your requirements.txt and .py files. PySentinel checks your packages for known
        vulnerabilities and your code for insecure patterns, and explains how to fix each one. Your
        code is never run or stored.
      </p>

      <h2 id="files-heading" className="mb-2 text-lg font-semibold">
        Project files
      </h2>
      <FileDropZone onFilesAdded={addFiles} disabled={scanning} />
      <FileList files={selected} onRemove={removeFile} disabled={scanning} />

      {messages.length > 0 && (
        <div role="alert" className="mt-4 text-danger">
          {messages.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={startScan}
        disabled={!canScan}
        className="mt-6 rounded-md bg-brand px-6 py-3 font-semibold text-white disabled:opacity-50"
      >
        {scanning ? "Scanning…" : "Scan project"}
      </button>

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  );
}
