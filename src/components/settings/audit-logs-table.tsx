import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { RoleBadge } from "@/components/team/role-badge";
import type { AuditLog, UserRole } from "@prisma/client";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function AuditLogsTable({
  logs,
  page,
  totalPages,
}: {
  logs: AuditLog[];
  page: number;
  totalPages: number;
}) {
  return (
    <div className="glass-card overflow-hidden rounded-xl border-white/10 bg-white/5">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-white/10 bg-white/5 text-white/60">
          <tr>
            <th className="px-5 py-3">When</th>
            <th className="px-5 py-3">Who</th>
            <th className="px-5 py-3">Action</th>
            <th className="px-5 py-3">Entity</th>
            <th className="px-5 py-3">IP</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {logs.map((log) => (
            <tr key={log.id} className="hover:bg-white/5">
              <td className="px-5 py-3 text-white/70">{formatDate(log.createdAt)}</td>
              <td className="px-5 py-3">
                <div className="text-white">{log.actorName || "System"}</div>
                {log.actorRole && <RoleBadge role={log.actorRole} className="mt-1" />}
              </td>
              <td className="px-5 py-3">
                <code className="rounded bg-white/10 px-2 py-0.5 text-xs text-indigo-300">{log.action}</code>
              </td>
              <td className="px-5 py-3 text-white/60">
                {log.entityType}
                {log.entityId && <span className="ml-1 text-[10px] text-white/30">#{log.entityId.slice(0, 8)}</span>}
              </td>
              <td className="px-5 py-3 text-xs text-white/40">{log.ipAddress || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {logs.length === 0 && <p className="p-8 text-center text-white/50">No audit logs yet.</p>}

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-white/10 px-5 py-3">
          {page > 1 ? (
            <Link href={`/settings/audit?page=${page - 1}`} className="flex items-center gap-1 text-sm text-white/70 hover:text-white">
              <ChevronLeft className="h-4 w-4" /> Previous
            </Link>
          ) : <span />}
          <span className="text-xs text-white/40">Page {page} / {totalPages}</span>
          {page < totalPages ? (
            <Link href={`/settings/audit?page=${page + 1}`} className="flex items-center gap-1 text-sm text-white/70 hover:text-white">
              Next <ChevronRight className="h-4 w-4" />
            </Link>
          ) : <span />}
        </div>
      )}
    </div>
  );
}