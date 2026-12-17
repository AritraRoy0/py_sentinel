"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const NAV_ITEMS = [
  { href: "/", label: "Scan" },
  { href: "/rules", label: "Rules" },
  { href: "/about", label: "About" },
] as const;

const LINK = "rounded-md px-2.5 py-1.5 text-[15px] font-medium transition-colors sm:px-3";

function isCurrent(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Navigation links that mark the current page for sighted and screen reader users. */
export function NavLinks() {
  const pathname = usePathname();

  return (
    <ul className="flex items-center gap-0.5 sm:gap-1">
      {NAV_ITEMS.map(({ href, label }) => {
        const current = isCurrent(pathname, href);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={current ? "page" : undefined}
              className={`${LINK} ${current ? "bg-brand-soft text-brand" : "text-muted hover:bg-surface hover:text-ink"}`}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** The same links without the current-page marker, shown while the address is not known yet. */
export function StaticNavLinks() {
  return (
    <ul className="flex items-center gap-0.5 sm:gap-1">
      {NAV_ITEMS.map(({ href, label }) => (
        <li key={href}>
          <Link href={href} className={`${LINK} text-muted hover:bg-surface hover:text-ink`}>
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
