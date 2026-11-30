"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { upsertPlanAction, deletePlanAction } from "@/server/actions/ratecard";

type PlanRow = {
  id: string;
  key: string;
  name: string;
  description: string;
  monthly: number;
  isActive: boolean;
  sortOrder: number;
};

const empty = {
  key: "",
  name: "",
  description: "",
  monthly: 0,
  sortOrder: 0,
  isActive: true,
};

export function PlansManager({ plans }: { plans: PlanRow[] }) {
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

  function openEdit(p: PlanRow) {
    setEditing(p.id);
    setForm({
      key: p.key,
      name: p.name,
      description: p.description,
      monthly: p.monthly,
      sortOrder: p.sortOrder,
      isActive: p.isActive,
    });
    setErr(null);
    setOpen(true);
  }

  async function save() {
    setBusy(true);
    setErr(null);
    const res = await upsertPlanAction(editing, form);
    setBusy(false);
    if (res.success) {
      setOpen(false);
      router.refresh();
    } else {
      setErr(res.error);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this care plan?")) return;
    const res = await deletePlanAction(id);
    if (res.success) router.refresh();
    else alert(res.error);
  }

  const formatPrice = (n: number) =>
    n === 0 ? "Free" : `₹${n.toLocaleString("en-IN")}/mo`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-white/60">
            {plans.length} plan{plans.length !== 1 ? "s" : ""} · Recurring maintenance options
          </p>
          <p className="text-xs text-white/40 mt-1">
            Shown in the configurator's "Care plan" selector
          </p>
        </div>
        <Button onClick={openCreate} className="gradient-button text-white">
          <Plus className="mr-2 h-4 w-4" /> Add plan
        </Button>
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((p) => (
          <div
            key={p.id}
            className={`glass-card rounded-xl border-white/10 bg-white/5 p-5 ${!p.isActive ? "opacity-50" : ""}`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold text-white">{p.name}</p>
                <p className="text-xs text-white/50">{p.key}</p>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => openEdit(p)}
                  className="rounded-md p-1.5 text-white/50 hover:bg-white/10 hover:text-white"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => remove(p.id)}
                  className="rounded-md p-1.5 text-white/50 hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-3 rounded-lg bg-white/5 border border-white/10 p-3">
              <p className="text-[10px] uppercase tracking-wider text-white/40">Monthly</p>
              <p className="text-lg font-bold text-amber-400">{formatPrice(p.monthly)}</p>
            </div>

            <p className="mt-3 text-xs text-white/60 leading-relaxed">{p.description}</p>

            <div className="mt-3 flex items-center gap-2">
              <span
                className={`h-1.5 w-1.5 rounded-full ${p.isActive ? "bg-emerald-400" : "bg-white/30"}`}
              />
              <span className="text-[10px] uppercase tracking-wider text-white/40">
                {p.isActive ? "Active" : "Inactive"}
              </span>
              <span className="text-[10px] text-white/30">· Sort #{p.sortOrder}</span>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="glass-card max-w-md border-white/10 bg-zinc-900 text-white">
          <DialogHeader>
            <DialogTitle className="gradient-text text-xl">
              {editing ? "Edit plan" : "New plan"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-white/60">Key (URL-safe)</Label>
                <Input
                  value={form.key}
                  onChange={(e) => set("key", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
                  placeholder="care"
                  className="border-white/10 bg-white/5"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-white/60">Display name</Label>
                <Input
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="Care"
                  className="border-white/10 bg-white/5"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-white/60">Description</Label>
              <Input
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Updates, backups, bug fixes..."
                className="border-white/10 bg-white/5"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-white/60">Monthly price (₹)</Label>
                <Input
                  type="number"
                  value={form.monthly}
                  onChange={(e) => set("monthly", Number(e.target.value))}
                  className="border-white/10 bg-white/5"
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