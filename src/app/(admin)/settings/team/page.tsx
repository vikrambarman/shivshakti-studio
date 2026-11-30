import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { TeamMembersList } from "@/components/team/team-members-list";
import { PendingInvites } from "@/components/team/pending-invites";
import { InviteMemberDialog } from "@/components/team/invite-member-dialog";
import { listTeamMembersAction } from "@/server/actions/team";

export default async function TeamSettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const res = await listTeamMembersAction();

  if (!res.success) {
    return <div className="text-red-300">{res.error}</div>;
  }
  if (!res.data) {
    return <div className="text-red-300">Failed to load team data</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">Team Members</h2>
        <InviteMemberDialog />
      </div>
      <PendingInvites invites={res.data.pendingInvites} />
      <TeamMembersList members={res.data.members} currentUserId={session.user.id} />
    </div>
  );
}