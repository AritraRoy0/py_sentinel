import { formatSize, type SelectedFile } from "@/lib/validation";

type Props = {
  files: SelectedFile[];
  onRemove: (id: string) => void;
  disabled: boolean;
};

export default function FileList({ files, onRemove, disabled }: Props) {
  if (files.length === 0) {
    return null;
  }

  return (
    <ul aria-label="Files to scan" className="mt-6 divide-y divide-line/30 rounded-lg border border-line">
      {files.map(({ id, file, error }) => (
        <li key={id} className={`p-4 ${error ? "border-l-4 border-l-danger" : ""}`}>
          <div className="flex items-center justify-between gap-4">
            <span className="break-all font-mono text-sm">{file.name}</span>
            <span className="flex shrink-0 items-center gap-4">
              <span className="text-sm text-muted">{formatSize(file.size)}</span>
              <button
                type="button"
                onClick={() => onRemove(id)}
                disabled={disabled}
                aria-label={`Remove ${file.name}`}
                className="text-brand underline underline-offset-4 disabled:opacity-50"
              >
                Remove
              </button>
            </span>
          </div>
          {error && <p className="mt-2 text-sm text-danger">{error}</p>}
        </li>
      ))}
    </ul>
  );
}
