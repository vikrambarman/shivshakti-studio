"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getIcon, inr } from "@/lib/ratecard";
import { upsertAddonAction, deleteAddonAction, type AddonInput } from "@/server/actions/ratecard";

type Row = { id: string; key: string; name: string; description: string; iconKey: string; accent: string; websitePrice: number; appPrice: number; comboPrice: number; defaultOn: boolean; isActive: boolean; sortOrder: number };
const empty: AddonInput = { key: "", name: "", description: "", iconKey: "package", accent: "#2DD4BF", websitePrice: 4999, appPrice: 6999, comboPrice: 8999, defaultOn: false, sortOrder: 0, isActive: true };

export function AddonManager({ addons, iconOptions }: { addons: Row[]; iconOptions: string[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<AddonInput>(empty);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const set = <K extends keyof AddonInput>(k: K, v: AddonInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function save() {
    setBusy(true); setErr(null);
    const res = await upsertAddonAction(editing, form);
    setBusy(false);
    if (res.success) { setOpen(false); router.refresh(); } else setErr(res.error);
  }
  async function remove(id: string) {
    if (!confirm("Delete this add-on?")) return;
    await deleteAddonAction(id); router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-white/60">{addons.length} add-ons · toggleable in the configurator</p>
        <Button onClick={() => { setEditing(null); setForm(empty); setErr(null); setOpen(true); }} className="gradient-button text-white"><Plus className="mr-2 h-4 w-4" /> Add add-on</Button>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {addons.map((a) => {
          const Icon = getIcon(a.iconKey);
          return (
            <div key={a.id} className={`glass-card rounded-xl border-white/10 bg-white/5 p-4 ${!a.isActive ? "opacity-50" : ""}`}>
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-lg" style={{ background: `${a.accent}22`, color: a.accent }}><Icon className="h-5 w-5" /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-white">{a.name}{a.defaultOn && <span className="ml-2 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-300">default on</span>}</p>
                  <p className="text-xs text-white/50">{a.key}</p>
                  <p className="mt-1 text-xs tabular-nums text-white/60">W {inr(a.websitePrice)} · A {inr(a.appPrice)} · C {inr(a.comboPrice)}</p>
                </div>
                <div className="flex flex-none gap-1">
                  <button onClick={() => { setEditing(a.id); setForm({ key: a.key, name: a.name, description: a.description, iconKey: a.iconKey, accent: a.accent, websitePrice: a.websitePrice, appPrice: a.appPrice, comboPrice: a.comboPrice, defaultOn: a.defaultOn, sortOrder: a.sortOrder, isActive: a.isActive }); setErr(null); setOpen(true); }} className="rounded-md p-1.5 text-white/50 hover:bg-white/10 hover:text-white"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => remove(a.id)} className="rounded-md p-1.5 text-white/50 hover:bg-red-500/10 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="glass-card max-h-[88vh] max-w-lg overflow-y-auto border-white/10 bg-zinc-900 text-white">
          <DialogHeader><DialogTitle className="gradient-text text-xl">{editing ? "Edit add-on" : "New add-on"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase text-white/60">Name</span><Input value={form.name} onChange={(e) => set("name", e.target.value)} className="border-white/10 bg-white/5" /></label>
              <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase text-white/60">Key</span><Input value={form.key} onChange={(e) => set("key", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} className="border-white/10 bg-white/5" /></label>
            </div>
            <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase text-white/60">Description</span><Input value={form.description} onChange={(e) => set("description", e.target.value)} className="border-white/10 bg-white/5" /></label>
            <div className="grid grid-cols-3 gap-3">
              <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase text-white/60">Website ₹</span><Input type="number" value={form.websitePrice} onChange={(e) => set("websitePrice", Number(e.target.value))} className="border-white/10 bg-white/5" /></label>
              <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase text-white/60">App ₹</span><Input type="number" value={form.appPrice} onChange={(e) => set("appPrice", Number(e.target.value))} className="border-white/10 bg-white/5" /></label>
              <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase text-white/60">Combo ₹</span><Input type="number" value={form.comboPrice} onChange={(e) => set("comboPrice", Number(e.target.value))} className="border-white/10 bg-white/5" /></label>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase text-white/60">Icon</span>
                <select value={form.iconKey} onChange={(e) => set("iconKey", e.target.value)} className="h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 text-sm">{iconOptions.map((k) => <option key={k} value={k}>{k}</option>)}</select>
              </label>
              <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase text-white/60">Colour</span><Input type="color" value={form.accent} onChange={(e) => set("accent", e.target.value)} className="h-10 border-white/10 bg-white/5" /></label>
              <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase text-white/60">Sort</span><Input type="number" value={form.sortOrder} onChange={(e) => set("sortOrder", Number(e.target.value))} className="border-white/10 bg-white/5" /></label>
            </div>
            <div className="flex gap-4 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.defaultOn} onChange={(e) => set("defaultOn", e.target.checked)} /> On by default</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} /> Active</label>
            </div>
            {err && <p className="text-sm text-red-300">{err}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setOpen(false)} className="border-white/15">Cancel</Button>
              <Button onClick={save} disabled={busy} className="gradient-button text-white">{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}