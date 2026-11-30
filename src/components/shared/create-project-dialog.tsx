"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Loader2 } from "lucide-react";
import { createProject } from "@/server/actions/projects";
import { cn } from "@/lib/utils";

export function CreateProjectDialog() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  async function onSubmit(data: any) {
    setLoading(true);
    const result = await createProject({
      clientId: data.clientId,
      name: data.name,
      description: data.description,
      techStack: data.techStack,
    });
    setLoading(false);
    if (result.success) {
      reset();
      setOpen(false);
    } else {
      alert(result.error);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className={cn(buttonVariants(), "gradient-button text-white")}>
        <Plus className="mr-2 h-4 w-4" /> New Project
      </DialogTrigger>
      <DialogContent className="glass-card border-white/10 bg-zinc-900 text-white">
        <DialogHeader>
          <DialogTitle className="gradient-text text-xl">Create New Project</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Client ID</Label>
            <Input {...register("clientId")} placeholder="Client ID" className="bg-white/5 border-white/10 text-white" />
          </div>
          <div className="space-y-2">
            <Label>Project Name</Label>
            <Input {...register("name")} placeholder="e.g., E-commerce Website" className="bg-white/5 border-white/10 text-white" />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <textarea {...register("description")} rows={3} className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white" />
          </div>
          <div className="space-y-2">
            <Label>Tech Stack</Label>
            <Input {...register("techStack")} placeholder="e.g., Next.js, PostgreSQL, Tailwind" className="bg-white/5 border-white/10 text-white" />
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="border-white/10 text-white">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="gradient-button text-white">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Project
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}