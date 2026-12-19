import type { Metadata } from "next";
import { BlogIndexFilter } from "@/components/BlogIndexFilter";
import { BreadcrumbListJsonLd, CollectionPageJsonLd } from "@/components/JsonLd";
import { getPosts, type BlogLocale } from "@/lib/blog";
import { createPageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

type BlogIndexPageProps = {
  searchParams?: Promise<{ lang?: string; q?: string }>;
};

export async function generateMetadata({
  searchParams,
}: BlogIndexPageProps): Promise<Metadata> {
  const sParams = searchParams ? await searchParams : undefined;
  const locale: BlogLocale = sParams?.lang === "ta" ? "ta" : "en";
  const isTamil = locale === "ta";

  return createPageMetadata({
    title: isTamil ? SITE.seo.blogTa.title : SITE.seo.blog.title,
    description: isTamil ? SITE.seo.blogTa.description : SITE.seo.blog.description,
    path: isTamil ? "/blog?lang=ta" : "/blog",
    locale: isTamil ? "ta_IN" : "en_IN",
    alternateLanguages: {
      "en-IN": "/blog",
      "ta-IN": "/blog?lang=ta",
      "x-default": "/blog",
    },
    keywords: isTamil
      ? [
          "சீரம் பிராண்ட் தயாரிப்பு செலவு இந்தியா",
          "பிரைவேட் லேபிள் சீரம் சென்னை",
          "டிராப்பர் பாட்டில் தேர்வு",
          "Zorvaxel தமிழ் வழிகாட்டி",
        ]
      : [
          "serum brand launch cost India",
          "private label vs contract filling",
          "dropper bottle selection guide",
          "CDSCO cosmetic labelling India",
          "small batch skincare founder notes",
        ],
    ogImage: {
      title: SITE.blog.i18n.en.heroTitle,
      eyebrow: "ZORVAXEL FOUNDER NOTES · EN & TAMIL",
      subtitle: "Batch economics, packaging compatibility & CDSCO label guides.",
      badge: "DIRECT LAB NOTES",
    },
  });
}

export default async function BlogIndexPage({ searchParams }: BlogIndexPageProps) {
  const sParams = searchParams ? await searchParams : undefined;
  const initialLocale: BlogLocale = sParams?.lang === "ta" ? "ta" : "en";
  const enPosts = getPosts("en");
  const taPosts = getPosts("ta");
  const activePosts = initialLocale === "ta" ? taPosts : enPosts;

  return (
    <main className="page-main blog-index-page" id="main-content" lang={initialLocale}>
      <BreadcrumbListJsonLd
        items={[
          { name: "Home", path: "/" },
          {
            name: initialLocale === "ta" ? "குறிப்புகள்" : "Notes",
            path: initialLocale === "ta" ? "/blog?lang=ta" : "/blog",
          },
        ]}
      />
      <CollectionPageJsonLd lang={initialLocale} posts={activePosts} />
      <BlogIndexFilter
        enPosts={enPosts}
        taPosts={taPosts}
        initialLocale={initialLocale}
      />
    </main>
  );
}
