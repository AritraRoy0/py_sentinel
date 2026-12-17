const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type Health = {
  status: string;
};

export type UploadError = {
  file_name: string | null;
  message: string;
};

export type CreateScanResult =
  | { ok: true; scanId: string }
  | { ok: false; errors: UploadError[] };

export async function getHealth(): Promise<Health> {
  const response = await fetch(`${API_URL}/api/health`);

  if (!response.ok) {
    throw new Error(`API returned ${response.status}`);
  }

  return response.json();
}

export async function createScan(files: File[]): Promise<CreateScanResult> {
  const body = new FormData();
  for (const file of files) {
    body.append("files", file);
  }

  const response = await fetch(`${API_URL}/api/scans`, { method: "POST", body });

  if (response.status === 201) {
    const data = await response.json();
    return { ok: true, scanId: data.scan_id };
  }
  if (response.status === 400) {
    const data = await response.json();
    return { ok: false, errors: data.errors };
  }
  throw new Error(`API returned ${response.status}`);
}
