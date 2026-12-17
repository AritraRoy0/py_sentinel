"use client";

import { useRef, useState } from "react";

type Props = {
  onFilesAdded: (files: File[]) => void;
  disabled: boolean;
};

export default function FileDropZone({ onFilesAdded, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (!disabled) {
      onFilesAdded(Array.from(event.dataTransfer.files));
    }
  }

  function handleChoose(event: React.ChangeEvent<HTMLInputElement>) {
    onFilesAdded(Array.from(event.target.files ?? []));
    event.target.value = ""; // lets the user choose the same file again after removing it
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`rounded-lg border-2 border-dashed p-8 text-center ${
        dragging ? "border-brand bg-blue-50" : "border-line"
      }`}
    >
      <p className="mb-4">Drag your files here, or</p>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        aria-describedby="file-rules"
        className="rounded-md border border-line px-4 py-2 font-medium disabled:opacity-50"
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
      />
      <p id="file-rules" className="mt-4 text-sm text-muted">
        One requirements.txt and up to 24 .py files. Each file up to 500 KB, 4 MB in total.
      </p>
    </div>
  );
}
