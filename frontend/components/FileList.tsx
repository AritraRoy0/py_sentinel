import { fileKind, formatSize, type SelectedFile } from "@/lib/validation";
import { AlertIcon, FileCodeIcon, PackageIcon, XIcon } from "./icons";

type Props = {
  files: SelectedFile[];
  onRemove: (id: string) => void;
  disabled: boolean;
};

const KIND_LABEL = {
  requirements: "Packages to check",
  python: "Python code to scan",
  other: "Not supported",
} as const;

export default function FileList({ files, onRemove, disabled }: Props) {
  if (files.length === 0) {
    return null;
  }

  return (
    <ul aria-label="Files to scan" className="mt-4 divide-y divide-border overflow-hidden rounded-xl border border-border">
      {files.map(({ id, file, error }) => {
        const kind = fileKind(file.name);
        return (
          <li
            key={id}
            className={`flex animate-fade-in items-start gap-3 px-3 py-3 sm:px-4 ${
              error ? "border-l-4 border-l-danger bg-danger-soft" : "bg-white"
            }`}
          >
            <span
              className={`mt-0.5 flex size-9 items-center justify-center rounded-lg ${
                error ? "bg-white text-danger" : kind === "requirements" ? "bg-brand-soft text-brand" : "bg-code text-ink"
              }`}
            >
              {error ? <AlertIcon /> : kind === "requirements" ? <PackageIcon /> : <FileCodeIcon />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-sm font-medium break-all">{file.name}</p>
              <p className="mt-0.5 text-sm text-muted">
                {KIND_LABEL[kind]} · {formatSize(file.size)}
              </p>
              {error && <p className="mt-1.5 text-sm font-medium text-danger">{error}</p>}
            </div>
            <button
              type="button"
              onClick={() => onRemove(id)}
              disabled={disabled}
              aria-label={`Remove ${file.name}`}
              className="flex size-9 shrink-0 items-center justify-center gap-1 rounded-md text-sm font-medium text-brand hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-50 sm:size-auto sm:px-2 sm:py-1.5"
            >
              <XIcon className="size-4" />
              {/* On phones the icon alone keeps room for the file name; aria-label names the file */}
              <span className="hidden sm:inline">Remove</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
