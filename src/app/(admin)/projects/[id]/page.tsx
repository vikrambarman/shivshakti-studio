import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { updateMilestoneStatus, updateProjectStatus } from "@/server/actions/projects";
import { CheckCircle, Circle, Clock, Code2, FileText } from "lucide-react";
import { ProjectStatus, MilestoneStatus } from "@prisma/client";

// ✅ FIX: params ka type Promise<{ id: string }> karein
export default async function AdminProjectDetailPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  // ✅ FIX: params ko await karke id extract karein
  const { id } = await params;

  const session = await auth();
  if (!session || session.user.role === "CLIENT") redirect("/overview");

  const project = await db.project.findUnique({
    where: { id }, // ✅ Ab yeh undefined nahi aayega
    include: { 
      client: true,
      milestones: { orderBy: { order: "asc" } },
      documents: true,
    },
  });

  if (!project) notFound();

  const completedMilestones = project.milestones.filter(m => m.status === MilestoneStatus.COMPLETED).length;
  const totalMilestones = project.milestones.length;
  const progress = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0;

  return (
    <>
      <div className="max-w-6xl mx-auto space-y-6 page-transition">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">{project.name}</h1>
            <p className="text-white/60">{project.client.companyName}</p>
          </div>
          <div className="flex gap-2">
            {project.status !== ProjectStatus.DEPLOYED && (
              <form action={async () => {
                "use server";
                await updateProjectStatus(project.id, ProjectStatus.DEPLOYED);
              }}>
                <Button type="submit" className="gradient-button text-white">
                  Mark Deployed
                </Button>
              </form>
            )}
          </div>
        </div>

        {/* Progress Overview */}
        <div className="glass-card border-white/10 bg-white/5 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Project Progress</h3>
            <span className="text-2xl font-bold gradient-text">{progress.toFixed(0)}%</span>
          </div>
          <div className="h-3 bg-white/5 rounded-full overflow-hidden">
            <div 
              className="h-full gradient-button transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-white">{totalMilestones}</p>
              <p className="text-xs text-white/50">Total Milestones</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-400">{completedMilestones}</p>
              <p className="text-xs text-white/50">Completed</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-400">{totalMilestones - completedMilestones}</p>
              <p className="text-xs text-white/50">Pending</p>
            </div>
          </div>
        </div>

        {/* Milestones */}
        <div className="glass-card border-white/10 bg-white/5 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Milestones</h3>
          <div className="space-y-3">
            {project.milestones.map((milestone) => (
              <div key={milestone.id} className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
                <div className="flex items-center gap-3">
                  {milestone.status === MilestoneStatus.COMPLETED ? (
                    <CheckCircle className="h-5 w-5 text-emerald-400" />
                  ) : milestone.status === MilestoneStatus.IN_PROGRESS ? (
                    <Clock className="h-5 w-5 text-blue-400" />
                  ) : (
                    <Circle className="h-5 w-5 text-white/30" />
                  )}
                  <div>
                    <p className="text-white font-medium">{milestone.title}</p>
                    {milestone.description && (
                      <p className="text-xs text-white/50">{milestone.description}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {milestone.dueDate && (
                    <span className="text-xs text-white/40">Due: {formatDate(milestone.dueDate)}</span>
                  )}
                  {milestone.status !== MilestoneStatus.COMPLETED && (
                    <form action={async () => {
                      "use server";
                      await updateMilestoneStatus(milestone.id, MilestoneStatus.COMPLETED);
                    }}>
                      <Button type="submit" size="sm" variant="outline" className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10">
                        Complete
                      </Button>
                    </form>
                  )}
                </div>
              </div>
            ))}
            {project.milestones.length === 0 && (
              <p className="text-center text-white/50 py-8">No milestones added yet.</p>
            )}
          </div>
        </div>

        {/* Internal Blueprint (Admin/Developer Only) */}
        {(session.user.role === "ADMIN" || session.user.role === "DEVELOPER") && project.blueprint && (
          <div className="glass-card border-white/10 bg-indigo-500/5 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Code2 className="h-5 w-5 text-indigo-400" />
              <h3 className="text-lg font-semibold text-white">Internal Blueprint</h3>
            </div>
            <pre className="bg-black/40 rounded-lg p-4 text-xs text-white/70 overflow-x-auto">
              {JSON.stringify(project.blueprint, null, 2)}
            </pre>
          </div>
        )}

        {/* Documents */}
        <div className="glass-card border-white/10 bg-white/5 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="h-5 w-5 text-white/70" />
            <h3 className="text-lg font-semibold text-white">Documents</h3>
          </div>
          <div className="space-y-2">
            {project.documents.map((doc) => (
              <a 
                key={doc.id} 
                href={doc.fileUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors"
              >
                <span className="text-white text-sm">{doc.title}</span>
                <span className="text-xs text-white/40">{doc.type}</span>
              </a>
            ))}
            {project.documents.length === 0 && (
              <p className="text-center text-white/50 py-4">No documents uploaded yet.</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}