"use client";

import { useEffect, useState } from "react";
import { getHealth } from "@/lib/api";

export default function Home() {
  const [status, setStatus] = useState("Checking the API…");

  useEffect(() => {
    getHealth()
      .then((data) => setStatus(`API status: ${data.status}`))
      .catch(() => setStatus("Could not reach the API. Is the Django server running?"));
  }, []);

  return (
    <main className="mx-auto w-full max-w-[720px] p-8">
      <h1 className="text-[28px] font-semibold">PySentinel</h1>
      <p role="status" className="mt-4">
        {status}
      </p>
    </main>
  );
}