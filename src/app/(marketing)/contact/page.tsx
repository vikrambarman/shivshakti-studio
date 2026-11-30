import { GradientWrapper } from "@/components/shared/gradient-wrapper";
import { ContactForm } from "@/components/marketing/contact-form";
import { MapPin, Phone, Mail, Clock } from "lucide-react";

export const metadata = {
  title: "Contact Us | Web Development in Ambikapur | Shivshakti Studio",
  description: "Get in touch with Shivshakti Studio for web development, e-commerce, and IT services in Ambikapur, Chhattisgarh. Free consultation available.",
};

export default function ContactPage() {
  return (
    <GradientWrapper variant="medium">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-bold text-white sm:text-5xl">
            Get in <span className="gradient-text">Touch</span>
          </h1>
          <p className="mt-4 text-lg text-white/60">
            Tell us about your project. We'll get back to you within 24 hours.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {/* Contact Info */}
          <div className="space-y-6">
            <div className="glass-card rounded-xl border-white/10 bg-white/5 p-6">
              <h2 className="mb-6 text-2xl font-bold text-white">Contact Information</h2>
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-500/20">
                    <MapPin className="h-5 w-5 text-indigo-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">Address</p>
                    <p className="text-sm text-white/60">
                      Shivshakti Computer Academy<br />
                      Ambikapur, Surguja<br />
                      Chhattisgarh - 497001
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-500/20">
                    <Phone className="h-5 w-5 text-indigo-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">Phone</p>
                    <p className="text-sm text-white/60">+91 98765 43210</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-500/20">
                    <Mail className="h-5 w-5 text-indigo-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">Email</p>
                    <p className="text-sm text-white/60">studio@shivshakticomputer.in</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-500/20">
                    <Clock className="h-5 w-5 text-indigo-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">Business Hours</p>
                    <p className="text-sm text-white/60">
                      Monday - Saturday: 9:00 AM - 7:00 PM<br />
                      Sunday: Closed
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-card rounded-xl border-emerald-500/20 bg-emerald-500/5 p-6">
              <h3 className="text-lg font-semibold text-white">Why Choose Us?</h3>
              <ul className="mt-4 space-y-2 text-sm text-white/70">
                <li>✓ Free consultation & quote</li>
                <li>✓ 50+ successful projects</li>
                <li>✓ Local support in Ambikapur</li>
                <li>✓ 24/7 emergency support</li>
                <li>✓ Transparent pricing</li>
              </ul>
            </div>
          </div>

          {/* Contact Form */}
          <div className="glass-card rounded-xl border-white/10 bg-white/5 p-6">
            <h2 className="mb-6 text-2xl font-bold text-white">Send Us a Message</h2>
            <ContactForm />
          </div>
        </div>
      </div>
    </GradientWrapper>
  );
}