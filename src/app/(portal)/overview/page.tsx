import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderKanban, Package, Receipt } from "lucide-react";

export default function ClientOverviewPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">My Portal</h1>
          <p className="text-white/60">
            Welcome to your Shivshakti Studio dashboard
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="glass-card glass-card-hover border-white/10 bg-white/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-white/70">
                Active Projects
              </CardTitle>
              <FolderKanban className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">0</div>
              <p className="text-xs text-white/50">In progress</p>
            </CardContent>
          </Card>

          <Card className="glass-card glass-card-hover border-white/10 bg-white/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-white/70">
                Subscriptions
              </CardTitle>
              <Package className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">0</div>
              <p className="text-xs text-white/50">Active services</p>
            </CardContent>
          </Card>

          <Card className="glass-card glass-card-hover border-white/10 bg-white/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-white/70">
                Pending Payments
              </CardTitle>
              <Receipt className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">₹0</div>
              <p className="text-xs text-white/50">Due now</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardShell>
  );
}