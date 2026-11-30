"use server";

import { db } from "@/lib/db";
import { createProposalSchema, type CreateProposalInput } from "@/server/validations/proposals";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { ProposalStatus } from "@prisma/client";

export async function createProposal(data: CreateProposalInput) {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "MANAGER")) {
    throw new Error("Unauthorized");
  }

  const validated = createProposalSchema.parse(data);

  try {
    // 1. Server-side calculation (Never trust client-side totals)
    let subtotal = 0;
    const processedLineItems = validated.lineItems.map(item => {
      const itemTotal = item.quantity * item.unitPrice;
      subtotal += itemTotal;
      return { ...item, total: itemTotal };
    });

    const taxAmount = (subtotal * validated.taxRate) / 100;
    const totalAmount = subtotal + taxAmount;

    // 2. Create Proposal in Database
    const proposal = await db.proposal.create({
      data: {
        clientId: validated.clientId,
        title: validated.title,
        timelineDays: validated.timelineDays,
        notes: validated.notes,
        subtotal,
        taxRate: validated.taxRate,
        taxAmount,
        totalAmount,
        lineItems: processedLineItems,
        status: ProposalStatus.DRAFT,
      },
      include: {
        client: true,
      }
    });

    revalidatePath("/proposals");
    return { success: true, data: proposal };
  } catch (error) {
    console.error("Failed to create proposal:", error);
    return { success: false, error: "Failed to create proposal" };
  }
}

export async function updateProposalStatus(proposalId: string, status: ProposalStatus) {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");

  try {
    const proposal = await db.proposal.update({
      where: { id: proposalId },
      data: { status },
    });
    
    // If approved, optionally auto-create a Project record here (Phase 4 logic)
    
    revalidatePath("/proposals");
    revalidatePath(`/portal/proposals/${proposalId}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: "Failed to update status" };
  }
}