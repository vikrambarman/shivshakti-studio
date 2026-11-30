import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Plus, FolderKanban } from "lucide-react";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { CreateProjectDialog } from "@/components/shared/create-project-dialog";

export default async function AdminProjectsPage() {
  const session = await auth();
  if (!session || session.user.role === "CLIENT") redirect("/overview");

    const projects = await db.project.findMany({
    include: {
      client: true,
      milestones: { select: { status: true } },
      _count: { select: { milestones: true } },
    },
    orderBy: { createdAt: "desc" },
  });


  const statusColors = {
    DRAFT: "bg-gray-500/20 text-gray-300",
    PROPOSED: "bg-purple-500/20 text-purple-300",
    IN_PROGRESS: "bg-blue-500/20 text-blue-300",
    QA_TESTING: "bg-yellow-500/20 text-yellow-300",
    DEPLOYED: "bg-emerald-500/20 text-emerald-300",
    ON_HOLD: "bg-orange-500/20 text-orange-300",
  };

  return (
    <DashboardShell>
      <div className="space-y-6 page-transition">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Projects</h1>
            <p className="text-white/60">Manage all client projects and milestones.</p>
          </div>
          <CreateProjectDialog />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const completedMilestones = project.milestones.filter((m) => m.status === "COMPLETED").length;
            const totalMilestones = project._count.milestones;
            const progress = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0;

            return (
              <Link key={project.id} href={`/projects/${project.id}`}>
                <div className="glass-card glass-card-hover border-white/10 bg-white/5 rounded-xl p-6 cursor-pointer">
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-10 w-10 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                      <FolderKanban className="h-5 w-5 text-indigo-400" />
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[project.status]}`}>
                      {project.status.replace("_", " ")}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-1">{project.name}</h3>
                  <p className="text-sm text-white/60 mb-4">{project.client.companyName}</p>

                  {/* Progress Bar */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-white/50">
                      <span>Progress</span>
                      <span>{completedMilestones}/{totalMilestones} milestones</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full gradient-button transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-white/10 text-xs text-white/40">
                    Started: {project.startDate ? formatDate(project.startDate) : "Not started"}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {projects.length === 0 && (
          <div className="glass-card border-white/10 bg-white/5 rounded-xl p-8 text-center text-white/50">
            No projects yet. Create your first project to get started.
          </div>
        )}
      </div>
    </DashboardShell>
  );
}