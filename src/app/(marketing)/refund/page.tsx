import type { Metadata } from "next";
import { GradientWrapper } from "@/components/shared/gradient-wrapper";
import { formatDate } from "@/lib/utils";
import { BUSINESS } from "@/lib/constants/business";
import { RefreshCw } from "lucide-react";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "Refund and cancellation policy for Shivshakti Studio services.",
  robots: { index: true, follow: true },
};

export default function RefundPage() {
  const lastUpdated = formatDate(new Date("2026-11-28"));

  return (
    <GradientWrapper variant="medium">
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mb-12 text-center">
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl gradient-button">
            <RefreshCw className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white sm:text-5xl">
            Refund <span className="gradient-text">Policy</span>
          </h1>
          <p className="mt-4 text-white/60">Last updated: {lastUpdated}</p>
        </div>

        <div className="glass-card space-y-8 rounded-2xl border-white/10 bg-white/5 p-8 sm:p-12">
          <Section title="1. Project-Based Services">
            <ul className="list-disc space-y-2 pl-6 text-white/70">
              <li><strong className="text-white">Before work starts:</strong> Full refund of advance payment (minus 10% administrative charges)</li>
              <li><strong className="text-white">Work in progress:</strong> Refund proportional to work not completed, subject to discussion</li>
              <li><strong className="text-white">After delivery:</strong> No refunds once the project is delivered and accepted</li>
              <li><strong className="text-white">Client cancellation:</strong> If client cancels mid-project, advance payment is non-refundable</li>
            </ul>
          </Section>

          <Section title="2. Recurring Services (AMC, Hosting, Domain)">
            <ul className="list-disc space-y-2 pl-6 text-white/70">
              <li><strong className="text-white">Monthly services:</strong> No refund for partial months; cancellation effective next billing cycle</li>
              <li><strong className="text-white">Annual services:</strong> Pro-rata refund within first 30 days; no refund after 30 days</li>
              <li><strong className="text-white">Third-party services:</strong> Domain registration, VPS, SMS packs — non-refundable once purchased from provider</li>
            </ul>
          </Section>

          <Section title="3. Payment Gateway Charges">
            <p>
              Payment gateway fees (typically 2-3%) are non-refundable. In case of refund, the gateway charges will be deducted from the refund amount.
            </p>
          </Section>

          <Section title="4. Refund Process">
            <ol className="list-decimal space-y-2 pl-6 text-white/70">
              <li>Submit refund request via email to {BUSINESS.email}</li>
              <li>Include invoice number, reason for refund, and payment details</li>
              <li>We will review and respond within 3-5 business days</li>
              <li>Approved refunds will be processed to original payment method within 7-10 business days</li>
            </ol>
          </Section>

          <Section title="5. Non-Refundable Items">
            <ul className="list-disc space-y-2 pl-6 text-white/70">
              <li>Custom development work already completed</li>
              <li>Third-party services already purchased (domains, hosting, SMS packs)</li>
              <li>Consultation fees (if any)</li>
              <li>Payment gateway processing charges</li>
            </ul>
          </Section>

          <Section title="6. Disputes">
            <p>
              In case of dissatisfaction with our services, please contact us first. We will work with you to resolve the issue. If resolution is not possible, refund requests will be evaluated on a case-by-case basis.
            </p>
          </Section>

          <Section title="7. Contact">
            <p>For refund requests:</p>
            <div className="mt-3 rounded-lg border border-white/10 bg-white/5 p-4 text-sm text-white/70">
              <p>Email: {BUSINESS.email}</p>
              <p>Phone: {BUSINESS.phone}</p>
              <p>Subject line: "Refund Request - [Invoice Number]"</p>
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