import type { MetadataRoute } from "next";
import { RULES } from "@/lib/rules";
import { SITE } from "@/lib/site";

// Only public pages. Reports are private and never listed.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE.url, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE.url}/rules`, changeFrequency: "monthly", priority: 0.8 },
    ...RULES.map((rule) => ({
      url: `${SITE.url}/rules/${rule.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${SITE.url}/about`, changeFrequency: "yearly", priority: 0.5 },
  ];
}
