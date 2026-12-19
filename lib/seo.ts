import type { Metadata } from "next";
import { SITE } from "@/lib/site";

type OgImageInput = {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  badge?: string;
};

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  openGraphType?: "website" | "article";
  openGraphTitle?: string;
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  locale?: "en_IN" | "ta_IN";
  alternateLanguages?: Record<string, string>;
  ogImage?: OgImageInput;
  noIndex?: boolean;
};

const DEFAULT_KEYWORDS = [
  "Zorvaxel",
  "private label serum manufacturer India",
  "low MOQ serum manufacturer",
  "serum contract filling Chennai",
  "small batch cosmetic manufacturing India",
  "ISO 8 cleanroom serum filling",
  "50 unit private label skincare",
  "CDSCO compliant serum labels",
  "custom serum dropper packaging",
];

function buildOgImageUrl(origin: string, ogImage?: OgImageInput): string {
  const url = new URL("/og-image", origin);
  if (ogImage) {
    url.searchParams.set("title", ogImage.title);
    if (ogImage.eyebrow) url.searchParams.set("eyebrow", ogImage.eyebrow);
    if (ogImage.subtitle) url.searchParams.set("subtitle", ogImage.subtitle);
    if (ogImage.badge) url.searchParams.set("badge", ogImage.badge);
  }
  return url.toString();
}

export function createPageMetadata({
  title,
  description,
  path,
  keywords,
  openGraphType = "website",
  openGraphTitle,
  publishedTime,
  modifiedTime,
  section,
  locale = "en_IN",
  alternateLanguages,
  ogImage,
  noIndex = false,
}: PageMetadataInput): Metadata {
  const fullTitle = title.includes(SITE.name)
    ? title
    : path === "/"
    ? `${SITE.name} — ${title}`
    : `${title} | ${SITE.name}`;

  const origin = SITE.origin;
  const pageUrl = origin ? new URL(path, origin).toString() : undefined;
  const imageUrl = origin ? buildOgImageUrl(origin, ogImage) : undefined;
  const ogLocale = locale.replace("_", "-");
  const alternateLocale = locale === "ta_IN" ? ["en-IN"] : ["ta-IN"];

  const resolvedAlternateLanguages =
    origin && alternateLanguages
      ? Object.fromEntries(
          Object.entries(alternateLanguages).map(([langKey, relPath]) => [
            langKey,
            new URL(relPath, origin).toString(),
          ]),
        )
      : undefined;

  const commonOpenGraph = {
    siteName: SITE.name,
    locale: ogLocale,
    alternateLocale,
    title: openGraphTitle ?? fullTitle,
    description,
    ...(pageUrl ? { url: pageUrl } : {}),
    ...(imageUrl
      ? {
          images: [
            {
              url: imageUrl,
              width: 1200,
              height: 630,
              alt: ogImage?.title
                ? `${ogImage.title} — ${SITE.name}`
                : SITE.seo.socialImageAlt,
            },
          ],
        }
      : {}),
  };

  const openGraph =
    openGraphType === "article"
      ? {
          ...commonOpenGraph,
          type: "article" as const,
          authors: [`${SITE.name} Technical Team`],
          ...(publishedTime ? { publishedTime } : {}),
          ...(modifiedTime ? { modifiedTime } : {}),
          ...(section ? { section } : {}),
          ...(keywords?.length ? { tags: keywords } : {}),
        }
      : { ...commonOpenGraph, type: "website" as const };

  return {
    ...(origin ? { metadataBase: new URL(origin) } : {}),
    title: { absolute: fullTitle },
    description,
    keywords: keywords?.length ? keywords : DEFAULT_KEYWORDS,
    applicationName: SITE.name,
    authors: [{ name: `${SITE.name} Technical Team`, url: origin }],
    creator: SITE.name,
    publisher: SITE.name,
    category: "Cosmetics Manufacturing",
    formatDetection: {
      telephone: true,
      email: true,
      address: true,
    },
    verification: {
      google: "WMudnjt19zuze38gZWjZNmNQduOZ5UUSJE_3ITFIxWk",
    },
    ...(pageUrl
      ? {
          alternates: {
            canonical: pageUrl,
            ...(resolvedAlternateLanguages ? { languages: resolvedAlternateLanguages } : {}),
          },
        }
      : {}),
    robots: noIndex
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
    openGraph,
    twitter: {
      card: "summary_large_image",
      title: openGraphTitle ?? fullTitle,
      description,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
  };
}
