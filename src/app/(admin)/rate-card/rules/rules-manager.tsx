"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { upsertTierAction, deleteTierAction, upsertPlanAction, deletePlanAction, saveConfigAction } from "@/server/actions/ratecard";

type TierRow = { id: string; key: string; name: string; description: string; multiplier: number; accent: string; isActive: boolean; sortOrder: number };
type PlanRow = { id: string; key: string; name: string; description: string; monthly: number; isActive: boolean; sortOrder: number };
type Cfg = { gstRate: number; appFactor: number; comboFactor: number; rushUplift: number; heroHeadline: string; heroHighlight: string; heroTail: string; heroSub: string; process: { title: string; copy: string }[]; faqs: { q: string; a: string }[] };

export function RulesManager({ tiers, plans, config }: { tiers: TierRow[]; plans: PlanRow[]; config: Cfg }) {
  const router = useRouter();
  const [tab, setTab] = useState<"tiers" | "plans" | "config">("tiers");

  /* tier form */
  const [tierOpen, setTierOpen] = useState(false);
  const [tierEdit, setTierEdit] = useState<string | null>(null);
  const [tier, setTier] = useState({ key: "", name: "", description: "", multiplier: 1, accent: "#A855F7", sortOrder: 0, isActive: true });
  /* plan form */
  const [planOpen, setPlanOpen] = useState(false);
  const [planEdit, setPlanEdit] = useState<string | null>(null);
  const [plan, setPlan] = useState({ key: "", name: "", description: "", monthly: 2000, sortOrder: 0, isActive: true });
  /* config form */
  const [cfg, setCfg] = useState(config);
  const [processJson, setProcessJson] = useState(JSON.stringify(config.process, null, 2));
  const [faqsJson, setFaqsJson] = useState(JSON.stringify(config.faqs, null, 2));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function saveTier() { setBusy(true); const r = await upsertTierAction(tierEdit, tier); setBusy(false); if (r.success) { setTierOpen(false); router.refresh(); } else alert(r.error); }
  async function savePlan() { setBusy(true); const r = await upsertPlanAction(planEdit, plan); setBusy(false); if (r.success) { setPlanOpen(false); router.refresh(); } else alert(r.error); }
  async function saveCfg() {
    setBusy(true); setMsg(null);
    const r = await saveConfigAction({ gstRate: cfg.gstRate, appFactor: cfg.appFactor, comboFactor: cfg.comboFactor, rushUplift: cfg.rushUplift, heroHeadline: cfg.heroHeadline, heroHighlight: cfg.heroHighlight, heroTail: cfg.heroTail, heroSub: cfg.heroSub, processJson, faqsJson });
    setBusy(false);
    setMsg(r.success ? { ok: true, text: "Saved — the public page is updated." } : { ok: false, text: r.error });
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {([["tiers", "Design tiers"], ["plans", "Care plans"], ["config", "Global config"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === k ? "gradient-button text-white" : "border border-white/10 text-white/60 hover:bg-white/5"}`}>{l}</button>
        ))}
      </div>

      {tab === "tiers" && (
        <div className="space-y-3">
          <div className="flex justify-end"><Button onClick={() => { setTierEdit(null); setTier({ key: "", name: "", description: "", multiplier: 1, accent: "#A855F7", sortOrder: 0, isActive: true }); setTierOpen(true); }} className="gradient-button text-white"><Plus className="mr-2 h-4 w-4" /> Add tier</Button></div>
          {tiers.map((t) => (
            <div key={t.id} className={`glass-card flex items-center gap-3 rounded-xl border-white/10 bg-white/5 p-4 ${!t.isActive ? "opacity-50" : ""}`}>
              <span className="h-8 w-8 rounded-lg" style={{ background: t.accent }} />
              <div className="flex-1"><p className="font-semibold text-white">{t.name}</p><p className="text-xs text-white/50">×{t.multiplier} · {t.description}</p></div>
              <button onClick={() => { setTierEdit(t.id); setTier(t); setTierOpen(true); }} className="p-1.5 text-white/50 hover:text-white"><Pencil className="h-4 w-4" /></button>
              <button onClick={async () => { if (confirm("Delete tier?")) { await deleteTierAction(t.id); router.refresh(); } }} className="p-1.5 text-white/50 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}

      {tab === "plans" && (
        <div className="space-y-3">
          <div className="flex justify-end"><Button onClick={() => { setPlanEdit(null); setPlan({ key: "", name: "", description: "", monthly: 2000, sortOrder: 0, isActive: true }); setPlanOpen(true); }} className="gradient-button text-white"><Plus className="mr-2 h-4 w-4" /> Add plan</Button></div>
          {plans.map((p) => (
            <div key={p.id} className={`glass-card flex items-center gap-3 rounded-xl border-white/10 bg-white/5 p-4 ${!p.isActive ? "opacity-50" : ""}`}>
              <div className="flex-1"><p className="font-semibold text-white">{p.name}</p><p className="text-xs text-white/50">₹{p.monthly}/mo · {p.description}</p></div>
              <button onClick={() => { setPlanEdit(p.id); setPlan(p); setPlanOpen(true); }} className="p-1.5 text-white/50 hover:text-white"><Pencil className="h-4 w-4" /></button>
              <button onClick={async () => { if (confirm("Delete plan?")) { await deletePlanAction(p.id); router.refresh(); } }} className="p-1.5 text-white/50 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}

      {tab === "config" && (
        <div className="glass-card space-y-4 rounded-xl border-white/10 bg-white/5 p-6">
          <div className="grid gap-3 md:grid-cols-4">
            <label className="block"><span className="mb-1 block text-[11px] uppercase text-white/60">GST rate</span><Input type="number" step="0.01" value={cfg.gstRate} onChange={(e) => setCfg({ ...cfg, gstRate: Number(e.target.value) })} className="border-white/10 bg-white/5" /></label>
            <label className="block"><span className="mb-1 block text-[11px] uppercase text-white/60">App factor</span><Input type="number" step="0.1" value={cfg.appFactor} onChange={(e) => setCfg({ ...cfg, appFactor: Number(e.target.value) })} className="border-white/10 bg-white/5" /></label>
            <label className="block"><span className="mb-1 block text-[11px] uppercase text-white/60">Combo factor</span><Input type="number" step="0.01" value={cfg.comboFactor} onChange={(e) => setCfg({ ...cfg, comboFactor: Number(e.target.value) })} className="border-white/10 bg-white/5" /></label>
            <label className="block"><span className="mb-1 block text-[11px] uppercase text-white/60">Rush uplift</span><Input type="number" step="0.05" value={cfg.rushUplift} onChange={(e) => setCfg({ ...cfg, rushUplift: Number(e.target.value) })} className="border-white/10 bg-white/5" /></label>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <label className="block"><span className="mb-1 block text-[11px] uppercase text-white/60">Hero headline</span><Input value={cfg.heroHeadline} onChange={(e) => setCfg({ ...cfg, heroHeadline: e.target.value })} className="border-white/10 bg-white/5" /></label>
            <label className="block"><span className="mb-1 block text-[11px] uppercase text-white/60">Hero highlight</span><Input value={cfg.heroHighlight} onChange={(e) => setCfg({ ...cfg, heroHighlight: e.target.value })} className="border-white/10 bg-white/5" /></label>
            <label className="block"><span className="mb-1 block text-[11px] uppercase text-white/60">Hero tail</span><Input value={cfg.heroTail} onChange={(e) => setCfg({ ...cfg, heroTail: e.target.value })} className="border-white/10 bg-white/5" /></label>
            <label className="block"><span className="mb-1 block text-[11px] uppercase text-white/60">Hero sub</span><Input value={cfg.heroSub} onChange={(e) => setCfg({ ...cfg, heroSub: e.target.value })} className="border-white/10 bg-white/5" /></label>
          </div>
          <label className="block"><span className="mb-1 block text-[11px] uppercase text-white/60">Process steps (JSON array of title, copy)</span><textarea value={processJson} onChange={(e) => setProcessJson(e.target.value)} rows={5} className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 font-mono text-xs" /></label>
          <label className="block"><span className="mb-1 block text-[11px] uppercase text-white/60">FAQs (JSON array of q, a)</span><textarea value={faqsJson} onChange={(e) => setFaqsJson(e.target.value)} rows={6} className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 font-mono text-xs" /></label>
          {msg && <p className={`text-sm ${msg.ok ? "text-emerald-300" : "text-red-300"}`}>{msg.text}</p>}
          <Button onClick={saveCfg} disabled={busy} className="gradient-button text-white"><Save className="mr-2 h-4 w-4" /> {busy ? "Saving…" : "Save configuration"}</Button>
        </div>
      )}

      {/* tier dialog */}
      <Dialog open={tierOpen} onOpenChange={setTierOpen}>
        <DialogContent className="glass-card max-w-md border-white/10 bg-zinc-900 text-white">
          <DialogHeader><DialogTitle className="gradient-text text-xl">{tierEdit ? "Edit tier" : "New tier"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Input placeholder="key" value={tier.key} onChange={(e) => setTier({ ...tier, key: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} className="border-white/10 bg-white/5" />
              <Input placeholder="name" value={tier.name} onChange={(e) => setTier({ ...tier, name: e.target.value })} className="border-white/10 bg-white/5" />
            </div>
            <Input placeholder="description" value={tier.description} onChange={(e) => setTier({ ...tier, description: e.target.value })} className="border-white/10 bg-white/5" />
            <div className="grid grid-cols-3 gap-3">
              <Input type="number" step="0.01" placeholder="multiplier" value={tier.multiplier} onChange={(e) => setTier({ ...tier, multiplier: Number(e.target.value) })} className="border-white/10 bg-white/5" />
              <Input type="color" value={tier.accent} onChange={(e) => setTier({ ...tier, accent: e.target.value })} className="h-10 border-white/10 bg-white/5" />
              <Input type="number" placeholder="sort" value={tier.sortOrder} onChange={(e) => setTier({ ...tier, sortOrder: Number(e.target.value) })} className="border-white/10 bg-white/5" />
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={tier.isActive} onChange={(e) => setTier({ ...tier, isActive: e.target.checked })} /> Active</label>
            <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setTierOpen(false)} className="border-white/15">Cancel</Button><Button onClick={saveTier} disabled={busy} className="gradient-button text-white">Save</Button></div>
          </div>
        </DialogContent>
      </Dialog>

      {/* plan dialog */}
      <Dialog open={planOpen} onOpenChange={setPlanOpen}>
        <DialogContent className="glass-card max-w-md border-white/10 bg-zinc-900 text-white">
          <DialogHeader><DialogTitle className="gradient-text text-xl">{planEdit ? "Edit plan" : "New plan"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Input placeholder="key" value={plan.key} onChange={(e) => setPlan({ ...plan, key: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} className="border-white/10 bg-white/5" />
              <Input placeholder="name" value={plan.name} onChange={(e) => setPlan({ ...plan, name: e.target.value })} className="border-white/10 bg-white/5" />
            </div>
            <Input placeholder="description" value={plan.description} onChange={(e) => setPlan({ ...plan, description: e.target.value })} className="border-white/10 bg-white/5" />
            <div className="grid grid-cols-2 gap-3">
              <Input type="number" placeholder="₹/month" value={plan.monthly} onChange={(e) => setPlan({ ...plan, monthly: Number(e.target.value) })} className="border-white/10 bg-white/5" />
              <Input type="number" placeholder="sort" value={plan.sortOrder} onChange={(e) => setPlan({ ...plan, sortOrder: Number(e.target.value) })} className="border-white/10 bg-white/5" />
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={plan.isActive} onChange={(e) => setPlan({ ...plan, isActive: e.target.checked })} /> Active</label>
            <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setPlanOpen(false)} className="border-white/15">Cancel</Button><Button onClick={savePlan} disabled={busy} className="gradient-button text-white">Save</Button></div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}