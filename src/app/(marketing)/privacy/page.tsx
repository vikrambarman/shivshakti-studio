import type { Metadata } from "next";
import { GradientWrapper } from "@/components/shared/gradient-wrapper";
import { formatDate } from "@/lib/utils";
import { BUSINESS } from "@/lib/constants/business";
import { Shield } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for Shivshakti Studio. Learn how we collect, use, and protect your personal information.",
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  const lastUpdated = formatDate(new Date("2026-11-28"));

  return (
    <GradientWrapper variant="medium">
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mb-12 text-center">
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl gradient-button">
            <Shield className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white sm:text-5xl">
            Privacy <span className="gradient-text">Policy</span>
          </h1>
          <p className="mt-4 text-white/60">Last updated: {lastUpdated}</p>
        </div>

        <div className="glass-card space-y-8 rounded-2xl border-white/10 bg-white/5 p-8 sm:p-12">
          <Section title="1. Introduction">
            <p>
              {BUSINESS.name} ("we", "us", or "our") respects your privacy and is committed to protecting your personal data. This privacy policy explains how we collect, use, and safeguard your information when you use our website and services.
            </p>
          </Section>

          <Section title="2. Information We Collect">
            <p>We collect the following types of information:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6 text-white/70">
              <li><strong className="text-white">Contact Information:</strong> Name, email, phone number, company name when you submit a contact form or create an account.</li>
              <li><strong className="text-white">Business Information:</strong> GSTIN, billing address, and company details for invoicing purposes.</li>
              <li><strong className="text-white">Payment Information:</strong> Processed securely through Cashfree Payment Gateway. We do not store your card or UPI details.</li>
              <li><strong className="text-white">Technical Data:</strong> IP address, browser type, device information for security and analytics.</li>
              <li><strong className="text-white">Project Data:</strong> Requirements, documents, and communications related to your project with us.</li>
            </ul>
          </Section>

          <Section title="3. How We Use Your Information">
            <p>We use your data to:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6 text-white/70">
              <li>Provide and maintain our web development and IT services</li>
              <li>Process payments and generate invoices/receipts</li>
              <li>Communicate with you about projects, renewals, and support</li>
              <li>Send renewal reminders for domain, hosting, and AMC services</li>
              <li>Improve our services and customer experience</li>
              <li>Comply with legal and tax obligations</li>
            </ul>
          </Section>

          <Section title="4. Data Sharing">
            <p>
              We do not sell your personal data. We may share information with:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-6 text-white/70">
              <li><strong className="text-white">Payment Processors:</strong> Cashfree for secure payment processing</li>
              <li><strong className="text-white">Service Providers:</strong> Domain registrars, hosting providers (only as needed for your services)</li>
              <li><strong className="text-white">Legal Authorities:</strong> When required by law or to protect our rights</li>
            </ul>
          </Section>

          <Section title="5. Data Security">
            <p>
              We implement industry-standard security measures including:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-6 text-white/70">
              <li>SSL/TLS encryption for all data transmission</li>
              <li>Encrypted password storage using bcrypt</li>
              <li>Role-based access control for team members</li>
              <li>Regular security audits and updates</li>
              <li>Secure payment processing via PCI-compliant gateway</li>
            </ul>
          </Section>

          <Section title="6. Data Retention">
            <p>
              We retain your data for as long as necessary to provide our services and comply with legal obligations. Business records (invoices, receipts) are retained for 8 years as per Indian tax laws. You can request deletion of your data by contacting us, subject to legal retention requirements.
            </p>
          </Section>

          <Section title="7. Your Rights">
            <p>You have the right to:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6 text-white/70">
              <li>Access your personal data we hold</li>
              <li>Request correction of inaccurate data</li>
              <li>Request deletion of your data (subject to legal obligations)</li>
              <li>Opt-out of marketing communications</li>
              <li>Lodge a complaint with the relevant data protection authority</li>
            </ul>
          </Section>

          <Section title="8. Cookies">
            <p>
              Our website uses essential cookies for authentication and session management. We do not use third-party tracking cookies for advertising. You can control cookies through your browser settings.
            </p>
          </Section>

          <Section title="9. Children's Privacy">
            <p>
              Our services are not directed to individuals under 18. We do not knowingly collect personal data from children.
            </p>
          </Section>

          <Section title="10. Changes to This Policy">
            <p>
              We may update this privacy policy from time to time. Changes will be posted on this page with an updated "Last updated" date. Continued use of our services after changes constitutes acceptance of the new policy.
            </p>
          </Section>

          <Section title="11. Contact Us">
            <p>
              For privacy-related queries or to exercise your rights, contact us at:
            </p>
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