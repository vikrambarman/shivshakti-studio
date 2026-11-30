import { z } from "zod";

const lineItemSchema = z.object({
  serviceId: z.string().optional(),
  name: z.string().min(2, "Item name is required"),
  description: z.string().optional(),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  unitPrice: z.number().min(0, "Price cannot be negative"),
});

export const createProposalSchema = z.object({
  clientId: z.string().min(1, "Client is required"),
  title: z.string().min(3, "Proposal title is required"),
  timelineDays: z.number().min(1, "Timeline must be at least 1 day"),
  notes: z.string().optional(),
  lineItems: z.array(lineItemSchema).min(1, "At least one line item is required"),
  taxRate: z.number().min(0).max(100), // Removed .default()
});

export type CreateProposalInput = z.infer<typeof createProposalSchema>;