"use server";

import { db } from "@/lib/db";
import { toErrorMessage, type ActionResult } from "@/lib/errors";
import { audit } from "@/lib/audit";
import { z } from "zod";

const submitLeadSchema = z.object({
  name: z.string().min(2, "Name required").max(100),
  email: z.string().email("Valid email required"),
  phone: z.string().min(10, "Valid phone required"),
  companyName: z.string().max(200).optional(),
  message: z.string().max(2000).optional(),
  source: z.string().max(50).default("website"),
});

export type SubmitLeadInput = z.infer<typeof submitLeadSchema>;

export async function submitLeadAction(
  input: SubmitLeadInput
): Promise<ActionResult<{ leadId: string }>> {
  try {
    const data = submitLeadSchema.parse(input);

    // Duplicate check (same email, last 24 hours)
    const recent = await db.lead.findFirst({
      where: {
        email: data.email,
        createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
    });

    if (recent) {
      return {
        success: true,
        data: { leadId: recent.id },
        message: "Thanks! We'll contact you soon.",
      };
    }

    const lead = await db.lead.create({ data });

    await audit({
      action: "lead.submit",
      entityType: "Lead",
      entityId: lead.id,
      metadata: { email: lead.email, source: lead.source },
    });

    return {
      success: true,
      data: { leadId: lead.id },
      message: "Thanks! We'll contact you within 24 hours.",
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.issues[0]?.message ?? "Invalid input",
      };
    }
    return { success: false, error: toErrorMessage(error, "Failed to submit") };
  }
}
