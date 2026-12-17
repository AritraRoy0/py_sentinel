/** Grey placeholder shapes in the report's layout, shown while the report loads. */
export default function ReportSkeleton() {
  const block = "animate-pulse rounded-lg bg-code";
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:pt-12" aria-busy="true">
      <p role="status" className="sr-only">
        Loading report…
      </p>
      <div aria-hidden="true">
        <div className={`${block} h-4 w-32`} />
        <div className={`${block} mt-3 h-9 w-64`} />
        <div className={`${block} mt-3 h-4 w-80 max-w-full`} />
        <div className="mt-5 flex gap-2">
          <div className={`${block} h-9 w-36`} />
          <div className={`${block} h-9 w-32`} />
        </div>
        <div className={`${block} mt-8 h-24 w-full rounded-2xl`} />
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[0, 1, 2, 3, 4].map((n) => (
            <div key={n} className={`${block} h-24 rounded-xl`} />
          ))}
        </div>
        <div className="mt-10 space-y-3">
          {[0, 1, 2].map((n) => (
            <div key={n} className={`${block} h-20 rounded-xl`} />
          ))}
        </div>
      </div>
    </div>
  );
}
