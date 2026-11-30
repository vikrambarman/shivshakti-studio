import Link from "next/link";
import type { Metadata } from "next";
import { GradientWrapper } from "@/components/shared/gradient-wrapper";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Globe,
  ShoppingCart,
  Database,
  Wrench,
  Shield,
  Zap,
  Check,
  MapPin,
  Phone,
  Mail,
  Code2,
  Layout,
  Server,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Shivshakti Studio | Professional Web Development in Ambikapur",
  description:
    "Professional web development, e-commerce, and custom ERP solutions in Ambikapur, Chhattisgarh. Built by experienced IT faculty and academy owners. Get a free consultation today.",
};

export default function HomePage() {
  return (
    <GradientWrapper variant="strong">
      {/* 1. HERO SECTION: Clean, Centered, High Impact */}
      <section className="relative overflow-hidden pt-20 pb-16 sm:pt-28 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-sm text-indigo-300 backdrop-blur">
              <span className="flex h-2 w-2 rounded-full bg-indigo-400 animate-pulse" />
              Based in Ambikapur, Serving Chhattisgarh
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Modern{" "}
              <span className="gradient-text">Web Development</span>
              <br className="hidden sm:block" /> & IT Solutions
            </h1>

            <p className="mt-6 text-lg text-white/70 sm:text-xl max-w-2xl mx-auto">
              Transform your local business with fast, secure, and scalable digital platforms. 
              Built by experienced IT professionals who understand both technology and your business needs.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/contact">
                <Button size="lg" className="gradient-button text-white px-8 h-12 text-base">
                  Get Free Consultation <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="#services">
                <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 px-8 h-12 text-base">
                  Explore Services
                </Button>
              </Link>
            </div>

            {/* Tech Stack Credibility */}
            <div className="mt-16 border-t border-white/10 pt-8">
              <p className="text-xs font-medium uppercase tracking-wider text-white/40 mb-6">
                Powered by Modern Technology
              </p>
              <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 text-white/50">
                {["Next.js", "React", "Node.js", "PostgreSQL", "Tailwind CSS", "AWS"].map((tech) => (
                  <span key={tech} className="flex items-center gap-2 text-sm font-medium">
                    <Code2 className="h-4 w-4" /> {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. OUR ROOTS SECTION: 2-Column Layout (Builds Local Trust) */}
      <section className="border-y border-white/10 bg-white/5 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-lg bg-indigo-500/10 px-3 py-1 text-sm text-indigo-300">
                <Shield className="h-4 w-4" />
                Our Foundation
              </div>
              <h2 className="text-3xl font-bold text-white sm:text-4xl">
                Backed by <span className="gradient-text">Shivshakti Computer Academy</span>
              </h2>
              <p className="mt-4 text-lg text-white/70">
                We aren't just another freelance agency. We are the founders of a successful computer academy in Ambikapur, backed by 5+ years of senior IT faculty experience. 
              </p>
              <p className="mt-4 text-white/60">
                This means we don't just write code; we understand how to train, support, and maintain technology for local businesses. When you work with us, you get the reliability of an established institution with the innovation of a modern tech studio.
              </p>
            </div>
            <div className="relative">
              <div className="glass-card rounded-2xl border-white/10 bg-white/5 p-8 relative z-10">
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-button">
                    <Layout className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Local Expertise</h3>
                    <p className="text-sm text-white/60">Deep understanding of Ambikapur market</p>
                  </div>
                </div>
                <ul className="space-y-3">
                  {[
                    "Dedicated post-launch support & training",
                    "Transparent pricing with no hidden costs",
                    "Face-to-face consultation available",
                    "Long-term partnership, not just a one-time project"
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-white/80">
                      <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-indigo-600/20 blur-3xl" />
            </div>
          </div>
        </div>
      </section>

      {/* 3. SERVICES SECTION: Alternating Zig-Zag Layout */}
      <section id="services" className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              End-to-End <span className="gradient-text">Digital Solutions</span>
            </h2>
            <p className="mt-4 text-white/60">
              Everything your business needs to establish and grow its online presence.
            </p>
          </div>

          <div className="space-y-20">
            {/* Service 1: Left Text, Right Visual */}
            <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
              <div className="order-2 lg:order-1">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/20">
                  <Globe className="h-6 w-6 text-indigo-400" />
                </div>
                <h3 className="text-2xl font-bold text-white">Custom Website Development</h3>
                <p className="mt-4 text-white/70">
                  Stand out with a website that reflects your brand's professionalism. We build fast, mobile-responsive, and SEO-optimized websites tailored to your specific business requirements.
                </p>
                <ul className="mt-6 space-y-2">
                  {["Business & Portfolio Websites", "SEO-Optimized Structure", "Mobile-First Responsive Design"].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-white/60">
                      <Check className="h-4 w-4 text-emerald-400" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="order-1 lg:order-2">
                <div className="glass-card rounded-2xl border-white/10 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 p-8 aspect-video flex items-center justify-center">
                  <Server className="h-16 w-16 text-white/20" />
                </div>
              </div>
            </div>

            {/* Service 2: Right Text, Left Visual */}
            <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
              <div className="order-1">
                <div className="glass-card rounded-2xl border-white/10 bg-gradient-to-br from-purple-500/10 to-pink-500/10 p-8 aspect-video flex items-center justify-center">
                  <Database className="h-16 w-16 text-white/20" />
                </div>
              </div>
              <div className="order-2">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/20">
                  <Database className="h-6 w-6 text-purple-400" />
                </div>
                <h3 className="text-2xl font-bold text-white">E-Commerce & Custom ERP/CRM</h3>
                <p className="mt-4 text-white/70">
                  Move beyond basic websites. We build powerful online stores with secure payment gateways (like Cashfree) and custom management systems to handle your inventory, billing, and customer relationships effortlessly.
                </p>
                <ul className="mt-6 space-y-2">
                  {["Secure Payment Gateway Integration", "Inventory & Order Management", "Custom Business Logic & Automation"].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-white/60">
                      <Check className="h-4 w-4 text-emerald-400" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Service 3: Left Text, Right Visual */}
            <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
              <div className="order-2 lg:order-1">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20">
                  <Wrench className="h-6 w-6 text-emerald-400" />
                </div>
                <h3 className="text-2xl font-bold text-white">AMC & IT Infrastructure Support</h3>
                <p className="mt-4 text-white/70">
                  Your digital assets need care. We offer comprehensive Annual Maintenance Contracts (AMC), domain/hosting management, and VPS administration so you never have to worry about your website going down.
                </p>
                <ul className="mt-6 space-y-2">
                  {["Proactive Security Updates", "Domain & Hosting Renewal Management", "Priority Technical Support"].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-white/60">
                      <Check className="h-4 w-4 text-emerald-400" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="order-1 lg:order-2">
                <div className="glass-card rounded-2xl border-white/10 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 p-8 aspect-video flex items-center justify-center">
                  <Zap className="h-16 w-16 text-white/20" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. OUR PROCESS SECTION: 4-Step Horizontal Layout */}
      <section className="border-y border-white/10 bg-white/5 backdrop-blur py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              How We <span className="gradient-text">Work</span>
            </h2>
            <p className="mt-4 text-white/60">
              A transparent, structured approach to delivering your project on time.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: "01", title: "Consultation", desc: "We discuss your business goals, requirements, and budget to understand your exact needs." },
              { step: "02", title: "Proposal & Blueprint", desc: "You receive a detailed proposal with clear pricing, timelines, and technical architecture." },
              { step: "03", title: "Development", desc: "Our team builds your solution with regular progress updates and milestone approvals." },
              { step: "04", title: "Launch & Support", desc: "We deploy your project, provide training, and offer ongoing AMC for peace of mind." },
            ].map((item, index) => (
              <div key={index} className="relative glass-card rounded-xl border-white/10 bg-white/5 p-6">
                <span className="text-4xl font-bold text-white/5 absolute top-4 right-4">{item.step}</span>
                <h3 className="mt-8 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm text-white/60 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. LOCATION & CONTACT SECTION: 2-Column with Google Map */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            {/* Left: Contact Info & Map */}
            <div>
              <h2 className="text-3xl font-bold text-white sm:text-4xl mb-6">
                Visit Our <span className="gradient-text">Office</span>
              </h2>
              <p className="text-white/70 mb-8">
                Prefer a face-to-face discussion? Visit our parent academy office in Ambikapur. We believe in building relationships, not just transactions.
              </p>

              <div className="space-y-6 mb-8">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-500/20">
                    <MapPin className="h-5 w-5 text-indigo-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">Shivshakti Computer Academy</p>
                    <p className="text-sm text-white/60">Ambikapur, Surguja, Chhattisgarh - 497001</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-500/20">
                    <Phone className="h-5 w-5 text-indigo-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">Call Us</p>
                    <p className="text-sm text-white/60">+91 74770 36832</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-500/20">
                    <Mail className="h-5 w-5 text-indigo-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">Email</p>
                    <p className="text-sm text-white/60">shivshakticomputeracademy25@gmail.com</p>
                  </div>
                </div>
              </div>

              {/* Google Map Embed */}
              <div className="glass-card rounded-xl border-white/10 overflow-hidden h-64 w-full">
                {/* NOTE: Replace the src URL below with your actual Google Maps Embed link */}
                <iframe 
                  title="Shivshakti Computer Academy Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d29347.578503224267!2d83.1717376!3d23.153868799999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3989a1fdb11b2e2f%3A0x71e0d512323e169f!2sShivshakti%20Computer%20Academy!5e0!3m2!1sen!2sin!4v1796028251359!5m2!1sen!2sin" 
                  width="100%" 
                  height="100%" 
                  style={{ border: 0 }} 
                  allowFullScreen 
                  loading="lazy" 
                  className="grayscale hover:grayscale-0 transition-all duration-500"
                  referrerPolicy="no-referrer-when-downgrade">
                </iframe>
              </div>
            </div>

            {/* Right: Quick CTA Card */}
            <div className="glass-card rounded-2xl border-indigo-500/20 bg-indigo-500/5 p-8 lg:p-12 flex flex-col justify-center">
              <h3 className="text-2xl font-bold text-white mb-4">Ready to start your project?</h3>
              <p className="text-white/70 mb-8">
                Get a free, no-obligation consultation and a detailed proposal for your business. Let's build something great together.
              </p>
              <div className="space-y-4">
                <Link href="/contact" className="block">
                  <Button size="lg" className="gradient-button w-full text-white h-12 text-base">
                    Request Free Quote <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/services" className="block">
                  <Button size="lg" variant="outline" className="w-full border-white/20 text-white hover:bg-white/10 h-12 text-base">
                    View Detailed Services
                  </Button>
                </Link>
              </div>
              <p className="mt-6 text-center text-xs text-white/40">
                Typically respond within 2-4 hours during business days.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FINAL CTA SECTION: Full Width Gradient */}
      <section className="relative overflow-hidden py-20">
        <div className="absolute inset-0 gradient-bg-animated opacity-20" />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Let's Build Your Digital Presence
          </h2>
          <p className="mt-4 text-lg text-white/80">
            Join the growing list of Ambikapur businesses trusting Shivshakti Studio for their technology needs.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/contact">
              <Button size="lg" className="bg-white text-zinc-900 hover:bg-white/90 px-8 h-12 text-base font-semibold">
                Get Started Today
              </Button>
            </Link>
            <a href="tel:+917477036832">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 px-8 h-12 text-base">
                <Phone className="mr-2 h-4 w-4" /> Call Now
              </Button>
            </a>
          </div>
        </div>
      </section>
    </GradientWrapper>
  );
}