"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, Send } from "lucide-react";
import { inviteMemberSchema, type InviteMemberInput } from "@/server/validations/team";
import { inviteMemberAction } from "@/server/actions/team";

export function InviteMemberForm({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const { register, handleSubmit, reset } = useForm<InviteMemberInput>({
    resolver: zodResolver(inviteMemberSchema),
    defaultValues: { email: "", role: "MANAGER", message: "" },
  });

  async function onSubmit(data: InviteMemberInput) {
    setLoading(true);
    setError(null);
    const res = await inviteMemberAction(data);
    setLoading(false);
    if (res.success) {
      setSuccess(res.message ?? "Invitation sent");
      reset();
      router.refresh();
      setTimeout(() => {
        setSuccess(null);
        onOpenChange(false);
      }, 1500);
    } else {
      setError(res.error);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card max-w-md border-white/10 bg-zinc-900 text-white">
        <DialogHeader>
          <DialogTitle className="gradient-text text-xl">Invite Team Member</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Email</Label>
            <Input {...register("email")} type="email" placeholder="name@example.com" className="border-white/10 bg-white/5 text-white" />
          </div>
          <div className="space-y-2">
            <Label>Role</Label>
            <select {...register("role")} className="h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 text-sm text-white">
              <option value="ADMIN">Admin — full access</option>
              <option value="MANAGER">Manager — clients, proposals, billing (no margins)</option>
              <option value="DEVELOPER">Developer — projects & blueprints only</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>Personal message (optional)</Label>
            <Input {...register("message")} placeholder="Welcome to the team!" className="border-white/10 bg-white/5 text-white" />
          </div>

          {error && <p className="text-sm text-red-300">{error}</p>}
          {success && <p className="text-sm text-emerald-300">{success}</p>}

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="border-white/15 text-white">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="gradient-button text-white">
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
              Send Invite
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}