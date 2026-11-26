"use server";

import { db } from "@/lib/db";
import { createServiceSchema, type CreateServiceInput } from "@/server/validations/catalog";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";

export async function createService(data: CreateServiceInput) {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "MANAGER")) {
    throw new Error("Unauthorized");
  }

  const validated = createServiceSchema.parse(data);

  try {
    const service = await db.masterService.create({
      data: {
        ...validated,
        isActive: true,
      },
    });
    revalidatePath("/catalog");
    return { success: true, data: service };
  } catch (error) {
    console.error("Failed to create service:", error);
    return { success: false, error: "Failed to create service" };
  }
}

export async function deleteService(id: string) {
  const session = await auth();
  if (session?.user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  try {
    await db.masterService.delete({ where: { id } });
    revalidatePath("/catalog");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Failed to delete service" };
  }
}