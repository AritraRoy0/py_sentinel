// The same limits the server enforces (FR-2). Checking here too gives instant feedback;
// the server still checks everything, because a browser can be bypassed (NFR-5).

export const MAX_PYTHON_FILES = 24;
export const MAX_FILE_BYTES = 500 * 1024;
export const MAX_TOTAL_BYTES = 4 * 1024 * 1024;
export const REQUIREMENTS_NAME = "requirements.txt";

export type SelectedFile = {
  id: string;
  file: File;
  error: string | null;
};

export function fileError(file: File): string | null {
  if (file.name !== REQUIREMENTS_NAME && !file.name.endsWith(".py")) {
    return `${file.name} is not a .py or requirements.txt file. Remove it to continue.`;
  }
  if (file.size > MAX_FILE_BYTES) {
    return `${file.name} is larger than 500 KB. Remove it to continue.`;
  }
  return null;
}

export function selectionErrors(selected: SelectedFile[]): string[] {
  const errors: string[] = [];
  const names = selected.map((s) => s.file.name);

  if (names.filter((name) => name === REQUIREMENTS_NAME).length > 1) {
    errors.push("Upload only one requirements.txt.");
  }
  if (names.filter((name) => name.endsWith(".py")).length > MAX_PYTHON_FILES) {
    errors.push(`Upload at most ${MAX_PYTHON_FILES} .py files.`);
  }
  if (totalSize(selected) > MAX_TOTAL_BYTES) {
    errors.push("The upload is larger than 4 MB in total. Remove some files to continue.");
  }
  return errors;
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/** Identifies one file on disk, so adding the same file twice can be ignored. */
export function fileKey(file: File): string {
  return `${file.name}|${file.size}|${file.lastModified}`;
}

export function fileKind(name: string): "requirements" | "python" | "other" {
  if (name === REQUIREMENTS_NAME) return "requirements";
  if (name.endsWith(".py")) return "python";
  return "other";
}

export function totalSize(selected: SelectedFile[]): number {
  return selected.reduce((sum, s) => sum + s.file.size, 0);
}
