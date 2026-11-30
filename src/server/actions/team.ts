"use server";

import crypto from "node:crypto";
import { addDays } from "date-fns";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { AppError, toErrorMessage, type ActionResult } from "@/lib/errors";
import { getAppUrl } from "@/lib/app-url";
import { audit, auditFromSession } from "@/lib/audit";
import { requirePermission } from "@/lib/permissions";
import { sendEmail } from "@/lib/email/client";
import {
  inviteMemberSchema,
  updateRoleSchema,
  acceptInviteSchema,
  type InviteMemberInput,
  type UpdateRoleInput,
  type AcceptInviteInput,
} from "@/server/validations/team";
import type { UserRole } from "@prisma/client";


async function getStaffSession() {
  const session = await auth();
  if (!session?.user) throw new AppError("UNAUTHENTICATED", "Please login", 401);
  if (session.user.role === "CLIENT") throw new AppError("FORBIDDEN", "Staff only", 403);
  return session;
}

export async function listTeamMembersAction(): Promise<
  ActionResult<{
    members: Array<{
      id: string;
      name: string | null;
      email: string | null;
      role: UserRole;
      isActive: boolean;
      createdAt: Date;
    }>;
    pendingInvites: Array<{
      id: string;
      email: string;
      role: UserRole;
      expiresAt: Date;
      invitedByName: string | null;
    }>;
  }>
