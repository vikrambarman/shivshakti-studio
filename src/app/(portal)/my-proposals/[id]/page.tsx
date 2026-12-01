import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { updateProposalStatus } from "@/server/actions/proposals";
import { CheckCircle, XCircle } from "lucide-react";

// ✅ FIX: params ka type Promise<{ id: string }> karein
export default async function ClientProposalPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  // ✅ FIX: params ko await karein
  const { id } = await params;

  const session = await auth();
  if (!session || session.user.role !== "CLIENT") redirect("/login");

  const proposal = await db.proposal.findUnique({
    where: { id }, // ✅ Ab yeh undefined nahi aayega
    include: { client: true },
  });

  if (!proposal || proposal.clientId !== session.user.clientId) {
    notFound();
  }

  const lineItems = proposal.lineItems as any[];

  return (
    <>
      <div className="max-w-4xl mx-auto space-y-6 page-transition">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">{proposal.title}</h1>
            <p className="text-white/60">Prepared for: {proposal.client.companyName}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-bold ${
            proposal.status === "APPROVED" ? "bg-emerald-500/20 text-emerald-300" :
            proposal.status === "REJECTED" ? "bg-red-500/20 text-red-300" :
            "bg-blue-500/20 text-blue-300"
          }`}>
            {proposal.status}
          </span>
        </div>

        <div className="glass-card border-white/10 bg-white/5 rounded-xl p-6 space-y-6">
          {/* Line Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-white/70 border-b border-white/10">
                <tr>
                  <th className="pb-3">Description</th>
                  <th className="pb-3 text-center">Qty</th>
                  <th className="pb-3 text-right">Unit Price</th>
                  <th className="pb-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {lineItems.map((item: any, idx: number) => (
                  <tr key={idx}>
                    <td className="py-4 text-white">
                      <div className="font-medium">{item.name}</div>
                      {item.description && <div className="text-xs text-white/50">{item.description}</div>}
                    </td>
                    <td className="py-4 text-center text-white/70">{item.quantity}</td>
                    <td className="py-4 text-right text-white/70">{formatCurrency(item.unitPrice)}</td>
                    <td className="py-4 text-right text-white font-medium">{formatCurrency(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex flex-col items-end gap-2 pt-4 border-t border-white/10">
            <div className="flex justify-between w-full max-w-xs text-sm text-white/70">
              <span>Subtotal:</span>
              <span>{formatCurrency(proposal.subtotal)}</span>
            </div>
            <div className="flex justify-between w-full max-w-xs text-sm text-white/70">
              <span>GST ({proposal.taxRate}%):</span>
              <span>{formatCurrency(proposal.taxAmount)}</span>
            </div>
            <div className="flex justify-between w-full max-w-xs text-xl font-bold text-white pt-2 border-t border-white/10">
              <span>Total Amount:</span>
              <span className="gradient-text">{formatCurrency(proposal.totalAmount)}</span>
            </div>
          </div>

          {/* Notes */}
          {proposal.notes && (
            <div className="bg-white/5 rounded-lg p-4 border border-white/10">
              <h4 className="text-sm font-semibold text-white/80 mb-2">Notes & Terms</h4>
              <p className="text-sm text-white/60 whitespace-pre-wrap">{proposal.notes}</p>
            </div>
          )}

          {/* Action Buttons (Only if DRAFT or SENT) */}
          {(proposal.status === "DRAFT" || proposal.status === "SENT") && (
            <div className="flex gap-4 pt-4 border-t border-white/10">
              <form action={async () => {
                "use server";
                await updateProposalStatus(proposal.id, "APPROVED");
              }}>
                <Button type="submit" className="gradient-button text-white">
                  <CheckCircle className="mr-2 h-4 w-4" /> Approve Proposal
                </Button>
              </form>
              <form action={async () => {
                "use server";
                await updateProposalStatus(proposal.id, "REJECTED");
              }}>
                <Button type="submit" variant="outline" className="border-red-500/30 text-red-400 hover:bg-red-500/10">
                  <XCircle className="mr-2 h-4 w-4" /> Request Changes
                </Button>
              </form>
            </div>
          )}
        </div>
      </div>
    </>
  );
}