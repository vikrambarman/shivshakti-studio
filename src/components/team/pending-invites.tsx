import { formatDate } from "@/lib/utils";
import { RoleBadge } from "./role-badge";
import type { UserRole } from "@prisma/client";
import { Clock } from "lucide-react";

interface Invite {
  id: string;
  email: string;
  role: UserRole;
  expiresAt: Date;
  invitedByName: string | null;
}

export function PendingInvites({ invites }: { invites: Invite[] }) {
  if (invites.length === 0) return null;

  return (
    <div className="glass-card rounded-xl border-amber-500/20 bg-amber-500/5 p-4">
      <div className="mb-3 flex items-center gap-2">
        <Clock className="h-4 w-4 text-amber-300" />
        <h3 className="text-sm font-semibold text-white">Pending Invitations</h3>
      </div>
      <div className="space-y-2">
        {invites.map((i) => (
          <div key={i.id} className="flex items-center justify-between rounded-lg border border-white/5 bg-white/5 px-3 py-2 text-sm">
            <div>
              <p className="text-white">{i.email}</p>
              <p className="text-[11px] text-white/40">
                Invited by {i.invitedByName ?? "—"} · Expires {formatDate(i.expiresAt)}
              </p>
            </div>
            <RoleBadge role={i.role} />
          </div>
        ))}
      </div>
    </div>
  );
}