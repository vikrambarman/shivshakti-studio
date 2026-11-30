"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getIcon, inr } from "@/lib/ratecard";
import { upsertIndustryAction, deleteIndustryAction, type IndustryInput } from "@/server/actions/ratecard";

type Row = { id: string; slug: string; name: string; shortName: string; description: string; iconKey: string; accent: string; websiteBase: number; includedPages: number; modules: string[]; isActive: boolean; sortOrder: number };

const empty: IndustryInput = { slug: "", name: "", shortName: "", description: "", iconKey: "package", accent: "#6366F1", websiteBase: 9999, includedPages: 6, modulesText: "", sortOrder: 0, isActive: true };

export function IndustryManager({ industries, iconOptions }: { industries: Row[]; iconOptions: string[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<IndustryInput>(empty);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const set = <K extends keyof IndustryInput>(k: K, v: IndustryInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  function openCreate() { setEditing(null); setForm(empty); setErr(null); setOpen(true); }
  function openEdit(r: Row) {
    setEditing(r.id);
    setForm({ slug: r.slug, name: r.name, shortName: r.shortName, description: r.description, iconKey: r.iconKey, accent: r.accent, websiteBase: r.websiteBase, includedPages: r.includedPages, modulesText: r.modules.join("\n"), sortOrder: r.sortOrder, isActive: r.isActive });
    setErr(null); setOpen(true);
  }

  async function save() {
    setBusy(true); setErr(null);
    const res = await upsertIndustryAction(editing, form);
    setBusy(false);
    if (res.success) { setOpen(false); router.refresh(); } else setErr(res.error);
  }
  async function remove(id: string) {
    if (!confirm("Delete this industry? The public configurator will update immediately.")) return;
    await deleteIndustryAction(id);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-white/60">{industries.length} industries · shown on the public configurator</p>
        <Button onClick={openCreate} className="gradient-button text-white"><Plus className="mr-2 h-4 w-4" /> Add industry</Button>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {industries.map((r) => {
          const Icon = getIcon(r.iconKey);
          return (
            <div key={r.id} className={`glass-card rounded-xl border-white/10 bg-white/5 p-4 ${!r.isActive ? "opacity-50" : ""}`}>
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-lg" style={{ background: `${r.accent}22`, color: r.accent }}>
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-white">{r.name}</p>
                  <p className="text-xs text-white/50">/{r.slug} · from {inr(r.websiteBase)} · {r.includedPages} pages</p>
                  <p className="mt-1 line-clamp-2 text-xs text-white/60">{r.description}</p>
                </div>
                <div className="flex flex-none gap-1">
                  <button onClick={() => openEdit(r)} className="rounded-md p-1.5 text-white/50 hover:bg-white/10 hover:text-white"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => remove(r.id)} className="rounded-md p-1.5 text-white/50 hover:bg-red-500/10 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1">
                {r.modules.slice(0, 3).map((m) => <span key={m} className="rounded-full px-2 py-0.5 text-[10px]" style={{ background: `${r.accent}1a`, color: r.accent }}>{m}</span>)}
                {r.modules.length > 3 && <span className="text-[10px] text-white/40">+{r.modules.length - 3}</span>}
              </div>
            </div>
          );
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="glass-card max-h-[88vh] max-w-lg overflow-y-auto border-white/10 bg-zinc-900 text-white">
          <DialogHeader><DialogTitle className="gradient-text text-xl">{editing ? "Edit industry" : "New industry"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Name"><Input value={form.name} onChange={(e) => set("name", e.target.value)} className="border-white/10 bg-white/5" /></Field>
              <Field label="Short name"><Input value={form.shortName} onChange={(e) => set("shortName", e.target.value)} className="border-white/10 bg-white/5" /></Field>
            </div>
            <Field label="Slug (URL-safe key)"><Input value={form.slug} onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} className="border-white/10 bg-white/5" /></Field>
            <Field label="Description"><Input value={form.description} onChange={(e) => set("description", e.target.value)} className="border-white/10 bg-white/5" /></Field>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Website from (₹)"><Input type="number" value={form.websiteBase} onChange={(e) => set("websiteBase", Number(e.target.value))} className="border-white/10 bg-white/5" /></Field>
              <Field label="Included pages"><Input type="number" value={form.includedPages} onChange={(e) => set("includedPages", Number(e.target.value))} className="border-white/10 bg-white/5" /></Field>
              <Field label="Sort order"><Input type="number" value={form.sortOrder} onChange={(e) => set("sortOrder", Number(e.target.value))} className="border-white/10 bg-white/5" /></Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Icon">
                <select value={form.iconKey} onChange={(e) => set("iconKey", e.target.value)} className="h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 text-sm">
                  {iconOptions.map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
              </Field>
              <Field label="Accent colour"><Input type="color" value={form.accent} onChange={(e) => set("accent", e.target.value)} className="h-10 border-white/10 bg-white/5" /></Field>
            </div>
            <Field label="Modules (one per line)"><textarea value={form.modulesText} onChange={(e) => set("modulesText", e.target.value)} rows={4} className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm" /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} /> Active (visible on public page)</label>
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-white/60">{label}</span>{children}</label>;
}