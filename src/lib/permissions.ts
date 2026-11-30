import type { UserRole } from "@prisma/client";

/**
 * Single source of truth for role permissions.
 * Har jagah `hasPermission(role, "invoice.create")` call karo.
 * Role change karne par sirf yeh file edit karni padegi.
 */

export type Permission =
  // Team
  | "team.view"
  | "team.invite"
  | "team.manage_roles"
  | "team.deactivate"
  // Clients
  | "client.view"
  | "client.create"
  | "client.edit"
  | "client.delete"
  // Catalog
  | "catalog.view"
  | "catalog.create"
  | "catalog.edit"
  | "catalog.see_internal_cost" // Margin visibility
  // Proposals
  | "proposal.view"
  | "proposal.create"
  | "proposal.edit"
  | "proposal.send"
  | "proposal.approve"
  // Projects
  | "project.view"
  | "project.create"
  | "project.edit"
  | "project.edit_blueprint"
  | "project.update_status"
  // Billing
  | "invoice.view_own"
  | "invoice.view_all"
  | "invoice.create"
  | "invoice.cancel"
  | "invoice.record_offline"
  | "invoice.see_margin"
  // Documents
  | "document.view_own"
  | "document.upload"
  | "document.delete"
  // Settings
  | "settings.view"
  | "settings.edit"
  // Audit
  | "audit.view";

const PERMISSIONS: Record<UserRole, ReadonlySet<Permission>> = {
  ADMIN: new Set<Permission>([
    // Team
    "team.view", "team.invite", "team.manage_roles", "team.deactivate",
    // Clients
    "client.view", "client.create", "client.edit", "client.delete",
    // Catalog
    "catalog.view", "catalog.create", "catalog.edit", "catalog.see_internal_cost",
    // Proposals
    "proposal.view", "proposal.create", "proposal.edit", "proposal.send", "proposal.approve",
    // Projects
    "project.view", "project.create", "project.edit", "project.edit_blueprint", "project.update_status",
    // Billing
    "invoice.view_own", "invoice.view_all", "invoice.create", "invoice.cancel",
    "invoice.record_offline", "invoice.see_margin",
    // Documents
    "document.view_own", "document.upload", "document.delete",
    // Settings
    "settings.view", "settings.edit",
    // Audit
    "audit.view",
  ]),

  MANAGER: new Set<Permission>([
    // Team (apne level tak)
    "team.view", "team.invite",
    // Clients
    "client.view", "client.create", "client.edit",
    // Catalog (margin nahi)
    "catalog.view", "catalog.create", "catalog.edit",
    // Proposals
    "proposal.view", "proposal.create", "proposal.edit", "proposal.send",
    // Projects
    "project.view", "project.create", "project.edit", "project.update_status",
    // Billing (margin nahi, cancel nahi)
    "invoice.view_all", "invoice.create",
    // Documents
    "document.view_own", "document.upload",
    // Settings (view only, billing/general edit)
    "settings.view", "settings.edit",
  ]),

  DEVELOPER: new Set<Permission>([
    // Projects only
    "project.view", "project.edit", "project.edit_blueprint", "project.update_status",
    // Catalog view (no edit)
    "catalog.view",
    // Documents
    "document.view_own", "document.upload",
  ]),

  CLIENT: new Set<Permission>([
    // Apne data tak limited
    "invoice.view_own",
    "document.view_own",
    "proposal.approve", // apna proposal approve kar sakta hai
  ]),
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return PERMISSIONS[role]?.has(permission) ?? false;
}

export function requirePermission(role: UserRole, permission: Permission): void {
  if (!hasPermission(role, permission)) {
    throw new Error(`FORBIDDEN: ${role} cannot ${permission}`);
  }
}

export function listPermissions(role: UserRole): Permission[] {
  return Array.from(PERMISSIONS[role] ?? []);
}

/** UI ke liye: kya yeh role "staff" hai? */
export function isStaff(role: UserRole): boolean {
  return role !== "CLIENT";
}