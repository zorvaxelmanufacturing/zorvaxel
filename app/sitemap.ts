import type { MetadataRoute } from "next";
import { getPostBySlug, getPostSlugs, hasPostLocale } from "@/lib/blog";
import { SITE } from "@/lib/site";

const SITE_UPDATED_AT = new Date("2026-12-19T00:00:00Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = SITE.origin || "https://zorvaxel.com";

  const pageEntries: MetadataRoute.Sitemap = [
    {
      url: new URL("/", origin).toString(),
      lastModified: SITE_UPDATED_AT,
      changeFrequency: "weekly",
      priority: 1.0,
      images: [new URL("/og-image", origin).toString()],
    },
    {
      url: new URL("/services", origin).toString(),
      lastModified: SITE_UPDATED_AT,
      changeFrequency: "weekly",
      priority: 0.9,
      images: SITE.services.items.map((service) => new URL(service.image, origin).toString()),
    },
    ...SITE.services.items.map((service) => ({
      url: new URL(`/services/${service.slug}`, origin).toString(),
      lastModified: SITE_UPDATED_AT,
      changeFrequency: "weekly" as const,
      priority: 0.9,
      images: [new URL(service.image, origin).toString()],
    })),
    {
      url: new URL("/about", origin).toString(),
      lastModified: SITE_UPDATED_AT,
      changeFrequency: "monthly",
      priority: 0.8,
      images: SITE.about.facilityPhotos.map((photo) => new URL(photo.src, origin).toString()),
    },
    {
      url: new URL("/contact", origin).toString(),
      lastModified: SITE_UPDATED_AT,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: new URL("/blog", origin).toString(),
      lastModified: SITE_UPDATED_AT,
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: {
        languages: {
          "en-IN": new URL("/blog", origin).toString(),
          "ta-IN": new URL("/blog?lang=ta", origin).toString(),
        },
      },
    },
    {
      url: new URL("/blog?lang=ta", origin).toString(),
      lastModified: SITE_UPDATED_AT,
      changeFrequency: "weekly",
      priority: 0.7,
      alternates: {
        languages: {
          "en-IN": new URL("/blog", origin).toString(),
          "ta-IN": new URL("/blog?lang=ta", origin).toString(),
        },
      },
    },
  ];

  const slugs = getPostSlugs();
  const posts: MetadataRoute.Sitemap = [];

  for (const slug of slugs) {
    const hasEn = hasPostLocale(slug, "en");
    const hasTa = hasPostLocale(slug, "ta");
    const languages: Record<string, string> = {};
    if (hasEn) languages["en-IN"] = new URL(`/blog/${slug}`, origin).toString();
    if (hasTa) languages["ta-IN"] = new URL(`/blog/${slug}?lang=ta`, origin).toString();

    if (hasEn) {
      const enPost = getPostBySlug(slug, "en");
      if (enPost) {
        posts.push({
          url: new URL(`/blog/${slug}`, origin).toString(),
          lastModified: new Date(`${enPost.updatedDate ?? enPost.date}T00:00:00Z`),
          changeFrequency: "monthly",
          priority: 0.75,
          ...(hasTa ? { alternates: { languages } } : {}),
        });
      }
    }

    if (hasTa) {
      const taPost = getPostBySlug(slug, "ta");
      if (taPost) {
        posts.push({
          url: new URL(`/blog/${slug}?lang=ta`, origin).toString(),
          lastModified: new Date(`${taPost.updatedDate ?? taPost.date}T00:00:00Z`),
          changeFrequency: "monthly",
          priority: 0.7,
          ...(hasEn ? { alternates: { languages } } : {}),
        });
      }
    }
  }

  return [...pageEntries, ...posts];
}
