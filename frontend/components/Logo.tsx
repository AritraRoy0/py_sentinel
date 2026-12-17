// The PySentinel mark: a shield with a check. The same drawing is app/icon.svg.

export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" className={className}>
      <path d="M16 2.5 4.5 7v8.3c0 6.9 4.9 12.6 11.5 14.2 6.6-1.6 11.5-7.3 11.5-14.2V7z" fill="#1d4ed8" />
      <path
        d="m10.6 16.3 3.7 3.7 7.1-7.4"
        fill="none"
        stroke="#fff"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
