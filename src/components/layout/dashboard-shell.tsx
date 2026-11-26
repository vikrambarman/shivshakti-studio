import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "./sidebar";
import { TopNav } from "./top-nav";

interface DashboardShellProps {
  children: React.ReactNode;
}

export async function DashboardShell({ children }: DashboardShellProps) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="min-h-screen bg-zinc-950">
      <Sidebar role={session.user.role} />
      <div className="pl-64">
        <TopNav
          userName={session.user.name || "User"}
          userEmail={session.user.email || ""}
        />
        <main className="p-6 page-transition">{children}</main>
      </div>
    </div>
  );
}