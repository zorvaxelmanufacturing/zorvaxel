import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/Button";
import {
  BreadcrumbListJsonLd,
  FAQPageJsonLd,
  ServiceDetailJsonLd,
} from "@/components/JsonLd";
import { ServiceVisualCard } from "@/components/ServiceVisualCard";
import { getPostBySlug } from "@/lib/blog";
import { createPageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

type ServiceDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return SITE.services.items.map((service) => ({ slug: service.slug }));
}

function getServiceBySlug(slug: string) {
  return SITE.services.items.find((item) => item.slug === slug);
}

export async function generateMetadata({
  params,
}: ServiceDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) {
    return {
      title: { absolute: `${SITE.seo.notFound.title} | ${SITE.name}` },
      robots: { index: false, follow: true },
    };
  }

  return createPageMetadata({
    title: service.seoTitle,
    description: service.seoDescription,
    path: `/services/${service.slug}`,
    keywords: [...service.keywords],
    ogImage: {
      title: service.title,
      eyebrow: `SERVICE ${service.number} · ZORVAXEL CHENNAI`,
      subtitle: service.shortDescription,
      badge: `${service.moq.toUpperCase()} · ${service.turnaround.toUpperCase()}`,
    },
  });
}

export default async function ServiceDetailPage({ params }: ServiceDetailPageProps) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) notFound();

  const relatedPost = getPostBySlug(service.relatedGuideSlug, "en");
  const otherServices = SITE.services.items.filter((item) => item.slug !== service.slug);

  return (
    <main className="page-main services-page" id="main-content">
      <BreadcrumbListJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: service.title, path: `/services/${service.slug}` },
        ]}
      />
      <ServiceDetailJsonLd service={service} />
      <FAQPageJsonLd questions={service.faq} />

      <header className="page-shell page-heading services-heading">
        <nav aria-label="Breadcrumb" style={{ marginBottom: "18px", fontSize: "13px", color: "var(--muted)" }}>
          <Link href="/" style={{ textDecoration: "underline", textUnderlineOffset: "3px" }}>
            Home
          </Link>
          <span aria-hidden="true" style={{ marginInline: "8px" }}>/</span>
          <Link href="/services" style={{ textDecoration: "underline", textUnderlineOffset: "3px" }}>
            Services
          </Link>
          <span aria-hidden="true" style={{ marginInline: "8px" }}>/</span>
          <span aria-current="page" style={{ color: "var(--ink)", fontWeight: 500 }}>
            {service.title}
          </span>
        </nav>

        <p className="eyebrow">
          SERVICE {service.number} · {service.moq.toUpperCase()} · {service.turnaround.toUpperCase()}
        </p>
        <h1 className="services-heading__title">{service.title}</h1>
        <p className="services-heading__intro">{service.shortDescription}</p>
      </header>

      <section aria-labelledby={`service-spec-${service.number}`} className="service-detail-block">
        <div className="page-shell service-detail">
          <div className="service-detail__copy">
            <div className="service-detail__topline">
              <span className="service-detail__meta-num">{service.number}</span>
              <span className="service-detail__moq-badge">{service.moq}</span>
              <span className="service-detail__pricing-tag">{service.pricingTag}</span>
            </div>

            <h2 id={`service-spec-${service.number}`}>Laboratory scope &amp; batch workflow</h2>
            <p className="service-detail__description">{service.description}</p>

            <div className="service-detail__facts">
              <div className="service-detail__who-card">
                <div className="service-detail__who-header">
                  <span className="service-detail__who-badge">BEST FIT</span>
                  <span className="service-detail__who-tag">{service.audienceTag}</span>
                </div>
                <p className="service-detail__who-text">&ldquo;{service.whoFor}&rdquo;</p>
              </div>

              <div className="service-detail__included-block">
                <h3 className="service-detail__included-heading">
                  {SITE.services.detailLabels.included}
                </h3>
                <ul className="service-detail__checklist">
                  {service.included.map((item) => (
                    <li className="service-detail__checklist-item" key={item}>
                      <span aria-hidden="true" className="service-detail__check-icon">
                        <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                        </svg>
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="service-detail__actions">
              <Button
                className="service-detail__primary-btn"
                href={`${SITE.ui.enquireHref}?service=${service.number}`}
              >
                Request quote for Service {service.number}
              </Button>
              <Link className="service-detail__secondary-link" href="/services">
                <span>Compare all 5 services</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          <div className="service-detail__art-col">
            <ServiceVisualCard
              highlightTag={service.moq === "No MOQ" ? "NO MOQ · 50 UNITS" : service.moq}
              illustration={service.illustration}
              image={service.image}
              number={service.number}
              spec={service.spec}
              title={service.title}
              turnaround={service.turnaround}
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="service-detail-faq" className="page-section service-faq">
        <div className="page-shell service-faq__inner">
          <div className="service-faq__header">
            <p className="eyebrow">SERVICE {service.number} QUESTIONS</p>
            <h2 id="service-detail-faq">Practical answers for {service.title.toLowerCase()}</h2>
          </div>
          <div className="service-faq__items">
            {service.faq.map((item) => (
              <details className="service-faq__item" key={item.question} open>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {relatedPost ? (
        <section aria-labelledby="service-related-guide" className="page-section service-guide">
          <div className="page-shell service-guide__inner surface-dark">
            <p className="eyebrow">RELATED TECHNICAL GUIDE</p>
            <h2 id="service-related-guide">{relatedPost.title}</h2>
            <p className="service-guide__intro">{relatedPost.excerpt}</p>
            <div className="service-guide__actions" style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
              <Button href={`/blog/${relatedPost.slug}`} variant="amber">
                Read guide ({relatedPost.readingTime})
              </Button>
              <Button href={`${SITE.ui.enquireHref}?service=${service.number}`} variant="secondary">
                Start your batch
              </Button>
            </div>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="other-services-title" className="page-section">
        <div className="page-shell">
          <div className="service-faq__header" style={{ marginBottom: "24px" }}>
            <p className="eyebrow">MODULAR WORKFLOW</p>
            <h2 id="other-services-title">Combine with other Zorvaxel services</h2>
          </div>
          <nav aria-label="Other serum manufacturing services" className="services-jump">
            <ol className="services-jump__list">
              {otherServices.map((item) => (
                <li key={item.number}>
                  <Link className="services-jump__link" href={`/services/${item.slug}`}>
                    <span className="services-jump__number">{item.number}</span>
                    <span className="services-jump__title">{item.title}</span>
                    <span className="services-jump__moq">{item.moq}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </section>
    </main>
  );
}
