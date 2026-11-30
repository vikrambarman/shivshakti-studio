import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { AuditLogsTable } from "@/components/settings/audit-logs-table";
import { formatDate } from "@/lib/utils";

export default async function AuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; action?: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role === "CLIENT") redirect("/overview");

  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const limit = 25;
  const skip = (page - 1) * limit;

  const where: any = {};
  if (sp.action) where.action = sp.action;

  const [logs, total] = await Promise.all([
    db.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    db.auditLog.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-white">Audit Logs</h2>
        <p className="text-sm text-white/60">
          {total} events · Page {page} of {totalPages || 1}
        </p>
      </div>
      <AuditLogsTable logs={logs} page={page} totalPages={totalPages} />
    </div>
  );
}