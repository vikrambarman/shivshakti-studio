"use client";

import { Button } from "@/components/ui/button";
import { Loader2, Save } from "lucide-react";

export function SaveBar({
  saving,
  message,
  error,
  onSave,
}: {
  saving: boolean;
  message: string | null;
  error: string | null;
  onSave: () => void;
}) {
  return (
    <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-xl border-white/10 bg-white/5 p-4">
      <div className="text-sm">
        {error && <span className="text-red-300">{error}</span>}
        {message && !error && <span className="text-emerald-300">{message}</span>}
        {!message && !error && <span className="text-white/40">Changes are saved to database.</span>}
      </div>
      <Button onClick={onSave} disabled={saving} className="gradient-button text-white">
        {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
        Save Changes
      </Button>
    </div>
  );
}