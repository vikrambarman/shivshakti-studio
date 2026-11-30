import type { Metadata } from "next";
import { GradientWrapper } from "@/components/shared/gradient-wrapper";
import { formatDate } from "@/lib/utils";
import { BUSINESS } from "@/lib/constants/business";
import { FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms and conditions for using Shivshakti Studio's web development and IT services.",
  robots: { index: true, follow: true },
};

export default function TermsPage() {
  const lastUpdated = formatDate(new Date("2026-11-28"));

  return (
    <GradientWrapper variant="medium">
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mb-12 text-center">
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl gradient-button">
            <FileText className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white sm:text-5xl">
            Terms & <span className="gradient-text">Conditions</span>
          </h1>
          <p className="mt-4 text-white/60">Last updated: {lastUpdated}</p>
        </div>

        <div className="glass-card space-y-8 rounded-2xl border-white/10 bg-white/5 p-8 sm:p-12">
          <Section title="1. Acceptance of Terms">
            <p>
              By accessing or using the services of {BUSINESS.name} ("Company", "we", "us"), you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, you must not use our services.
            </p>
          </Section>

          <Section title="2. Services">
            <p>We provide the following services:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6 text-white/70">
              <li>Website design and development</li>
              <li>E-commerce solutions</li>
              <li>Custom ERP/CRM software development</li>
              <li>Domain registration and hosting services</li>
              <li>Annual Maintenance Contracts (AMC)</li>
              <li>Third-party service management (VPS, SMS, etc.)</li>
            </ul>
          </Section>

          <Section title="3. Client Obligations">
            <p>As a client, you agree to:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6 text-white/70">
              <li>Provide accurate and complete information</li>
              <li>Make payments as per agreed schedule</li>
              <li>Provide timely feedback and approvals</li>
              <li>Supply necessary content, images, and assets</li>
              <li>Maintain confidentiality of login credentials</li>
            </ul>
          </Section>

          <Section title="4. Payment Terms">
            <ul className="list-disc space-y-2 pl-6 text-white/70">
              <li>All prices are in Indian Rupees (INR) and inclusive of applicable GST unless stated otherwise</li>
              <li>Project payments: 50% advance, 50% on delivery (or as per proposal)</li>
              <li>Recurring services (AMC, hosting) are billed monthly/annually in advance</li>
              <li>Late payments may incur additional charges</li>
              <li>Payments are processed securely through Cashfree Payment Gateway</li>
              <li>Invoices and receipts are generated automatically in the client portal</li>
            </ul>
          </Section>

          <Section title="5. Project Delivery">
            <ul className="list-disc space-y-2 pl-6 text-white/70">
              <li>Project timelines are estimates and may vary based on complexity and client responsiveness</li>
              <li>Delays caused by client (late feedback, content, approvals) will extend timelines</li>
              <li>Final delivery includes source code, documentation, and training as per agreement</li>
              <li>Post-delivery support is covered under AMC (if purchased)</li>
            </ul>
          </Section>

          <Section title="6. Intellectual Property">
            <ul className="list-disc space-y-2 pl-6 text-white/70">
              <li>Upon full payment, client owns the custom-developed website/software</li>
              <li>Third-party assets (themes, plugins, libraries) remain under their respective licenses</li>
              <li>We retain the right to showcase the project in our portfolio (unless NDA signed)</li>
              <li>Our company name and logo may appear in the website footer as credit</li>
            </ul>
          </Section>

          <Section title="7. Renewals & Third-Party Services">
            <ul className="list-disc space-y-2 pl-6 text-white/70">
              <li>Domain, hosting, and other third-party services require timely renewal</li>
              <li>We send reminders at 30, 15, 5, and 0 days before expiry</li>
              <li>Services not renewed on time may be suspended or terminated by providers</li>
              <li>We are not liable for data loss due to non-renewal</li>
              <li>Third-party pricing may change; we will notify clients in advance</li>
            </ul>
          </Section>

          <Section title="8. Limitation of Liability">
            <ul className="list-disc space-y-2 pl-6 text-white/70">
              <li>Our total liability is limited to the amount paid for the specific service</li>
              <li>We are not liable for indirect, incidental, or consequential damages</li>
              <li>We are not responsible for losses due to force majeure events</li>
              <li>Website downtime due to third-party hosting is not our liability</li>
            </ul>
          </Section>

          <Section title="9. Warranties & Disclaimers">
            <ul className="list-disc space-y-2 pl-6 text-white/70">
              <li>We deliver services with reasonable care and skill</li>
              <li>Websites are built to work with current browser versions at time of delivery</li>
              <li>We do not guarantee specific business results (traffic, sales)</li>
              <li>Security is a shared responsibility; clients must maintain strong passwords</li>
            </ul>
          </Section>

          <Section title="10. Termination">
            <ul className="list-disc space-y-2 pl-6 text-white/70">
              <li>Either party may terminate services with 30 days written notice</li>
              <li>Outstanding payments must be cleared upon termination</li>
              <li>Client will receive all deliverables upon full payment</li>
              <li>We may terminate immediately for breach of terms or non-payment</li>
            </ul>
          </Section>

          <Section title="11. Dispute Resolution">
            <p>
              Any disputes arising from these terms shall be governed by the laws of India. Disputes shall first be attempted to be resolved through amicable negotiation. If unresolved, disputes shall be subject to the exclusive jurisdiction of courts in Ambikapur, Chhattisgarh, India.
            </p>
          </Section>

          <Section title="12. Modifications">
            <p>
              We reserve the right to modify these terms at any time. Changes will be effective upon posting on our website. Continued use of services after changes constitutes acceptance.
            </p>
          </Section>

          <Section title="13. Contact">
            <p>For questions about these terms, contact:</p>
            <div className="mt-3 rounded-lg border border-white/10 bg-white/5 p-4 text-sm text-white/70">
              <p><strong className="text-white">{BUSINESS.legalName}</strong></p>
              <p>Email: {BUSINESS.email}</p>
              <p>Phone: {BUSINESS.phone}</p>
              <p>Address: {BUSINESS.address}</p>
            </div>
          </Section>
        </div>
      </div>
    </GradientWrapper>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-3 text-xl font-semibold text-white">{title}</h2>
      <div className="text-sm leading-relaxed text-white/70">{children}</div>
    </div>
  );
}