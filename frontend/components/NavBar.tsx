import Link from "next/link";

export default function NavBar() {
  return (
    <header className="border-b border-line/40">
      <nav aria-label="Main" className="mx-auto flex max-w-[720px] items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-semibold text-ink">
          PySentinel
        </Link>
        <Link href="/" className="text-brand underline-offset-4 hover:underline">
          New scan
        </Link>
      </nav>
    </header>
  );
}
