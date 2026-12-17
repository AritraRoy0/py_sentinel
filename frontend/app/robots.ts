import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// Report pages are not blocked here on purpose: a crawler has to be able to fetch a report to see
// its noindex instruction. Blocking them in robots.txt could still let a shared link be listed.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