> {
  try {
    const session = await getStaffSession();
    requirePermission(session.user.role, "team.view");

    // 1. Members fetch
    const members = await db.user.findMany({
      where: { role: { in: ["ADMIN", "MANAGER", "DEVELOPER"] } },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // 2. Invites fetch (without relation)
    const invites = await db.teamInvite.findMany({
      where: { status: "PENDING", expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    });

    // 3. Inviter names separately fetch karo (Prisma relation missing hai)
    const inviterIds = [...new Set(invites.map((i) => i.invitedBy).filter(Boolean))];
    const inviters = inviterIds.length
      ? await db.user.findMany({
          where: { id: { in: inviterIds } },
          select: { id: true, name: true },
        })
      : [];
    const inviterMap = new Map(inviters.map((u) => [u.id, u.name]));

    return {
      success: true,
      data: {
        members,
        pendingInvites: invites.map((i) => ({
          id: i.id,
          email: i.email,
          role: i.role,
          expiresAt: i.expiresAt,
          invitedByName: inviterMap.get(i.invitedBy) ?? null,
        })),
      },
    };
  } catch (error) {
    return { success: false, error: toErrorMessage(error) };
  }
}

export async function inviteMemberAction(
  input: InviteMemberInput
): Promise<ActionResult<{ inviteId: string; acceptUrl: string }>> {
  try {
    const session = await getStaffSession();
    requirePermission(session.user.role, "team.invite");
    const data = inviteMemberSchema.parse(input);

    // Existing user?
    const existing = await db.user.findUnique({ where: { email: data.email } });
    if (existing && existing.role !== "CLIENT") {
      throw new AppError("USER_EXISTS", "This email is already a team member");
    }

    // Pending invite?
    const pending = await db.teamInvite.findFirst({
      where: { email: data.email, status: "PENDING", expiresAt: { gt: new Date() } },
    });
    if (pending) {
      throw new AppError("INVITE_PENDING", "An invite is already pending for this email");
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = addDays(new Date(), 7);

    const invite = await db.teamInvite.create({
      data: {
        email: data.email,
        role: data.role,
        token,
        invitedBy: session.user.id,
        message: data.message ?? null,
        expiresAt,
      },
    });

    const acceptUrl = `${getAppUrl()}/accept-invite?token=${token}`;

    await sendEmail({
      to: data.email,
      subject: `You're invited to join ${process.env.BUSINESS_NAME || "Shivshakti Studio"}`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;padding:24px;background:#09090b;color:#fafafa">
          <div style="max-width:500px;margin:auto;background:#18181b;padding:32px;border-radius:16px;border:1px solid rgba(255,255,255,.1)">
            <h2 style="margin:0 0 16px">You've been invited as ${data.role}</h2>
            <p style="color:#d4d4d8">Hi, you have been invited to join our team. Click below to accept and set your password.</p>
            <a href="${acceptUrl}" style="display:inline-block;margin-top:16px;padding:12px 24px;background:linear-gradient(135deg,#6366f1,#a855f7);color:#fff;text-decoration:none;border-radius:10px;font-weight:600">Accept Invitation</a>
            <p style="margin-top:24px;font-size:12px;color:#71717a">This link expires in 7 days.</p>
            ${data.message ? `<p style="margin-top:16px;padding:12px;background:rgba(255,255,255,.05);border-radius:8px;font-size:13px;color:#a1a1aa">"${data.message}"</p>` : ""}
          </div>
        </div>
      `,
    }).catch(() => null);

    await auditFromSession(session)({
      action: "team.invite",
      entityType: "TeamInvite",
      entityId: invite.id,
      metadata: { email: data.email, role: data.role },
    });

    revalidatePath("/team");
    revalidatePath("/settings/team");
    return {
      success: true,
      data: { inviteId: invite.id, acceptUrl },
      message: `Invitation sent to ${data.email}`,
    };
  } catch (error) {
    return { success: false, error: toErrorMessage(error, "Failed to send invitation") };
  }
}

export async function updateMemberRoleAction(
  input: UpdateRoleInput
): Promise<ActionResult> {
  try {
    const session = await getStaffSession();
    requirePermission(session.user.role, "team.manage_roles");
    const data = updateRoleSchema.parse(input);

    const target = await db.user.findUnique({ where: { id: data.userId } });
    if (!target) throw new AppError("USER_NOT_FOUND", "User not found", 404);
    if (target.role === "CLIENT") throw new AppError("FORBIDDEN", "Cannot change client role");

    // Self-demotion guard
    if (target.id === session.user.id && data.role !== "ADMIN") {
      const otherAdmins = await db.user.count({
        where: { role: "ADMIN", isActive: true, id: { not: target.id } },
      });
      if (otherAdmins === 0) {
        throw new AppError("LAST_ADMIN", "At least one admin must remain");
      }
    }

    const before = target.role;
    await db.user.update({
      where: { id: data.userId },
      data: { role: data.role },
    });

    await auditFromSession(session)({
      action: "user.role_change",
      entityType: "User",
      entityId: data.userId,
      metadata: { before, after: data.role, email: target.email },
    });

    revalidatePath("/team");
    revalidatePath("/settings/team");
    return { success: true, message: "Role updated" };
  } catch (error) {
    return { success: false, error: toErrorMessage(error, "Failed to update role") };
  }
}

export async function toggleMemberActiveAction(
  userId: string,
  active: boolean
): Promise<ActionResult> {
  try {
    const session = await getStaffSession();
    requirePermission(session.user.role, "team.deactivate");

    const target = await db.user.findUnique({ where: { id: userId } });
    if (!target) throw new AppError("USER_NOT_FOUND", "User not found", 404);
    if (target.id === session.user.id) {
      throw new AppError("SELF_DEACTIVATE", "Cannot deactivate yourself");
    }

    await db.user.update({
      where: { id: userId },
      data: { isActive: active },
    });

    await auditFromSession(session)({
      action: active ? "user.activate" : "user.deactivate",
      entityType: "User",
      entityId: userId,
      metadata: { email: target.email, role: target.role },
    });

    revalidatePath("/team");
    revalidatePath("/settings/team");
    return { success: true, message: active ? "Member activated" : "Member deactivated" };
  } catch (error) {
    return { success: false, error: toErrorMessage(error) };
  }
}

export async function acceptInviteAction(
  input: AcceptInviteInput
): Promise<ActionResult<{ userId: string }>> {
  try {
    const data = acceptInviteSchema.parse(input);

    const invite = await db.teamInvite.findUnique({ where: { token: data.token } });
    if (!invite) throw new AppError("INVALID_TOKEN", "Invalid invitation link", 404);
    if (invite.status !== "PENDING") throw new AppError("INVITE_USED", "This invite is no longer valid");
    if (invite.expiresAt < new Date()) throw new AppError("INVITE_EXPIRED", "This invite has expired");

    const existing = await db.user.findUnique({ where: { email: invite.email } });
    if (existing) throw new AppError("USER_EXISTS", "Account already exists. Please login.");

    const passwordHash = await bcrypt.hash(data.password, 10);

    const user = await db.$transaction(async (tx) => {
      const u = await tx.user.create({
        data: {
          email: invite.email,
          name: data.name,
          passwordHash,
          role: invite.role,
          isActive: true,
        },
      });
      await tx.teamInvite.update({
        where: { id: invite.id },
        data: { status: "ACCEPTED", acceptedAt: new Date() },
      });
      return u;
    });

    await audit({
      action: "team.invite_accepted",
      entityType: "User",
      entityId: user.id,
      metadata: { email: user.email, role: user.role, inviteId: invite.id },
    });

    return { success: true, data: { userId: user.id }, message: "Welcome aboard!" };
  } catch (error) {
    return { success: false, error: toErrorMessage(error) };
  }
}

export async function getAuditLogsAction(params: {
  page?: number;
  limit?: number;
  action?: string;
  entityType?: string;
} = {}): Promise<
  ActionResult<{
    logs: Array<{
      id: string;
      actorName: string | null;
      actorRole: UserRole | null;
      action: string;
      entityType: string;
      entityId: string | null;
      metadata: unknown;
      ipAddress: string | null;
      createdAt: Date;
    }>;
    total: number;
    page: number;
    limit: number;
  }>
> {
  try {
    const session = await getStaffSession();
    requirePermission(session.user.role, "audit.view");

    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 25));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.action) where.action = params.action;
    if (params.entityType) where.entityType = params.entityType;

    const [logs, total] = await Promise.all([
      db.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          actorName: true,
          actorRole: true,
          action: true,
          entityType: true,
          entityId: true,
          metadata: true,
          ipAddress: true,
          createdAt: true,
        },
      }),
      db.auditLog.count({ where }),
    ]);

    return { success: true, data: { logs, total, page, limit } };
  } catch (error) {
    return { success: false, error: toErrorMessage(error) };
  }
}