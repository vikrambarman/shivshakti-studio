import { z } from "zod";

export const inviteMemberSchema = z.object({
  email: z.string().email("Valid email required"),
  role: z.enum(["ADMIN", "MANAGER", "DEVELOPER"]),
  message: z.string().max(500).optional(),
});
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;

export const updateRoleSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["ADMIN", "MANAGER", "DEVELOPER"]),
});
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;

export const acceptInviteSchema = z.object({
  token: z.string().min(1),
  name: z.string().min(2, "Name required"),
  password: z.string().min(8, "Password must be 8+ characters"),
});
export type AcceptInviteInput = z.infer<typeof acceptInviteSchema>;