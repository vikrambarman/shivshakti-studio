import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Plus, Users } from "lucide-react";
import { TeamMembersList } from "@/components/team/team-members-list";
import { PendingInvites } from "@/components/team/pending-invites";
import { InviteMemberDialog } from "@/components/team/invite-member-dialog";
import { listTeamMembersAction } from "@/server/actions/team";

export default async function TeamPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role === "CLIENT") redirect("/overview");

  const res = await listTeamMembersAction();
if (!res.success) {
  return (
    <DashboardShell>
      <div className="page-transition p-8 text-center text-red-300">
        {res.error}
      </div>
    </DashboardShell>
  );
}
if (!res.data) {
  return (
    <DashboardShell>
      <div className="page-transition p-8 text-center text-red-300">
        Failed to load team data
      </div>
    </DashboardShell>
  );
}

  return (
    <DashboardShell>
      <div className="page-transition space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Team</h1>
            <p className="text-white/60">Manage staff, roles, and invitations.</p>
          </div>
          <InviteMemberDialog />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Total Members" value={res.data.members.length} icon={Users} />
          <StatCard
            label="Active"
            value={res.data.members.filter((m) => m.isActive).length}
            icon={Users}
            tone="text-emerald-400"
          />
          <StatCard
            label="Pending Invites"
            value={res.data.pendingInvites.length}
            icon={Users}
            tone="text-amber-400"
          />
        </div>

        <PendingInvites invites={res.data.pendingInvites} />
        <TeamMembersList members={res.data.members} currentUserId={session.user.id} />
      </div>
    </DashboardShell>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  tone = "text-indigo-400",
}: {
  label: string;
  value: number;
  icon: typeof Users;
  tone?: string;
}) {
  return (
    <div className="glass-card rounded-xl border-white/10 bg-white/5 p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-white/60">{label}</p>
        <Icon className={`h-4 w-4 ${tone}`} />
      </div>
      <p className="mt-2 text-2xl font-bold text-white">{value}</p>
    </div>
  );
}