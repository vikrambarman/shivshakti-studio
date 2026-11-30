import type { Metadata } from "next";
import { MarketingNav } from "@/components/marketing/nav";
import { MarketingFooter } from "@/components/marketing/footer";

export const metadata: Metadata = {
  title: {
    default: "Shivshakti Studio | Web Development in Ambikapur",
    template: "%s | Shivshakti Studio",
  },
  description:
    "Premium web development, e-commerce, and IT services in Ambikapur, Chhattisgarh. Custom websites, ERP/CRM, and 24/7 support. Powered by Shivshakti Computer Academy.",
  keywords: [
    "web development ambikapur",
    "website designer ambikapur",
    "web design chhattisgarh",
    "ecommerce website ambikapur",
    "custom software ambikapur",
    "IT services ambikapur",
    "website development company ambikapur",
    "best web developer ambikapur",
  ],
  authors: [{ name: "Shivshakti Studio" }],
  creator: "Shivshakti Computer Academy",
  publisher: "Shivshakti Studio",
  metadataBase: new URL("https://studio.shivshakticomputer.in"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://studio.shivshakticomputer.in",
    siteName: "Shivshakti Studio",
    title: "Shivshakti Studio | Web Development in Ambikapur",
    description:
      "Premium web development & IT services in Ambikapur. Custom websites, e-commerce, ERP/CRM.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Shivshakti Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shivshakti Studio | Web Development in Ambikapur",
    description: "Premium web development & IT services in Ambikapur.",
    images: ["/og-image.png"],
  },
  robots: {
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
};

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "Shivshakti Studio",
    image: "https://studio.shivshakticomputer.in/og-image.png",
    description:
      "Premium web development and IT services in Ambikapur, Chhattisgarh",
    address: {
      "@type": "PostalAddress",
      streetAddress:
        "1st Floor, Above Usha Matching Center, Near Babra Petrol Pump, Banaras Road, Phunderdihari",
      addressLocality: "Ambikapur",
      addressRegion: "Chhattisgarh",
      postalCode: "497001",
      addressCountry: "IN",
    },
    telephone: "+91-74770-36832",
    email: "studio@shivshakticomputer.in",
    url: "https://studio.shivshakticomputer.in",
    priceRange: "₹₹",
    openingHours: "Mo-Sa 08:00-18:00",
    geo: {
      "@type": "GeoCoordinates",
      latitude: "23.1187",
      longitude: "83.1954",
    },
    sameAs: ["https://shivshakticomputer.in"],
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <MarketingNav />
      <main>{children}</main>
      <MarketingFooter />
    </div>
  );
}
