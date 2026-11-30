import { z } from "zod";

export const invoiceFromProposalSchema = z.object({
  proposalId: z.string().min(1, "Proposal is required"),
  mode: z.enum(["FULL", "ADVANCE"]),
  advancePercent: z.number().min(1).max(100),
  taxRate: z.number().min(0).max(100),
  dueDays: z.number().min(0).max(90),
  notes: z.string().optional(),
});
export type InvoiceFromProposalInput = z.infer<typeof invoiceFromProposalSchema>;

export const renewalInvoiceSchema = z.object({
  clientId: z.string().min(1).optional(), // CLIENT role ke liye session se aayega
  subscriptionIds: z.array(z.string().min(1)).min(1, "Select at least one service"),
  taxRate: z.number().min(0).max(100),
  dueDays: z.number().min(0).max(90),
});
export type RenewalInvoiceInput = z.infer<typeof renewalInvoiceSchema>;

export const customInvoiceSchema = z.object({
  clientId: z.string().min(1, "Client is required"),
  taxRate: z.number().min(0).max(100),
  dueDays: z.number().min(0).max(90),
  notes: z.string().optional(),
  items: z
    .array(
      z.object({
        description: z.string().min(2, "Description required"),
        quantity: z.number().min(1),
        unitPrice: z.number().min(0),
      })
    )
    .min(1, "Add at least one item"),
});
export type CustomInvoiceInput = z.infer<typeof customInvoiceSchema>;

export const offlinePaymentSchema = z.object({
  invoiceId: z.string().min(1),
  amount: z.number().positive("Amount must be greater than 0"),
  method: z.enum(["CASH", "BANK_TRANSFER", "CHEQUE", "UPI"]),
  reference: z.string().optional(),
});
export type OfflinePaymentInput = z.infer<typeof offlinePaymentSchema>;