import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { GradientWrapper } from "@/components/shared/gradient-wrapper";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { syncInvoicePaymentAction } from "@/server/actions/billing";
import { formatMoney } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function PaymentReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ order_id?: string }>;
}) {
  const { order_id } = await searchParams;
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!order_id) redirect(session.user.role === "CLIENT" ? "/invoices" : "/billing");

  const invoice = await db.invoice.findUnique({
    where: { cashfreeOrderId: order_id },
    select: { id: true, clientId: true, invoiceNumber: true, totalAmount: true, amountPaid: true, status: true },
  });

  if (!invoice) redirect(session.user.role === "CLIENT" ? "/invoices" : "/billing");
  if (session.user.role === "CLIENT" && invoice.clientId !== session.user.clientId) redirect("/invoices");

  // Server-side verification (client result par trust nahi)
  await syncInvoicePaymentAction(invoice.id);

  const fresh = await db.invoice.findUnique({
    where: { id: invoice.id },
    select: { status: true, totalAmount: true, amountPaid: true, invoiceNumber: true },
  });

  const paid = fresh?.status === "PAID";
  const partial = fresh?.status === "PARTIALLY_PAID";
  const href = session.user.role === "CLIENT" ? `/invoices/${invoice.id}` : `/billing/${invoice.id}`;

  return (
    <GradientWrapper variant="strong">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="glass-card w-full max-w-md rounded-2xl p-8 text-center">
          {paid ? (
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
          ) : partial ? (
            <Clock className="mx-auto h-14 w-14 text-blue-400" />
          ) : (
            <XCircle className="mx-auto h-14 w-14 text-amber-400" />
          )}

          <h1 className="mt-4 text-2xl font-bold text-white">
            {paid ? "Payment Successful" : partial ? "Partially Received" : "Payment Pending"}
          </h1>
          <p className="mt-2 text-sm text-white/60">
            Invoice {fresh?.invoiceNumber} · {formatMoney(fresh?.amountPaid ?? 0)} received
            {!paid && " — agar payment deduct hua hai to 1–2 minute me auto-confirm ho jayega."}
          </p>

          <Link href={href} className="mt-6 block">
            <Button className="gradient-button w-full text-white">
              {paid ? "Download receipt" : "View invoice"}
            </Button>
          </Link>
        </div>
      </div>
    </GradientWrapper>
  );
}