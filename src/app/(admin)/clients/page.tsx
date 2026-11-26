import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Plus, Users } from "lucide-react";
import { AddClientDialog } from "@/components/shared/add-client-dialog";

export default async function ClientsPage() {
  const session = await auth();
  if (!session || session.user.role === "CLIENT") redirect("/overview");

  const clients = await db.client.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { projects: true, subscriptions: true } }
    }
  });

  return (
    <DashboardShell>
      <div className="space-y-6 page-transition">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Client Management</h1>
            <p className="text-white/60">Manage your clients and their portal access.</p>
          </div>
          <AddClientDialog />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {clients.map((client) => (
            <div key={client.id} className="glass-card glass-card-hover border-white/10 bg-white/5 rounded-xl p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="h-10 w-10 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                  <Users className="h-5 w-5 text-indigo-400" />
                </div>
                <span className="text-xs text-white/40">{new Date(client.createdAt).toLocaleDateString()}</span>
              </div>
              <h3 className="text-lg font-bold text-white mb-1">{client.companyName}</h3>
              <p className="text-sm text-white/60 mb-4">{client.contactPerson}</p>
              
              <div className="flex items-center gap-4 text-xs text-white/50 border-t border-white/10 pt-4">
                <span>{client._count.projects} Projects</span>
                <span>{client._count.subscriptions} Subscriptions</span>
              </div>
              
              <div className="mt-4 pt-4 border-t border-white/10">
                <p className="text-xs text-white/40 mb-1">Email:</p>
                <p className="text-sm text-white">{client.email}</p>
                <p className="text-xs text-white/40 mt-2 mb-1">Phone:</p>
                <p className="text-sm text-white">{client.phone}</p>
              </div>
            </div>
          ))}
        </div>
        
        {clients.length === 0 && (
          <div className="glass-card border-white/10 bg-white/5 rounded-xl p-8 text-center text-white/50">
            No clients found. Add your first client to get started.
          </div>
        )}
      </div>
    </DashboardShell>
  );
}