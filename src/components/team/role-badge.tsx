import type { UserRole } from "@prisma/client";
import { cn } from "@/lib/utils";
import { Shield, ShieldCheck, Code2, User } from "lucide-react";

const config: Record<UserRole, { label: string; tone: string; Icon: typeof Shield }> = {
  ADMIN: { label: "Admin", tone: "bg-purple-500/15 text-purple-300 border-purple-500/30", Icon: ShieldCheck },
  MANAGER: { label: "Manager", tone: "bg-blue-500/15 text-blue-300 border-blue-500/30", Icon: Shield },
  DEVELOPER: { label: "Developer", tone: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30", Icon: Code2 },
  CLIENT: { label: "Client", tone: "bg-white/10 text-white/70 border-white/20", Icon: User },
};

export function RoleBadge({ role, className }: { role: UserRole; className?: string }) {
  const { label, tone, Icon } = config[role];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold", tone, className)}>
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
}