import { SITE, type SiteService } from "@/lib/site";
import type { BlogLocale, BlogPost } from "@/lib/blog";

type JsonLdProps = {
  data: Record<string, unknown>;
};

function JsonLd({ data }: JsonLdProps) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

function resolveContactPhone(): string {
  return SITE.contact.phone.href?.startsWith("tel:")
    ? SITE.contact.phone.href.slice(4)
    : "+919894451947";
}

function resolveContactEmail(): string {
  return SITE.contact.email.href?.startsWith("mailto:")
    ? SITE.contact.email.href.slice(7)
    : SITE.contact.email.label;
}

function resolveOrigin(): string {
  return SITE.origin || "https://zorvaxel.com";
}

export type BreadcrumbItem = {
  name: string;
  path: string;
};

export function BreadcrumbListJsonLd({ items }: { items: readonly BreadcrumbItem[] }) {
  const origin = resolveOrigin();
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: new URL(item.path, origin).toString(),
    })),
  };

  return <JsonLd data={data} />;
}

export function ArticleJsonLd({
  post,
  ogTitle,
  ogBadge,
}: {
  post: BlogPost;
  ogTitle?: string;
  ogBadge?: string;
}) {
  const origin = resolveOrigin();
  const path = post.lang === "ta" ? `/blog/${post.slug}?lang=ta` : `/blog/${post.slug}`;
  const articleUrl = new URL(path, origin).toString();
  const ogUrl = new URL("/og-image", origin);
  ogUrl.searchParams.set("title", ogTitle ?? post.seoTitle ?? post.title);
  ogUrl.searchParams.set("eyebrow", "ZORVAXEL FOUNDER NOTE");
  ogUrl.searchParams.set("badge", ogBadge ?? post.readingTime.toUpperCase());

  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${articleUrl}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl },
    url: articleUrl,
    headline: post.title,
    alternativeHeadline: post.seoTitle,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.updatedDate ?? post.date,
    articleSection: post.category,
    wordCount: post.wordCount,
    inLanguage: post.lang === "ta" ? "ta-IN" : "en-IN",
    ...(post.keywords?.length ? { keywords: post.keywords.join(", ") } : {}),
    author: {
      "@type": "Organization",
      "@id": `${origin}/#organization`,
      name: `${SITE.name} Technical Team`,
      url: `${origin}/about`,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${origin}/#organization`,
      name: SITE.name,
      url: origin,
      logo: {
        "@type": "ImageObject",
        url: `${origin}/zorvaxel-logo.png`,
      },
    },
    image: [ogUrl.toString()],
    isPartOf: { "@id": `${origin}/#website` },
  };

  return <JsonLd data={data} />;
}

export function FAQPageJsonLd({
  questions,
}: {
  questions: readonly { question: string; answer: string }[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer,
      },
    })),
  };

  return <JsonLd data={data} />;
}

export function ServiceCatalogJsonLd() {
  const origin = resolveOrigin();
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${origin}/services#catalog`,
    name: "Zorvaxel Small-Batch Serum Manufacturing Services",
    description: SITE.services.introduction,
    numberOfItems: SITE.services.items.length,
    itemListElement: SITE.services.items.map((service, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${origin}/services/${service.slug}`,
      item: {
        "@type": "Service",
        "@id": `${origin}/services/${service.slug}#service`,
        name: service.title,
        description: service.shortDescription,
        url: `${origin}/services/${service.slug}`,
        image: `${origin}${service.image}`,
        serviceType: service.audienceTag,
        areaServed: {
          "@type": "Country",
          name: "India",
        },
        provider: {
          "@id": `${origin}/#organization`,
        },
      },
    })),
  };

  return <JsonLd data={data} />;
}

export function ServiceDetailJsonLd({ service }: { service: SiteService }) {
  const origin = resolveOrigin();
  const serviceUrl = `${origin}/services/${service.slug}`;
  const data = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${serviceUrl}#service`,
    name: service.title,
    description: service.description,
    url: serviceUrl,
    image: `${origin}${service.image}`,
    serviceType: service.audienceTag,
    category: "Cosmetic Serum Manufacturing",
    areaServed: {
      "@type": "Country",
      name: "India",
    },
    availableChannel: {
      "@type": "ServiceChannel",
      serviceUrl: `${origin}/contact?service=${service.number}`,
      serviceLocation: {
        "@type": "Place",
        address: {
          "@type": "PostalAddress",
          streetAddress: "13/1, Varada Raja Perumal Koil Street, Tondiarpet",
          addressLocality: "Chennai",
          addressRegion: "Tamil Nadu",
          postalCode: "600081",
          addressCountry: "IN",
        },
      },
    },
    offers: {
      "@type": "Offer",
      url: `${origin}/contact?service=${service.number}`,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      description: `${service.pricingTag} · ${service.moq} · ${service.turnaround}`,
    },
    provider: {
      "@id": `${origin}/#organization`,
    },
  };

  return <JsonLd data={data} />;
}

