import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import { deleteService } from "@/server/actions/catalog";
import { formatCurrency, calculateMargin } from "@/lib/utils";
import { AddServiceDialog } from "@/components/shared/add-service-dialog";

export default async function CatalogPage() {
  const session = await auth();
  if (!session || session.user.role === "CLIENT") redirect("/overview");

  const services = await db.masterService.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <DashboardShell>
      <div className="space-y-6 page-transition">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Master Catalog</h1>
            <p className="text-white/60">Manage services, pricing, and internal costs.</p>
          </div>
          <AddServiceDialog />
        </div>

        <div className="glass-card border-white/10 bg-white/5 rounded-xl overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-white/70 border-b border-white/10">
              <tr>
                <th className="px-6 py-4 font-medium">Service Name</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Cycle</th>
                <th className="px-6 py-4 font-medium text-right">Client Price</th>
                <th className="px-6 py-4 font-medium text-right text-indigo-400">Your Cost</th>
                <th className="px-6 py-4 font-medium text-right text-emerald-400">Margin</th>
                <th className="px-6 py-4 font-medium text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {services.map((service) => {
                const margin = calculateMargin(service.basePrice, service.internalCost);
                return (
                  <tr key={service.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 text-white font-medium">{service.name}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 rounded-full text-xs bg-white/10 text-white/80">
                        {service.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-white/70">{service.billingCycle}</td>
                    <td className="px-6 py-4 text-right text-white">{formatCurrency(service.basePrice)}</td>
                    <td className="px-6 py-4 text-right text-indigo-300">{formatCurrency(service.internalCost)}</td>
                    <td className="px-6 py-4 text-right text-emerald-400 font-bold">{margin.toFixed(1)}%</td>
                    <td className="px-6 py-4 text-center">
                      {session.user.role === "ADMIN" && (
                        <form action={async () => { "use server"; await deleteService(service.id); }}>
                          <button type="submit" className="text-red-400 hover:text-red-300 transition-colors">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {services.length === 0 && (
            <div className="p-8 text-center text-white/50">No services added yet.</div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}