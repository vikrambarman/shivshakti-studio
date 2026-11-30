import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { db } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";

export default async function ClientProposalsPage() {
  const session = await auth();
  if (!session || session.user.role !== "CLIENT" || !session.user.clientId) {
    redirect("/login");
  }

  const proposals = await db.proposal.findMany({
    where: { clientId: session.user.clientId },
    orderBy: { createdAt: "desc" },
  });

  const statusColors = {
    DRAFT: "bg-gray-500/20 text-gray-300",
    SENT: "bg-blue-500/20 text-blue-300",
    APPROVED: "bg-emerald-500/20 text-emerald-300",
    REJECTED: "bg-red-500/20 text-red-300",
  };

  return (
    <DashboardShell>
      <div className="space-y-6 page-transition">
        <div>
          <h1 className="text-3xl font-bold text-white">My Proposals</h1>
          <p className="text-white/60">View and manage proposals sent to you.</p>
        </div>

        <div className="glass-card border-white/10 bg-white/5 rounded-xl overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-white/70 border-b border-white/10">
              <tr>
                <th className="px-6 py-4 font-medium">Title</th>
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
                  <td className="px-6 py-4 text-white/50">{formatDate(proposal.createdAt)}</td>
                  <td className="px-6 py-4 text-right text-white font-medium">{formatCurrency(proposal.totalAmount)}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[proposal.status]}`}>
                      {proposal.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <Link href={`/my-proposals/${proposal.id}`}>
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
            <div className="p-8 text-center text-white/50">
              No proposals yet. Your proposals will appear here once created.
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}