"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Building2, Receipt, Mail, Users, Activity, Bell } from "lucide-react";

const tabs = [
  { href: "/settings/general", label: "General", icon: Building2 },
  { href: "/settings/billing", label: "Billing", icon: Receipt },
  { href: "/settings/email", label: "Email", icon: Mail },
  { href: "/settings/notifications", label: "Notifications", icon: Bell },
  { href: "/settings/team", label: "Team", icon: Users },
  { href: "/settings/audit", label: "Audit Logs", icon: Activity },
];

export function SettingsNav() {
  const pathname = usePathname();

  return (
    <nav className="glass-card flex flex-wrap gap-1 rounded-xl border-white/10 bg-white/5 p-1.5">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all",
              active ? "gradient-button text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
            )}
          >
            <Icon className="h-4 w-4" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}