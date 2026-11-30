"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { upsertTierAction, deleteTierAction } from "@/server/actions/ratecard";

type TierRow = {
  id: string;
  key: string;
  name: string;
  description: string;
  multiplier: number;
  accent: string;
  isActive: boolean;
  sortOrder: number;
};

const empty = {
  key: "",
  name: "",
  description: "",
  multiplier: 1,
  accent: "#A855F7",
  sortOrder: 0,
  isActive: true,
};

export function TiersManager({ tiers }: { tiers: TierRow[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  function openCreate() {
    setEditing(null);
    setForm(empty);
    setErr(null);
    setOpen(true);
  }

  function openEdit(t: TierRow) {
    setEditing(t.id);
    setForm({
      key: t.key,
      name: t.name,
      description: t.description,
      multiplier: t.multiplier,
      accent: t.accent,
      sortOrder: t.sortOrder,
      isActive: t.isActive,
    });
    setErr(null);
    setOpen(true);
  }

  async function save() {
    setBusy(true);
    setErr(null);
    const res = await upsertTierAction(editing, form);
    setBusy(false);
    if (res.success) {
      setOpen(false);
      router.refresh();
    } else {
      setErr(res.error);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this design tier?")) return;
    const res = await deleteTierAction(id);
    if (res.success) router.refresh();
    else alert(res.error);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-white/60">
            {tiers.length} tier{tiers.length !== 1 ? "s" : ""} · Multipliers applied to base price
          </p>
          <p className="text-xs text-white/40 mt-1">
            Essential = 1×, Signature = 1.28×, Bespoke = 1.6×
          </p>
        </div>
        <Button onClick={openCreate} className="gradient-button text-white">
          <Plus className="mr-2 h-4 w-4" /> Add tier
        </Button>
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {tiers.map((t) => (
          <div
            key={t.id}
            className={`glass-card rounded-xl border-white/10 bg-white/5 p-5 ${!t.isActive ? "opacity-50" : ""}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span
                  className="h-10 w-10 rounded-lg"
                  style={{ background: t.accent }}
                />
                <div>
                  <p className="font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-white/50">×{t.multiplier}</p>
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => openEdit(t)}
                  className="rounded-md p-1.5 text-white/50 hover:bg-white/10 hover:text-white"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => remove(t.id)}
                  className="rounded-md p-1.5 text-white/50 hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="mt-3 text-xs text-white/60 leading-relaxed">{t.description}</p>
            <div className="mt-3 flex items-center gap-2">
              <span
                className={`h-1.5 w-1.5 rounded-full ${t.isActive ? "bg-emerald-400" : "bg-white/30"}`}
              />
              <span className="text-[10px] uppercase tracking-wider text-white/40">
                {t.isActive ? "Active" : "Inactive"}
              </span>
              <span className="text-[10px] text-white/30">· Sort #{t.sortOrder}</span>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="glass-card max-w-md border-white/10 bg-zinc-900 text-white">
          <DialogHeader>
            <DialogTitle className="gradient-text text-xl">
              {editing ? "Edit tier" : "New tier"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-white/60">Key (URL-safe)</Label>
                <Input
                  value={form.key}
                  onChange={(e) => set("key", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
                  placeholder="essential"
                  className="border-white/10 bg-white/5"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-white/60">Display name</Label>
                <Input
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="Essential"
                  className="border-white/10 bg-white/5"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-white/60">Description</Label>
              <Input
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Clean, conversion-focused layout..."
                className="border-white/10 bg-white/5"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-white/60">Multiplier</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.multiplier}
                  onChange={(e) => set("multiplier", Number(e.target.value))}
                  className="border-white/10 bg-white/5"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-white/60">Accent color</Label>
                <Input
                  type="color"
                  value={form.accent}
                  onChange={(e) => set("accent", e.target.value)}
                  className="h-10 border-white/10 bg-white/5"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-white/60">Sort order</Label>
                <Input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => set("sortOrder", Number(e.target.value))}
                  className="border-white/10 bg-white/5"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => set("isActive", e.target.checked)}
              />
              <span className="text-white/70">Active (visible on public page)</span>
            </label>

            {err && <p className="text-sm text-red-300">{err}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setOpen(false)} className="border-white/15">
                Cancel
              </Button>
              <Button onClick={save} disabled={busy} className="gradient-button text-white">
                {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}