export function CollectionPageJsonLd({
  posts,
  lang,
}: {
  posts: readonly BlogPost[];
  lang: BlogLocale;
}) {
  const origin = resolveOrigin();
  const pageUrl = lang === "ta" ? `${origin}/blog?lang=ta` : `${origin}/blog`;
  const data = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${pageUrl}#collection`,
    url: pageUrl,
    name: lang === "ta" ? SITE.seo.blogTa.title : SITE.seo.blog.title,
    description: lang === "ta" ? SITE.seo.blogTa.description : SITE.seo.blog.description,
    inLanguage: lang === "ta" ? "ta-IN" : "en-IN",
    isPartOf: { "@id": `${origin}/#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: posts.map((post, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${origin}/blog/${post.slug}${lang === "ta" ? "?lang=ta" : ""}`,
        name: post.title,
      })),
    },
  };

  return <JsonLd data={data} />;
}

export function AboutPageJsonLd() {
  const origin = resolveOrigin();
  const data = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${origin}/about#webpage`,
    url: `${origin}/about`,
    name: SITE.seo.about.title,
    description: SITE.seo.about.description,
    isPartOf: { "@id": `${origin}/#website` },
    mainEntity: { "@id": `${origin}/#organization` },
  };

  return <JsonLd data={data} />;
}

export function ContactPageJsonLd() {
  const origin = resolveOrigin();
  const data = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${origin}/contact#webpage`,
    url: `${origin}/contact`,
    name: SITE.seo.contact.title,
    description: SITE.seo.contact.description,
    isPartOf: { "@id": `${origin}/#website` },
    mainEntity: { "@id": `${origin}/#organization` },
  };

  return <JsonLd data={data} />;
}

export function WebSiteJsonLd() {
  const origin = resolveOrigin();
  const phone = resolveContactPhone();
  const email = resolveContactEmail();
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        url: origin,
        name: SITE.name,
        alternateName: [
          "Zorvaxel",
          "Zorvaxel Lab",
          "Zorvaxel Chennai",
          "Zorvaxel Private Label",
          "Zorvaxel Serum Manufacturer",
          "zorvaxel.com",
        ],
        description: SITE.shortDescription,
        inLanguage: ["en-IN", "ta-IN"],
        publisher: {
          "@id": `${origin}/#organization`,
        },
      },
      {
        "@type": ["Organization", "LocalBusiness"],
        "@id": `${origin}/#organization`,
        name: SITE.name,
        legalName: SITE.name,
        alternateName: ["Zorvaxel Lab", "Zorvaxel Chennai", "Zorvaxel Serum Lab"],
        url: origin,
        logo: {
          "@type": "ImageObject",
          url: `${origin}/zorvaxel-logo.png`,
        },
        image: [
          `${origin}/og-image`,
          `${origin}/facility/facility-01-compounding.jpg`,
          `${origin}/services/service-03-filling.jpg`,
        ],
        description: SITE.description,
        slogan: SITE.tagline,
        telephone: phone,
        email: email,
        address: {
          "@type": "PostalAddress",
          streetAddress: "13/1, Varada Raja Perumal Koil Street, Tondiarpet",
          addressLocality: "Chennai",
          addressRegion: "Tamil Nadu",
          postalCode: "600081",
          addressCountry: "IN",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: 13.1235,
          longitude: 80.2917,
        },
        priceRange: "₹₹",
        currenciesAccepted: "INR",
        paymentAccepted: "Cash, Credit Card, Bank Transfer, UPI",
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
            opens: "09:00",
            closes: "18:30",
          },
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Saturday"],
            opens: "09:00",
            closes: "13:30",
          },
        ],
        areaServed: {
          "@type": "Country",
          name: "India",
        },
        knowsAbout: [
          "Private Label Serum Formulation",
          "Small-Batch Cosmetics Manufacturing",
          "ISO 8 Cleanroom Contract Filling",
          "CDSCO Cosmetic Labelling & INCI Compliance",
          "Custom Dropper Bottle Packaging",
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Small-Batch Serum Manufacturing Services",
          itemListElement: SITE.services.items.map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: service.title,
              url: `${origin}/services/${service.slug}`,
              description: service.shortDescription,
            },
          })),
        },
        contactPoint: {
          "@type": "ContactPoint",
          telephone: phone,
          contactType: "customer service",
          areaServed: "IN",
          availableLanguage: ["English", "Tamil"],
        },
      },
      {
        "@type": "SiteNavigationElement",
        "@id": `${origin}/#navigation`,
        name: "Main Navigation",
        hasPart: [
          {
            "@type": "WebPage",
            name: "Services",
            url: `${origin}/services`,
            description: "Serum branding and filling services with no MOQ",
          },
          {
            "@type": "WebPage",
            name: "About Zorvaxel",
            url: `${origin}/about`,
            description: "About the Zorvaxel cleanroom serum laboratory in Chennai",
          },
          {
            "@type": "WebPage",
            name: "Founder Notes",
            url: `${origin}/blog`,
            description: "Practical guides on serum packaging, formulation, and brand launching",
          },
          {
            "@type": "WebPage",
            name: "Batch Enquiry",
            url: `${origin}/contact`,
            description: "Enquire about small-batch serum production and contract filling",
          },
        ],
      },
    ],
  };

  return <JsonLd data={data} />;
}
