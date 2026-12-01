"use server";

import { db } from "@/lib/db";
import { createClientSchema, type CreateClientInput } from "@/server/validations/clients";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function createClient(data: CreateClientInput) {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "MANAGER")) {
    throw new Error("Unauthorized");
  }

  const validated = createClientSchema.parse(data);

  try {
    // 1. Create Client Record
    const client = await db.client.create({
      data: validated,
    });

    // 2. Create a User account for the client to login
    const tempPassword = "welcome123"; // In real app, send via email
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    await db.user.create({
      data: {
        name: validated.contactPerson,
        email: validated.email,
        passwordHash,
        role: "CLIENT",
        clientId: client.id,
        isActive: true,
      },
    });

    revalidatePath("/clients");
    return { success: true, message: `Client created! Temp Password: ${tempPassword}` };
  } catch (error) {
    console.error("Failed to create client:", error);
    return { success: false, error: "Email already exists or invalid data" };
  }
}



export async function updateClientAction(
  clientId: string,
  data: {
    companyName: string;
    contactPerson: string;
    email: string;
    phone: string;
    gstin?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
  }
) {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "MANAGER")) {
    throw new Error("Unauthorized");
  }

  try {
    await db.client.update({
      where: { id: clientId },
      data: {
        companyName: data.companyName,
        contactPerson: data.contactPerson,
        email: data.email,
        phone: data.phone,
        gstin: data.gstin,
        address: data.address,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
      },
    });
    revalidatePath("/clients");
    revalidatePath(`/clients/${clientId}`);
    return { success: true, message: "Client updated successfully" };
  } catch (error) {
    return { success: false, error: "Failed to update client" };
  }
}