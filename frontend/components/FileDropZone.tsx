"use client";

import { useEffect, useId, useRef, useState } from "react";
import { UploadIcon } from "./icons";

type Props = {
  onFilesAdded: (files: File[]) => void;
  disabled: boolean;
};

function hasFiles(event: DragEvent): boolean {
  return Array.from(event.dataTransfer?.types ?? []).includes("Files");
}

export default function FileDropZone({ onFilesAdded, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const rulesId = useId();
  const [dragging, setDragging] = useState(false);

  // Files can be dropped anywhere on the page. Without this, a drop that misses the box makes
  // the browser open the file and leave PySentinel, losing the list.
  useEffect(() => {
    let depth = 0; // dragenter and dragleave fire for every element the pointer crosses

    function onDragEnter(event: DragEvent) {
      if (!hasFiles(event)) return;
      depth += 1;
      setDragging(true);
    }
    function onDragLeave(event: DragEvent) {
      if (!hasFiles(event)) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0) setDragging(false);
    }
    function onDragOver(event: DragEvent) {
      if (hasFiles(event)) event.preventDefault();
    }
    function onDrop(event: DragEvent) {
      if (!hasFiles(event)) return;
      event.preventDefault();
      depth = 0;
      setDragging(false);
      if (!disabled) onFilesAdded(Array.from(event.dataTransfer?.files ?? []));
    }

    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("drop", onDrop);
    };
  }, [disabled, onFilesAdded]);

  function handleChoose(event: React.ChangeEvent<HTMLInputElement>) {
    onFilesAdded(Array.from(event.target.files ?? []));
    event.target.value = ""; // lets the user choose the same file again after removing it
  }

  return (
    <div
      className={`relative rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors sm:py-10 ${
        dragging ? "border-brand bg-brand-soft" : "border-line/60 bg-surface"
      } ${disabled ? "opacity-60" : ""}`}
    >
      <span
        className={`mx-auto mb-3 flex size-12 items-center justify-center rounded-full transition-colors ${
          dragging ? "bg-brand text-white" : "bg-white text-brand ring-1 ring-border"
        }`}
      >
        <UploadIcon className="size-6" />
      </span>
      <p className="font-medium">{dragging ? "Drop your files to add them" : "Drag your files here, or"}</p>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        aria-describedby={rulesId}
        className="mt-3 rounded-lg border border-line bg-white px-4 py-2 font-medium text-ink shadow-sm transition-colors hover:border-brand hover:text-brand disabled:cursor-not-allowed"
      >
        Choose files
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".py,.txt"
        onChange={handleChoose}
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
      />
      <p id={rulesId} className="mx-auto mt-4 max-w-md text-sm text-balance text-muted">
        One requirements.txt and up to 24 .py files. Each file up to 500&nbsp;KB, 4&nbsp;MB in total.
      </p>
    </div>
  );
}
