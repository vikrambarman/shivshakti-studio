"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  Package,
  Receipt,
  UserCog,
  LogOut,
  Sparkles,
  FileText,
  Settings,
  IndianRupee,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { useState } from "react";

interface SidebarProps {
  role: "ADMIN" | "MANAGER" | "DEVELOPER" | "CLIENT";
}

const adminLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/clients", label: "Clients", icon: Users },
  { href: "/proposals", label: "Proposals", icon: FileText },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/catalog", label: "Service Catalog", icon: Package },
  { href: "/rate-card", label: "Rate Card", icon: IndianRupee },
  { href: "/billing", label: "Billing", icon: Receipt },
  { href: "/team", label: "Team", icon: UserCog },
  { href: "/settings/general", label: "Settings", icon: Settings },
];

const clientLinks = [
  { href: "/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/my-proposals", label: "Proposals", icon: FileText },
  { href: "/my-projects", label: "My Projects", icon: FolderKanban },
  { href: "/subscriptions", label: "Subscriptions", icon: Package },
  { href: "/invoices", label: "Invoices", icon: Receipt },
  { href: "/documents", label: "Documents", icon: Users },
];

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const links = role === "CLIENT" ? clientLinks : adminLinks;
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-white/10 bg-black/40 backdrop-blur-xl">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center gap-2 border-b border-white/10 px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-button">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white">Shivshakti</h1>
            <p className="text-xs text-white/60">Studio</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
            const isHovered = hoveredLink === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                onMouseEnter={() => setHoveredLink(link.href)}
                onMouseLeave={() => setHoveredLink(null)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "gradient-button text-white shadow-lg"
                    : isHovered
                    ? "bg-white/10 text-white"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="border-t border-white/10 p-4">
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/70 transition-all hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}