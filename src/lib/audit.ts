import "server-only";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import type { UserRole } from "@prisma/client";

interface AuditInput {
  actorId?: string | null;
  actorName?: string | null;
  actorRole?: UserRole | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown> | null;
}

async function getClientInfo(): Promise<{ ipAddress: string | null; userAgent: string | null }> {
  try {
    const h = await headers();
    const forwarded = h.get("x-forwarded-for");
    const ipAddress = forwarded?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? null;
    const userAgent = h.get("user-agent") ?? null;
    return { ipAddress, userAgent };
  } catch {
    return { ipAddress: null, userAgent: null };
  }
}

/**
 * Fire-and-forget audit log.
 * Failure se main flow kabhi fail nahi hona chahiye.
 */
export async function audit(input: AuditInput): Promise<void> {
  const { ipAddress, userAgent } = await getClientInfo();

  try {
    await db.auditLog.create({
      data: {
        actorId: input.actorId ?? null,
        actorName: input.actorName ?? null,
        actorRole: input.actorRole ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        metadata: (input.metadata ?? null) as any,
        ipAddress,
        userAgent,
      },
    });
  } catch (error) {
    // Audit failure = silent log, kabhi bhi user flow block nahi karega
    console.error("[audit] write failed", error);
  }
}

/** Convenience for session-based audit */
export function auditFromSession(session: {
  user: { id: string; name?: string | null; role: UserRole };
}) {
  return (input: Omit<AuditInput, "actorId" | "actorName" | "actorRole">) =>
    audit({
      ...input,
      actorId: session.user.id,
      actorName: session.user.name,
      actorRole: session.user.role,
    });
}