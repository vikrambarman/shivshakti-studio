import Link from "next/link";
import type { Metadata } from "next";
import { GradientWrapper } from "@/components/shared/gradient-wrapper";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  ExternalLink,
  Code2,
  Database,
  CreditCard,
  Shield,
  Zap,
  Layout,
  CheckCircle2,
  Briefcase,
  Sparkles,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Portfolio | Our Work & Capabilities | Shivshakti Studio",
  description:
    "Explore our featured work including the Shivshakti Studio platform — a complete agency ERP with CRM, billing, and client portal. See what we can build for your business.",
};

const featuredProject = {
  title: "Shivshakti Studio Platform",
  subtitle: "Complete Agency ERP & Client Portal",
  description:
    "We built this very platform you're browsing — a complete agency management system with CRM, automated proposals, project tracking, Cashfree payment integration, AMC renewals, team management, and a client portal. This is our flagship project that demonstrates our ability to build complex, production-ready SaaS applications.",
  techStack: [
    "Next.js 16",
    "TypeScript",
    "PostgreSQL",
    "Prisma ORM",
    "NextAuth.js",
    "Cashfree API",
    "Tailwind CSS",
    "Resend Email",
    "pdf-lib",
    "Vercel",
  ],
  features: [
    "Role-based access (Admin, Manager, Developer, Client)",
    "Automated proposal builder with margin calculation",
    "Cashfree payment gateway with webhook verification",
    "Auto-generated PDF receipts via email",
    "Domain, VPS, AMC renewal tracking with reminders",
    "Team management with audit logs",
    "Light/Dark theme switching",
    "Email OTP 2FA for security",
    "Local SEO optimized public website",
  ],
  metrics: [
    { label: "Modules", value: "15+" },
    { label: "Database Tables", value: "20+" },
    { label: "API Endpoints", value: "50+" },
    { label: "Security Layers", value: "7" },
  ],
};

const capabilities = [
  {
    icon: Layout,
    title: "Business Websites",
    description: "Professional websites for local businesses, clinics, shops, and service providers.",
  },
  {
    icon: CreditCard,
    title: "E-Commerce Platforms",
    description: "Online stores with payment gateways, inventory, and order management.",
  },
  {
    icon: Database,
    title: "Custom Software",
    description: "ERP, CRM, billing systems, and internal tools tailored to your workflow.",
  },
  {
    icon: Shield,
    title: "Secure Applications",
    description: "Authentication, role-based access, audit logs, and encrypted data storage.",
  },
  {
    icon: Zap,
    title: "Performance-First",
    description: "Sub-2-second load times, SEO-optimized, mobile-responsive by default.",
  },
  {
    icon: Sparkles,
    title: "Premium UI/UX",
    description: "Modern glassmorphism designs, smooth animations, and intuitive interfaces.",
  },
];

const techShowcase = [
  { name: "Next.js 16", desc: "Full-stack React framework", icon: "⚛️" },
  { name: "PostgreSQL", desc: "Enterprise-grade database", icon: "🐘" },
  { name: "TypeScript", desc: "Type-safe JavaScript", icon: "📘" },
  { name: "Cashfree", desc: "Payment gateway", icon: "💳" },
  { name: "Prisma ORM", desc: "Modern database toolkit", icon: "🔷" },
  { name: "Tailwind CSS", desc: "Utility-first styling", icon: "🎨" },
  { name: "NextAuth.js", desc: "Authentication system", icon: "🔐" },
  { name: "Vercel", desc: "Edge deployment", icon: "▲" },
];

