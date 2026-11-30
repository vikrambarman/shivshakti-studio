"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { RoleBadge } from "./role-badge";
import { updateMemberRoleAction, toggleMemberActiveAction } from "@/server/actions/team";
import { formatDate } from "@/lib/utils";
import type { UserRole } from "@prisma/client";
import { UserCheck, UserX, Shield, MoreHorizontal } from "lucide-react";

interface Member {
  id: string;
  name: string | null;
  email: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
}

export function TeamMembersList({ members, currentUserId }: { members: Member[]; currentUserId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  async function changeRole(userId: string, role: UserRole) {
  if (!confirm(`Change role to ${role}?`)) return;
  setBusy(userId);
  await updateMemberRoleAction({
    userId,
    role: role as "ADMIN" | "MANAGER" | "DEVELOPER",
  });
  setBusy(null);
  router.refresh();
}

  async function toggleActive(userId: string, active: boolean) {
    if (!confirm(`${active ? "Activate" : "Deactivate"} this member?`)) return;
    setBusy(userId);
    await toggleMemberActiveAction(userId, active);
    setBusy(null);
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {members.map((m) => (
        <div
          key={m.id}
          className={`glass-card flex flex-wrap items-center justify-between gap-4 rounded-xl border-white/10 bg-white/5 p-4 ${
            !m.isActive ? "opacity-50" : ""
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-sm font-bold text-white">
              {(m.name || m.email || "?").charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-medium text-white">
                {m.name || "Unnamed"}
                {m.id === currentUserId && <span className="ml-2 text-[10px] text-white/40">(you)</span>}
              </p>
              <p className="text-xs text-white/50">{m.email}</p>
              <p className="text-[11px] text-white/30">Joined {formatDate(m.createdAt)}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <RoleBadge role={m.role} />

            {m.id !== currentUserId && (
              <>
                <select
                  value={m.role}
                  onChange={(e) => changeRole(m.id, e.target.value as UserRole)}
                  disabled={busy === m.id}
                  className="h-8 rounded-md border border-white/10 bg-white/5 px-2 text-xs text-white"
                >
                  <option value="ADMIN">Admin</option>
                  <option value="MANAGER">Manager</option>
                  <option value="DEVELOPER">Developer</option>
                </select>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleActive(m.id, !m.isActive)}
                  disabled={busy === m.id}
                  className={m.isActive ? "border-red-500/30 text-red-300 hover:bg-red-500/10" : "border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10"}
                >
                  {m.isActive ? <UserX className="mr-1 h-3 w-3" /> : <UserCheck className="mr-1 h-3 w-3" />}
                  {m.isActive ? "Deactivate" : "Activate"}
                </Button>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}