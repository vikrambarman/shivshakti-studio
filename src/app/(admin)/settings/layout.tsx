import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { SettingsNav } from "@/components/settings/settings-nav";

export default async function SettingsLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role === "CLIENT") redirect("/overview");

  return (
    <DashboardShell>
      <div className="page-transition space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Settings</h1>
          <p className="text-white/60">Manage your business, billing, team, and system preferences.</p>
        </div>
        <SettingsNav />
        {children}
      </div>
    </DashboardShell>
  );
}