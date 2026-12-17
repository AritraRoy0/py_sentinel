import { Suspense } from "react";
import ReportLoader from "@/components/ReportLoader";

export default function ReportPage() {
  return (
    <Suspense fallback={<p role="status">Loading report…</p>}>
      <ReportLoader />
    </Suspense>
  );
}
