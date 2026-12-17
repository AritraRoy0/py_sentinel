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

export type Severity = "Critical" | "High" | "Medium" | "Low" | "Unknown";

type FindingBase = {
  severity: Severity;
  title: string;
  file: string;
  line: number;
  what: string;
  why: string;
  fix: string;
};

export type CodeFinding = FindingBase & {
  type: "code";
  code: string;
  rule_id: string;
  cwe_id: string;
  cwe_name: string;
};

export type DependencyFinding = FindingBase & {
  type: "dependency";
  package: string;
  version: string;
  advisory_id: string;
  advisory_url: string;
  fixed_version: string | null;
};

export type Finding = CodeFinding | DependencyFinding;

export type Report = {
  scan_id: string;
  created_at: string;
  expires_at: string;
  duration_ms: number;
  dependency_check: "complete" | "unavailable" | "not_requested";
  counts: Record<Severity, number>;
  total: number;
  findings: Finding[];
  upgrades: {
    package: string;
    current_version: string;
    recommended_version: string | null;
    vulnerabilities: number;
    without_fix: number;
  }[];
  unpinned: { package: string; version_spec: string; line: number }[];
  files: { name: string; kind: string; scanned: boolean; error_line: number | null }[];
};

/** The saved report, or null if it does not exist or has expired. */
export async function getReport(scanId: string): Promise<Report | null> {
  const response = await fetch(`${API_URL}/api/scans/${encodeURIComponent(scanId)}`);

  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`API returned ${response.status}`);
  }
  return response.json();
}
