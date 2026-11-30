import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Plus, FileText } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";
import { CreateProposalDialog } from "@/components/shared/create-proposal-dialog";

export default async function ProposalsPage() {
  const session = await auth();
  if (!session || session.user.role === "CLIENT") redirect("/overview");

//   const proposals = await db.proposal.findMany({
//     include: { client: true },
//     orderBy: { createdAt: "desc" },
//   });

  const [proposals, clients, services] = await Promise.all([
  db.proposal.findMany({ include: { client: true }, orderBy: { createdAt: "desc" } }),
  db.client.findMany({ select: { id: true, companyName: true }, orderBy: { companyName: "asc" } }),
  db.masterService.findMany({
    where: { isActive: true },
    select: { id: true, name: true, basePrice: true },
    orderBy: { name: "asc" },
  }),
]);

  const statusColors = {
    DRAFT: "bg-gray-500/20 text-gray-300",
    SENT: "bg-blue-500/20 text-blue-300",
    APPROVED: "bg-emerald-500/20 text-emerald-300",
    REJECTED: "bg-red-500/20 text-red-300",
  };

  return (
    <DashboardShell>
      <div className="space-y-6 page-transition">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Proposals</h1>
            <p className="text-white/60">Create and manage client proposals.</p>
          </div>
          <CreateProposalDialog clients={clients} services={services} />
        </div>

        <div className="glass-card border-white/10 bg-white/5 rounded-xl overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-white/70 border-b border-white/10">
              <tr>
                <th className="px-6 py-4 font-medium">Title</th>
                <th className="px-6 py-4 font-medium">Client</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium text-right">Total</th>
                <th className="px-6 py-4 font-medium text-center">Status</th>
                <th className="px-6 py-4 font-medium text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {proposals.map((proposal) => (
                <tr key={proposal.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 text-white font-medium">{proposal.title}</td>
                  <td className="px-6 py-4 text-white/70">{proposal.client.companyName}</td>
                  <td className="px-6 py-4 text-white/50">{formatDate(proposal.createdAt)}</td>
                  <td className="px-6 py-4 text-right text-white font-medium">{formatCurrency(proposal.totalAmount)}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[proposal.status]}`}>
                      {proposal.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <Link href={`/proposals/${proposal.id}`}>
                      <Button variant="ghost" size="sm" className="text-white/70 hover:text-white hover:bg-white/10">
                        <FileText className="h-4 w-4 mr-1" /> View
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {proposals.length === 0 && (
            <div className="p-8 text-center text-white/50">No proposals created yet.</div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}