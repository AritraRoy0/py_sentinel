import type { Metadata } from "next";
import { Suspense } from "react";
import ReportLoader from "@/components/ReportLoader";
import ReportSkeleton from "@/components/ReportSkeleton";

// Reports are private: anyone with the link can read one, but search engines must never list them.
// next.config.ts also sends the same instruction as an X-Robots-Tag header.
export const metadata: Metadata = {
  title: "Security report",
  description: "A PySentinel security report for a Python project.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function ReportPage() {
  return (
    <Suspense fallback={<ReportSkeleton />}>
      <ReportLoader />
    </Suspense>
  );
}