export default function PortfolioPage() {
  return (
    <GradientWrapper variant="medium">
      {/* HERO */}
      <section className="pt-20 pb-12 sm:pt-28 sm:pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-sm text-indigo-300">
              <Briefcase className="h-4 w-4" />
              Our Work & Capabilities
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              What We <span className="gradient-text">Can Build</span>
            </h1>
            <p className="mt-6 text-lg text-white/70 sm:text-xl">
              We believe in showing, not just telling. Explore our featured work 
              and see the quality of solutions we deliver.
            </p>
          </div>
        </div>
      </section>

      {/* FEATURED PROJECT - THE PLATFORM ITSELF */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center gap-3">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <span className="text-xs font-semibold uppercase tracking-wider text-white/40">
              Featured Project
            </span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          </div>

          <div className="glass-card overflow-hidden rounded-3xl border-white/10 bg-white/5">
            {/* Project Header with Mock UI Preview */}
            <div className="relative bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-pink-500/20 p-8 sm:p-12">
              <div className="mx-auto max-w-4xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  LIVE PROJECT
                </div>
                <h2 className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
                  {featuredProject.title}
                </h2>
                <p className="mt-2 text-lg text-white/70">{featuredProject.subtitle}</p>

                {/* Mock Dashboard Preview */}
                <div className="mt-8 glass-card rounded-xl border-white/10 bg-black/40 p-4 backdrop-blur">
                  <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-4">
                    <div className="flex gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-full bg-red-500/60" />
                      <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/60" />
                      <div className="h-2.5 w-2.5 rounded-full bg-green-500/60" />
                    </div>
                    <div className="flex-1 text-center text-xs text-white/40">
                      studio.shivshakticomputer.in/dashboard
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-4">
                    {featuredProject.metrics.map((metric) => (
                      <div key={metric.label} className="rounded-lg bg-white/5 border border-white/10 p-3">
                        <p className="text-2xl font-bold gradient-text">{metric.value}</p>
                        <p className="text-xs text-white/50">{metric.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Project Details */}
            <div className="p-8 sm:p-12">
              <div className="grid gap-10 lg:grid-cols-2">
                <div>
                  <h3 className="text-xl font-bold text-white mb-4">About This Project</h3>
                  <p className="text-white/70 leading-relaxed">
                    {featuredProject.description}
                  </p>

                  <div className="mt-6">
                    <h4 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3">
                      Key Features
                    </h4>
                    <ul className="space-y-2">
                      {featuredProject.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-sm text-white/80">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white mb-4">Tech Stack Used</h3>
                  <div className="flex flex-wrap gap-2 mb-8">
                    {featuredProject.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <h4 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3">
                    What This Means For You
                  </h4>
                  <p className="text-white/70 leading-relaxed">
                    The same architecture, security standards, and code quality that powers 
                    this platform can be built for your business. Whether you need a simple 
                    website or a complex SaaS application, we deliver production-ready solutions.
                  </p>

                  <div className="mt-6">
                    <Link href="/contact">
                      <Button className="gradient-button text-white">
                        Discuss Your Project <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CAPABILITIES */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              What We <span className="gradient-text">Can Build</span> For You
            </h2>
            <p className="mt-4 text-white/60">
              Based on our expertise, here's the range of solutions we can deliver.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.title}
                  className="glass-card glass-card-hover rounded-xl border-white/10 bg-white/5 p-6"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/20">
                    <Icon className="h-6 w-6 text-indigo-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">{cap.title}</h3>
                  <p className="mt-2 text-sm text-white/60 leading-relaxed">{cap.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TECH SHOWCASE */}
      <section className="border-y border-white/10 bg-white/5 backdrop-blur py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Our <span className="gradient-text">Tech Arsenal</span>
            </h2>
            <p className="mt-4 text-white/60">
              The tools and technologies we use to build your solutions.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
            {techShowcase.map((tech) => (
              <div
                key={tech.name}
                className="glass-card rounded-xl border-white/10 bg-white/5 p-5 text-center hover:bg-white/10 transition-colors"
              >
                <div className="text-3xl mb-2">{tech.icon}</div>
                <h3 className="font-semibold text-white">{tech.name}</h3>
                <p className="text-xs text-white/50 mt-1">{tech.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HONEST NOTE */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="glass-card rounded-2xl border-amber-500/20 bg-amber-500/5 p-8 sm:p-10">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-amber-500/20">
                <Shield className="h-6 w-6 text-amber-400" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2">
                  A Note on Transparency
                </h3>
                <p className="text-white/70 leading-relaxed">
                  We're a growing studio, and our portfolio page reflects our current stage. 
                  The <strong className="text-white">Shivshakti Studio Platform</strong> showcased above 
                  is our flagship project — a real, production-grade application that we use daily. 
                  We're actively taking on new client projects and will keep updating this page 
                  with more case studies. What you see here is 100% real work — no stock templates, 
                  no fake demos.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-16 sm:pb-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="glass-card relative overflow-hidden rounded-3xl border-indigo-500/20 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 p-8 sm:p-12 text-center">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Ready to Be Our Next Success Story?
            </h2>
            <p className="mt-4 text-lg text-white/70 max-w-2xl mx-auto">
              Let's discuss your project. We'll provide a detailed proposal with 
              transparent pricing and realistic timelines.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/contact">
                <Button size="lg" className="gradient-button text-white px-8 h-12">
                  Start Your Project <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/services">
                <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 px-8 h-12">
                  View Services
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </GradientWrapper>
  );
}