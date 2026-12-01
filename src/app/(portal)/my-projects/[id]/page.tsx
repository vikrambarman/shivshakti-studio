import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { CheckCircle, Circle, Clock, FileText } from "lucide-react";
import { MilestoneStatus } from "@prisma/client";

// ✅ FIX: params ka type Promise<{ id: string }> karein
export default async function ClientProjectDetailPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  // ✅ FIX: params ko await karein
  const { id } = await params;

  const session = await auth();
  if (!session || session.user.role !== "CLIENT" || !session.user.clientId) {
    redirect("/login");
  }

  const project = await db.project.findFirst({
    where: { 
      id, // ✅ Ab yeh undefined nahi aayega
      clientId: session.user.clientId,
    },
    include: {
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
      <div className="max-w-4xl mx-auto space-y-6 page-transition">
        <div>
          <h1 className="text-3xl font-bold text-white">{project.name}</h1>
          <p className="text-white/60">
            Status: <span className="text-white font-medium">{project.status.replace("_", " ")}</span>
          </p>
        </div>

        {/* Progress Card */}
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
          <p className="mt-4 text-sm text-white/60">
            {completedMilestones} of {totalMilestones} milestones completed
          </p>
        </div>

        {/* Milestones Timeline */}
        <div className="glass-card border-white/10 bg-white/5 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Milestones</h3>
          <div className="space-y-3">
            {project.milestones.map((milestone, idx) => (
              <div key={milestone.id} className="flex items-start gap-4 p-4 bg-white/5 rounded-lg border border-white/10">
                <div className="flex flex-col items-center">
                  {milestone.status === MilestoneStatus.COMPLETED ? (
                    <CheckCircle className="h-6 w-6 text-emerald-400" />
                  ) : milestone.status === MilestoneStatus.IN_PROGRESS ? (
                    <Clock className="h-6 w-6 text-blue-400 animate-pulse" />
                  ) : (
                    <Circle className="h-6 w-6 text-white/30" />
                  )}
                  {idx < project.milestones.length - 1 && (
                    <div className="w-0.5 h-8 bg-white/10 mt-2" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-white font-medium">{milestone.title}</p>
                  {milestone.description && (
                    <p className="text-sm text-white/60 mt-1">{milestone.description}</p>
                  )}
                  {milestone.dueDate && (
                    <p className="text-xs text-white/40 mt-2">
                      Due: {formatDate(milestone.dueDate)}
                      {milestone.completedAt && ` • Completed: ${formatDate(milestone.completedAt)}`}
                    </p>
                  )}
                </div>
              </div>
            ))}
            {project.milestones.length === 0 && (
              <p className="text-center text-white/50 py-8">Milestones will appear here once added.</p>
            )}
          </div>
        </div>

        {/* Documents */}
        {project.documents.length > 0 && (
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
            </div>
          </div>
        )}
      </div>
    </>
  );
}