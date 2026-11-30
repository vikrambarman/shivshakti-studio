import Link from "next/link";
import { Sparkles, MapPin, Phone, Mail } from "lucide-react";

export function MarketingFooter() {
  return (
    <footer className="border-t border-white/10 bg-black/40 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-button">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">Shivshakti Studio</p>
                <p className="text-[10px] text-white/60">Powered by Shivshakti Computer Academy</p>
              </div>
            </div>
            <p className="text-sm text-white/60">
              Premium web development & IT services in Ambikapur, Chhattisgarh.
            </p>
          </div>

          {/* Services */}
          <div>
            <h4 className="mb-3 text-sm font-semibold text-white">Services</h4>
            <ul className="space-y-2 text-sm text-white/60">
              <li><Link href="/services" className="hover:text-white">Website Development</Link></li>
              <li><Link href="/services" className="hover:text-white">E-commerce Solutions</Link></li>
              <li><Link href="/services" className="hover:text-white">Custom ERP/CRM</Link></li>
              <li><Link href="/services" className="hover:text-white">AMC & Maintenance</Link></li>
            </ul>
          </div>

          {/* Company */}
<div>
  <h4 className="mb-3 text-sm font-semibold text-white">Company</h4>
  <ul className="space-y-2 text-sm text-white/60">
    <li><Link href="/portfolio" className="hover:text-white">Portfolio</Link></li>
    <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
    <li><Link href="/login" className="hover:text-white">Client Portal</Link></li>
    <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
    <li><Link href="/terms" className="hover:text-white">Terms & Conditions</Link></li>
    <li><Link href="/refund" className="hover:text-white">Refund Policy</Link></li>
  </ul>
</div>

          {/* Contact */}
          <div>
            <h4 className="mb-3 text-sm font-semibold text-white">Contact</h4>
            <ul className="space-y-2 text-sm text-white/60">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>Ambikapur, Surguja, Chhattisgarh - 497001</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 flex-shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 flex-shrink-0" />
                <span>studio@shivshakticomputer.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-6 text-center text-xs text-white/40">
          © {new Date().getFullYear()} Shivshakti Studio. All rights reserved. · 
          Powered by <Link href="https://shivshakticomputer.in" className="text-white/60 hover:text-white">Shivshakti Computer Academy</Link>
        </div>
      </div>
    </footer>
  );
}