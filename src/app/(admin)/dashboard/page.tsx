import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FolderKanban, Receipt, TrendingUp } from "lucide-react";

export default function AdminDashboardPage() {
  const stats = [
    {
      label: "Total Clients",
      value: "0",
      icon: Users,
      trend: "+0%",
    },
    {
      label: "Active Projects",
      value: "0",
      icon: FolderKanban,
      trend: "+0%",
    },
    {
      label: "Pending Invoices",
      value: "₹0",
      icon: Receipt,
      trend: "0",
    },
    {
      label: "Monthly Revenue",
      value: "₹0",
      icon: TrendingUp,
      trend: "+0%",
    },
  ];

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-white/60">
            Welcome to Shivshakti Studio Admin Panel
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card
                key={stat.label}
                className="glass-card glass-card-hover border-white/10 bg-white/5"
              >
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-white/70">
                    {stat.label}
                  </CardTitle>
                  <Icon className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">
                    {stat.value}
                  </div>
                  <p className="text-xs text-white/50">{stat.trend}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="glass-card border-white/10 bg-white/5">
          <CardHeader>
            <CardTitle className="text-white">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-white/60">
              No recent activity. Start by creating your first client.
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}