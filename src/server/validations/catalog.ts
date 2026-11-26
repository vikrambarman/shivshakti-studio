import { z } from "zod";

export const createServiceSchema = z.object({
  name: z.string().min(3, "Service name must be at least 3 characters"),
  description: z.string().optional(),
  category: z.enum(["Hosting", "AMC", "ThirdParty", "Development"]),
  basePrice: z
    .number({
      error: (issue) =>
        issue.input === undefined
          ? "Base price is required"
          : "Base price must be a number",
    })
    .min(1, "Base price must be greater than 0"),
  internalCost: z
    .number({
      error: (issue) =>
        issue.input === undefined
          ? "Internal cost is required"
          : "Internal cost must be a number",
    })
    .min(0, "Internal cost cannot be negative"),
  billingCycle: z.enum(["ONE_TIME", "MONTHLY", "ANNUALLY"]),
});

export type CreateServiceInput = z.infer<typeof createServiceSchema>;
