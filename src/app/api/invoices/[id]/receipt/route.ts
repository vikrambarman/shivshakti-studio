import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getReceiptPdfData } from "@/lib/services/receipt-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) return new Response("Unauthorized", { status: 401 });

  const invoice = await db.invoice.findUnique({
    where: { id },
    include: { receipts: { orderBy: { issuedAt: "desc" }, take: 1 } },
  });

  if (!invoice) return new Response("Not found", { status: 404 });
  if (session.user.role === "CLIENT" && invoice.clientId !== session.user.clientId) {
    return new Response("Forbidden", { status: 403 });
  }

  const receipt = invoice.receipts[0];
  if (!receipt) return new Response("No receipt yet. Payment pending.", { status: 404 });

  const { bytes } = await getReceiptPdfData(receipt.id);
  const filename = `${receipt.receiptNumber.replace(/\//g, "-")}.pdf`;

  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}