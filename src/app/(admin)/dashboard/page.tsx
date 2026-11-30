import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FolderKanban, Receipt, TrendingUp, Clock, CheckCircle2 } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  // Fetch real stats
  const [
    totalClients,
    activeProjects,
    pendingInvoices,
    monthlyRevenue,
    recentActivities,
    upcomingRenewals,
  ] = await Promise.all([
    db.client.count(),
    db.project.count({ where: { status: { in: ["IN_PROGRESS", "QA_TESTING"] } } }),
    db.invoice.aggregate({
      _sum: { totalAmount: true, amountPaid: true },
      where: { status: { in: ["PENDING", "PARTIALLY_PAID"] } },
    }),
    db.invoice.aggregate({
      _sum: { amountPaid: true },
      where: {
        status: "PAID",
        paidAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
      },
    }),
    db.auditLog.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: { action: true, actorName: true, createdAt: true, entityType: true },
    }),
    db.clientSubscription.findMany({
      where: {
        isActive: true,
        expiryDate: { lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) }, // Next 30 days
      },
      take: 5,
      include: { client: true, masterService: true },
      orderBy: { expiryDate: "asc" },
    }),
  ]);

  const pendingAmount = (pendingInvoices._sum.totalAmount ?? 0) - (pendingInvoices._sum.amountPaid ?? 0);

  const stats = [
    {
      label: "Total Clients",
      value: totalClients.toString(),
      icon: Users,
      trend: "+12%",
      color: "text-indigo-400",
    },
    {
      label: "Active Projects",
      value: activeProjects.toString(),
      icon: FolderKanban,
      trend: "+3",
      color: "text-purple-400",
    },
    {
      label: "Pending Amount",
      value: formatCurrency(pendingAmount),
      icon: Receipt,
      trend: "Due",
      color: "text-amber-400",
    },
    {
      label: "Monthly Revenue",
      value: formatCurrency(monthlyRevenue._sum.amountPaid ?? 0),
      icon: TrendingUp,
      trend: "This month",
      color: "text-emerald-400",
    },
  ];

  return (
    <DashboardShell>
      <div className="space-y-6 page-transition">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-white/60">Welcome back, {session.user.name || "Admin"}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="glass-card glass-card-hover border-white/10 bg-white/5">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-white/70">{stat.label}</CardTitle>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                  <p className="text-xs text-white/50">{stat.trend}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Two Column Layout */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Activity */}
          <Card className="glass-card border-white/10 bg-white/5">
            <CardHeader>
              <CardTitle className="text-white">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivities.length === 0 ? (
                  <p className="text-sm text-white/60">No recent activity</p>
                ) : (
                  recentActivities.map((activity, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-indigo-500/20">
                        <CheckCircle2 className="h-4 w-4 text-indigo-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white">
                          <span className="font-medium">{activity.actorName || "System"}</span>{" "}
                          <span className="text-white/60">{activity.action}</span>
                        </p>
                        <p className="text-xs text-white/40">{formatDate(activity.createdAt)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Renewals */}
          <Card className="glass-card border-white/10 bg-white/5">
            <CardHeader>
              <CardTitle className="text-white">Upcoming Renewals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingRenewals.length === 0 ? (
                  <p className="text-sm text-white/60">No upcoming renewals</p>
                ) : (
                  upcomingRenewals.map((renewal) => (
                    <div key={renewal.id} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-white">{renewal.masterService.name}</p>
                        <p className="text-xs text-white/60">{renewal.client.companyName}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-amber-400">
                          {formatDate(renewal.expiryDate)}
                        </p>
                        <p className="text-xs text-white/40">Expires</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="glass-card border-white/10 bg-white/5">
          <CardHeader>
            <CardTitle className="text-white">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Link href="/clients">
                <button className="w-full rounded-lg border border-white/10 bg-white/5 p-4 text-left transition-all hover:bg-white/10">
                  <Users className="mb-2 h-5 w-5 text-indigo-400" />
                  <p className="text-sm font-medium text-white">Add Client</p>
                  <p className="text-xs text-white/60">Create new client</p>
                </button>
              </Link>
              <Link href="/proposals">
                <button className="w-full rounded-lg border border-white/10 bg-white/5 p-4 text-left transition-all hover:bg-white/10">
                  <FolderKanban className="mb-2 h-5 w-5 text-purple-400" />
                  <p className="text-sm font-medium text-white">New Proposal</p>
                  <p className="text-xs text-white/60">Create proposal</p>
                </button>
              </Link>
              <Link href="/billing/new">
                <button className="w-full rounded-lg border border-white/10 bg-white/5 p-4 text-left transition-all hover:bg-white/10">
                  <Receipt className="mb-2 h-5 w-5 text-emerald-400" />
                  <p className="text-sm font-medium text-white">Create Invoice</p>
                  <p className="text-xs text-white/60">Generate bill</p>
                </button>
              </Link>
              <Link href="/settings/general">
                <button className="w-full rounded-lg border border-white/10 bg-white/5 p-4 text-left transition-all hover:bg-white/10">
                  <TrendingUp className="mb-2 h-5 w-5 text-amber-400" />
                  <p className="text-sm font-medium text-white">Settings</p>
                  <p className="text-xs text-white/60">Manage platform</p>
                </button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}