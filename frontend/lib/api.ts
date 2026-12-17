const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type Health = {
  status: string;
};

export async function getHealth(): Promise<Health> {
  const response = await fetch(`${API_URL}/api/health`);

  if (!response.ok) {
    throw new Error(`API returned ${response.status}`);
  }

  return response.json();
}