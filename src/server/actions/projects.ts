"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { ProjectStatus, MilestoneStatus } from "@prisma/client";

export async function createProject(data: {
  clientId: string;
  name: string;
  description?: string;
  techStack?: string;
  proposalId?: string;
}) {
  const session = await auth();
  if (!session || session.user.role === "CLIENT") {
    throw new Error("Unauthorized");
  }

  try {
    const project = await db.project.create({
      data: {
        clientId: data.clientId,
        name: data.name,
        description: data.description,
        techStack: data.techStack,
        status: ProjectStatus.IN_PROGRESS,
        startDate: new Date(),
      },
    });
    revalidatePath("/projects");
    return { success: true, data: project };
  } catch (error) {
    console.error("Failed to create project:", error);
    return { success: false, error: "Failed to create project" };
  }
}

export async function updateProjectStatus(projectId: string, status: ProjectStatus) {
  const session = await auth();
  if (!session || session.user.role === "CLIENT") {
    throw new Error("Unauthorized");
  }

  try {
    await db.project.update({
      where: { id: projectId },
      data: { 
        status,
        endDate: status === ProjectStatus.DEPLOYED ? new Date() : undefined,
      },
    });
    revalidatePath("/projects");
    revalidatePath(`/my-projects`);
    return { success: true };
  } catch (error) {
    return { success: false, error: "Failed to update status" };
  }
}

export async function updateMilestoneStatus(milestoneId: string, status: MilestoneStatus) {
  const session = await auth();
  if (!session || session.user.role === "CLIENT") {
    throw new Error("Unauthorized");
  }

  try {
    await db.milestone.update({
      where: { id: milestoneId },
      data: { 
        status,
        completedAt: status === MilestoneStatus.COMPLETED ? new Date() : null,
      },
    });
    revalidatePath("/projects");
    revalidatePath(`/my-projects`);
    return { success: true };
  } catch (error) {
    return { success: false, error: "Failed to update milestone" };
  }
}

export async function updateProjectBlueprint(projectId: string, blueprint: any) {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "DEVELOPER")) {
    throw new Error("Unauthorized");
  }

  try {
    await db.project.update({
      where: { id: projectId },
      data: { blueprint },
    });
    revalidatePath(`/projects/${projectId}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: "Failed to update blueprint" };
  }
}