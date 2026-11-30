import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Package, Shapes, Palette, Handshake, SlidersHorizontal } from "lucide-react";

const tabs = [
  { href: "/rate-card/industries", label: "Industries", icon: Package },
  { href: "/rate-card/addons", label: "Add-ons", icon: Shapes },
  { href: "/rate-card/tiers", label: "Design tiers", icon: Palette },
  { href: "/rate-card/plans", label: "Care plans", icon: Handshake },
  { href: "/rate-card/config", label: "Global config", icon: SlidersHorizontal },
];

export default async function RateCardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role === "CLIENT") redirect("/overview");

  return (
    <DashboardShell>
      <div className="page-transition space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Services Rate Card</h1>
          <p className="text-white/60">Everything on the public <span className="text-indigo-300">/services</span> configurator is driven from here. Save → the live page updates.</p>
        </div>
        <nav className="glass-card flex flex-wrap gap-1 rounded-xl border-white/10 bg-white/5 p-1.5">
          {tabs.map((t) => (
            <Link key={t.href} href={t.href} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white/60 transition-all hover:bg-white/5 hover:text-white">
              <t.icon className="h-4 w-4" /> {t.label}
            </Link>
          ))}
        </nav>
        {children}
      </div>
    </DashboardShell>
  );
}