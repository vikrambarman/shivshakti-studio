import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Plus, Users, Mail, Phone, MoreVertical, Eye, Edit, Trash2 } from "lucide-react";
import { AddClientDialog } from "@/components/shared/add-client-dialog";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { EditClientDialog } from "@/components/shared/edit-client-dialog";

export default async function ClientsPage() {
  const session = await auth();
  if (!session || session.user.role === "CLIENT") redirect("/overview");

  const clients = await db.client.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { projects: true, subscriptions: true, invoices: true } },
      // ✅ FIX: 'user' ki jagah 'users' (plural) use karein
      users: { select: { id: true, isActive: true, role: true } },
    },
  });

  return (
    <>
      <div className="space-y-6 page-transition">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Client Management</h1>
            <p className="text-white/60">Manage your clients and their portal access.</p>
          </div>
          <AddClientDialog />
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-4">
          <StatCard label="Total Clients" value={clients.length} icon={Users} color="text-indigo-400" />
          <StatCard 
            label="Active Projects" 
            value={clients.reduce((sum, c) => sum + c._count.projects, 0)} 
            icon={Users} 
            color="text-emerald-400" 
          />
          <StatCard 
            label="Active Subscriptions" 
            value={clients.reduce((sum, c) => sum + c._count.subscriptions, 0)} 
            icon={Users} 
            color="text-amber-400" 
          />
          <StatCard 
            label="Total Invoices" 
            value={clients.reduce((sum, c) => sum + c._count.invoices, 0)} 
            icon={Users} 
            color="text-purple-400" 
          />
        </div>

        {/* Clients Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {clients.map((client) => {
            // ✅ FIX: users array se first user lein (ya null)
            const primaryUser = client.users[0] ?? null;
            const isActive = primaryUser?.isActive ?? true;

            return (
              <div key={client.id} className="glass-card glass-card-hover border-white/10 bg-white/5 rounded-xl p-6 relative">
                {/* Status Badge */}
                <div className="absolute top-4 right-4">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    isActive 
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30" 
                      : "bg-red-500/15 text-red-300 border border-red-500/30"
                  }`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-emerald-400" : "bg-red-400"}`} />
                    {isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="flex items-start gap-4 mb-4">
                  <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                    <span className="text-lg font-bold text-white">
                      {client.companyName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-white truncate">{client.companyName}</h3>
                    <p className="text-sm text-white/60">{client.contactPerson}</p>
                    <p className="text-xs text-white/40 mt-1">Since {formatDate(client.createdAt)}</p>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-3.5 w-3.5 text-white/40" />
                    <span className="text-white/70 truncate">{client.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-3.5 w-3.5 text-white/40" />
                    <span className="text-white/70">{client.phone}</span>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 pt-4 border-t border-white/10">
                  <div className="text-center">
                    <p className="text-lg font-bold text-white">{client._count.projects}</p>
                    <p className="text-[10px] uppercase tracking-wider text-white/40">Projects</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-white">{client._count.subscriptions}</p>
                    <p className="text-[10px] uppercase tracking-wider text-white/40">Services</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-white">{client._count.invoices}</p>
                    <p className="text-[10px] uppercase tracking-wider text-white/40">Invoices</p>
                  </div>
                </div>

                {/* Actions */}
              <div className="flex gap-2 mt-4 pt-4 border-t border-white/10">
                <Link href={`/clients/${client.id}`} className="flex-1">
                  <Button variant="outline" size="sm" className="w-full border-white/10 text-white/70 hover:text-white hover:bg-white/10">
                    <Eye className="h-3.5 w-3.5 mr-1.5" />
                    View
                  </Button>
                </Link>
                {/* ✅ Yahan Edit Dialog trigger karein */}
                <EditClientDialog client={client} />
              </div>
              </div>
            );
          })}
        </div>
        
        {clients.length === 0 && (
          <div className="glass-card border-white/10 bg-white/5 rounded-xl p-8 text-center text-white/50">
            <Users className="h-12 w-12 mx-auto mb-4 text-white/20" />
            <p className="text-lg font-medium">No clients found</p>
            <p className="text-sm mt-2">Add your first client to get started.</p>
          </div>
        )}
      </div>
    </>
  );
}

function StatCard({ label, value, icon: Icon, color }: { label: string; value: number; icon: any; color: string }) {
  return (
    <div className="glass-card border-white/10 bg-white/5 rounded-xl p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-white/60">{label}</p>
          <p className="text-2xl font-bold text-white mt-1">{value}</p>
        </div>
        <Icon className={`h-8 w-8 ${color} opacity-50`} />
      </div>
    </div>
  );
}