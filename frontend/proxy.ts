import { NextResponse, type NextRequest } from "next/server";
import { RULES } from "@/lib/rules";

const RULE_SLUGS = new Set(RULES.map((rule) => rule.slug));

// With Cache Components a page starts streaming with status 200 before it can call notFound(),
// so a mistyped rule address would be a "soft 404". Checking the slug here, before rendering,
// lets search engines and link checkers get a real 404 (Next.js docs: loading.js, Status codes).
export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  if (slug && !RULE_SLUGS.has(slug)) {
    // An address no route matches: Next.js renders app/not-found.tsx with a 404 status
    return NextResponse.rewrite(new URL("/_missing", request.url));
  }
}

export const config = {
  matcher: "/rules/:slug",
};
