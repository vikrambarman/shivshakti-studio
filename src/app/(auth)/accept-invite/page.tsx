import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { GradientWrapper } from "@/components/shared/gradient-wrapper";
import { AcceptInviteForm } from "@/components/team/accept-invite-form";

export default async function AcceptInvitePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  if (!token) {
    return (
      <GradientWrapper variant="strong">
        <div className="flex min-h-screen items-center justify-center p-4">
          <div className="glass-card max-w-md rounded-2xl p-8 text-center">
            <h1 className="text-xl font-bold text-white">Invalid Link</h1>
            <p className="mt-2 text-sm text-white/60">This invitation link is missing a token.</p>
          </div>
        </div>
      </GradientWrapper>
    );
  }

  const invite = await db.teamInvite.findUnique({ where: { token } });
  if (!invite || invite.status !== "PENDING" || invite.expiresAt < new Date()) {
    return (
      <GradientWrapper variant="strong">
        <div className="flex min-h-screen items-center justify-center p-4">
          <div className="glass-card max-w-md rounded-2xl p-8 text-center">
            <h1 className="text-xl font-bold text-white">Invitation Expired</h1>
            <p className="mt-2 text-sm text-white/60">
              This invitation has expired or already been used. Please contact your admin.
            </p>
          </div>
        </div>
      </GradientWrapper>
    );
  }

  return (
    <GradientWrapper variant="strong">
      <div className="flex min-h-screen items-center justify-center p-4">
        <AcceptInviteForm token={token} email={invite.email} role={invite.role} />
      </div>
    </GradientWrapper>
  );
}