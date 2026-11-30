import type { InvoiceStatus } from "@prisma/client";
import { cn } from "@/lib/utils";

const styles: Record<InvoiceStatus, string> = {
  PENDING: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  PARTIALLY_PAID: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  PAID: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  FAILED: "bg-red-500/15 text-red-300 border-red-500/30",
  CANCELLED: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
  REFUNDED: "bg-purple-500/15 text-purple-300 border-purple-500/30",
};

export function InvoiceStatusBadge({ status, className }: { status: InvoiceStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold",
        styles[status],
        className
      )}
    >
      {status.replace("_", " ")}
    </span>
  );
}