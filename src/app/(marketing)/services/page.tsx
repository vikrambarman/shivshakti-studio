import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, HelpCircle } from "lucide-react";
import { getRateCard } from "@/lib/ratecard";
import { ServicesExperience } from "@/components/marketing/services/services-experience";
import { Reveal, SectionHead } from "@/components/marketing/services/primitives";
import s from "@/components/marketing/services/services.module.css";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services & Live Pricing — Website, App or Both | Shivshakti Studio",
  description: "Configure a website, mobile app or combined build and see a real estimate instantly. Transparent rate card, fixed-price proposals, Ambikapur based team.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const rc = await getRateCard();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service", name: "Website, Mobile App and Combined Development",
        provider: { "@type": "LocalBusiness", name: "Shivshakti Studio", address: { "@type": "PostalAddress", addressLocality: "Ambikapur", addressRegion: "Chhattisgarh", addressCountry: "IN" } },
        hasOfferCatalog: { "@type": "OfferCatalog", itemListElement: rc.industries.slice(0, 10).map((i) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: i.name }, priceCurrency: "INR", price: i.websiteBase })) },
      },
      { "@type": "FAQPage", mainEntity: rc.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ServicesExperience rateCard={rc} />

      <div className={s.shell}>
        <div className={s.grain} />

        {/* PROCESS */}
        <section className="relative border-t border-[#a88bfa26] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <Reveal>
                <SectionHead align="left" eyebrow="How it runs" title="From estimate to" accent="live software" copy="Four stages, each with something written down. You always know what is happening and what it costs." />
                <Link href="/contact" className={cn(s.cta, s.focus, "mt-7 inline-flex h-11 items-center gap-2 rounded-xl px-5 text-[14px] font-semibold")}>
                  Book a discovery call <ArrowRight className="h-4 w-4" />
                </Link>
              </Reveal>
            </div>
            <div className="relative space-y-4">
              <div className="absolute bottom-6 left-[27px] top-6 w-px bg-gradient-to-b from-[#6366f1] via-[#ec4899] to-[#f59e0b] opacity-45" />
              {rc.process.map((p, i) => (
                <Reveal key={p.title} delay={i * 90}>
                  <div className={cn(s.panel, "relative flex gap-5 p-5 sm:p-6")}>
                    <div className="relative z-10 flex h-14 w-14 flex-none items-center justify-center rounded-2xl text-[15px] font-bold" style={{ background: "#6366f11f", color: "#a5b4fc", boxShadow: "0 0 0 1.5px #6366f166" }}>
                      {String(i + 1).padStart(2, "0")}
                    </div>
                    <div className="min-w-0"><h3 className="text-[17px] font-bold">{p.title}</h3><p className="mt-1.5 text-[13.5px] leading-relaxed text-[#8b81ad]">{p.copy}</p></div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="relative border-t border-[#a88bfa26] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <Reveal><SectionHead eyebrow="Straight answers" title="Questions we get" accent="every week" /></Reveal>
            <div className="mt-10 space-y-3">
              {rc.faqs.map((f, i) => (
                <Reveal key={f.q} delay={i * 45}>
                  <details className={cn(s.panel, "group p-5 open:bg-[#1d1536]")}>
                    <summary className={cn(s.focus, "flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg")}>
                      <h3 className="text-[15px] font-semibold">{f.q}</h3>
                      <HelpCircle className="h-5 w-5 flex-none text-[#6f6690] transition group-open:text-[#a5b4fc]" />
                    </summary>
                    <p className="mt-3 text-[13.5px] leading-relaxed text-[#a99fc7]">{f.a}</p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}