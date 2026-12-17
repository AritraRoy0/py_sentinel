import Link from "next/link";
import { Suspense } from "react";
import { LogoMark } from "./Logo";
import { NavLinks, StaticNavLinks } from "./NavLinks";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-white/90 backdrop-blur print:hidden">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-4">
        <Link href="/" className="flex items-center gap-2 rounded-md text-lg font-semibold tracking-tight text-ink">
          <LogoMark />
          PySentinel
        </Link>
        <Suspense fallback={<StaticNavLinks />}>
          <NavLinks />
        </Suspense>
      </nav>
    </header>
  );
}
