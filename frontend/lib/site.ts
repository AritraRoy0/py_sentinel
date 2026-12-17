import type { Metadata } from "next";

// Facts about the site used by metadata, the sitemap, structured data and the social image.

function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  // Set by Vercel on every build: the project's production domain, without https://
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

export const SITE = {
  name: "PySentinel",
  url: siteUrl(),
  title: "PySentinel: Python security scanner for dependencies and code",
  description:
    "Find vulnerable packages and insecure code in your Python project. Upload requirements.txt and .py " +
    "files and get a plain-language fix for every problem.",
  retentionDays: 30,
} as const;

// app/opengraph-image.tsx. Pages that set their own openGraph would otherwise lose it.
const SHARE_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "PySentinel: find vulnerable packages and insecure code in your Python project",
};

type PageInfo = {
  /** Shown in the tab and search results; the layout adds " · PySentinel" unless absolute. */
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
};

/** Title, description, canonical address and sharing cards for one public page. */
export function pageMetadata({ title, description, path, absoluteTitle = false }: PageInfo): Metadata {
  const shareTitle = absoluteTitle ? title : `${title} · ${SITE.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      locale: "en_US",
      url: path,
      title: shareTitle,
      description,
      images: [SHARE_IMAGE],
    },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: [SHARE_IMAGE] },
  };
}
