"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveConfigAction } from "@/server/actions/ratecard";

type Config = {
  gstRate: number;
  appFactor: number;
  comboFactor: number;
  rushUplift: number;
  heroHeadline: string;
  heroHighlight: string;
  heroTail: string;
  heroSub: string;
  process: { title: string; copy: string }[];
  faqs: { q: string; a: string }[];
};

export function ConfigManager({ config }: { config: Config }) {
  const router = useRouter();
  const [form, setForm] = useState(config);
  const [processJson, setProcessJson] = useState(JSON.stringify(config.process, null, 2));
  const [faqsJson, setFaqsJson] = useState(JSON.stringify(config.faqs, null, 2));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const set = <K extends keyof Config>(k: K, v: Config[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  async function save() {
    setBusy(true);
    setMsg(null);

    // Validate JSON before sending
    let process, faqs;
    try {
      process = JSON.parse(processJson);
      faqs = JSON.parse(faqsJson);
    } catch (e) {
      setMsg({ ok: false, text: "Invalid JSON in Process or FAQs section." });
      setBusy(false);
      return;
    }

    const res = await saveConfigAction({
      gstRate: form.gstRate,
      appFactor: form.appFactor,
      comboFactor: form.comboFactor,
      rushUplift: form.rushUplift,
      heroHeadline: form.heroHeadline,
      heroHighlight: form.heroHighlight,
      heroTail: form.heroTail,
      heroSub: form.heroSub,
      processJson,
      faqsJson,
    });

    setBusy(false);
    if (res.success) {
      setMsg({ ok: true, text: "Configuration saved — the public page is updated." });
      router.refresh();
    } else {
      setMsg({ ok: false, text: res.error });
    }
  }

  return (
    <div className="space-y-6">
      {/* Pricing Factors */}
      <div className="glass-card rounded-xl border-white/10 bg-white/5 p-6">
        <h3 className="text-lg font-bold text-white mb-1">Pricing Factors</h3>
        <p className="text-xs text-white/50 mb-5">
          These multipliers drive the configurator's estimate engine
        </p>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <Label className="text-xs text-white/60">GST Rate</Label>
            <Input
              type="number"
              step="0.01"
              value={form.gstRate}
              onChange={(e) => set("gstRate", Number(e.target.value))}
              className="border-white/10 bg-white/5"
            />
            <p className="text-[10px] text-white/30">e.g. 0.18 = 18%</p>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-white/60">App Factor</Label>
            <Input
              type="number"
              step="0.1"
              value={form.appFactor}
              onChange={(e) => set("appFactor", Number(e.target.value))}
              className="border-white/10 bg-white/5"
            />
            <p className="text-[10px] text-white/30">App = Website × this</p>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-white/60">Combo Factor</Label>
            <Input
              type="number"
              step="0.01"
              value={form.comboFactor}
              onChange={(e) => set("comboFactor", Number(e.target.value))}
              className="border-white/10 bg-white/5"
            />
            <p className="text-[10px] text-white/30">Combo = (Web+App) × this</p>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-white/60">Rush Uplift</Label>
            <Input
              type="number"
              step="0.05"
              value={form.rushUplift}
              onChange={(e) => set("rushUplift", Number(e.target.value))}
              className="border-white/10 bg-white/5"
            />
            <p className="text-[10px] text-white/30">e.g. 0.25 = +25%</p>
          </div>
        </div>
      </div>

      {/* Hero Text */}
      <div className="glass-card rounded-xl border-white/10 bg-white/5 p-6">
        <h3 className="text-lg font-bold text-white mb-1">Hero Section</h3>
        <p className="text-xs text-white/50 mb-5">
          The main headline on the services page
        </p>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs text-white/60">Headline (before highlight)</Label>
            <Input
              value={form.heroHeadline}
              onChange={(e) => set("heroHeadline", e.target.value)}
              className="border-white/10 bg-white/5"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-white/60">Highlight (gradient text)</Label>
            <Input
              value={form.heroHighlight}
              onChange={(e) => set("heroHighlight", e.target.value)}
              className="border-white/10 bg-white/5"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-white/60">Tail (after highlight)</Label>
            <Input
              value={form.heroTail}
              onChange={(e) => set("heroTail", e.target.value)}
              className="border-white/10 bg-white/5"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-white/60">Subheading</Label>
            <Input
              value={form.heroSub}
              onChange={(e) => set("heroSub", e.target.value)}
              className="border-white/10 bg-white/5"
            />
          </div>

          <div className="rounded-lg bg-white/5 border border-white/10 p-4">
            <p className="text-[10px] uppercase tracking-wider text-white/40 mb-2">Preview</p>
            <p className="text-xl font-bold text-white">
              {form.heroHeadline}{" "}
              <span className="gradient-text">{form.heroHighlight}</span>{" "}
              {form.heroTail}
            </p>
            {form.heroSub && (
              <p className="mt-2 text-sm text-white/60">{form.heroSub}</p>
            )}
          </div>
        </div>
      </div>

      {/* Process Steps */}
      <div className="glass-card rounded-xl border-white/10 bg-white/5 p-6">
        <h3 className="text-lg font-bold text-white mb-1">Process Steps</h3>
        <p className="text-xs text-white/50 mb-5">
          JSON array of {`{ title, copy }`} objects shown in the "How we work" section
        </p>

        <textarea
          value={processJson}
          onChange={(e) => setProcessJson(e.target.value)}
          rows={10}
          className="w-full rounded-lg border border-white/10 bg-black/40 px-4 py-3 font-mono text-xs text-white/80 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
        />
      </div>

      {/* FAQs */}
      <div className="glass-card rounded-xl border-white/10 bg-white/5 p-6">
        <h3 className="text-lg font-bold text-white mb-1">FAQs</h3>
        <p className="text-xs text-white/50 mb-5">
          JSON array of {`{ q, a }`} objects shown in the FAQ section
        </p>

        <textarea
          value={faqsJson}
          onChange={(e) => setFaqsJson(e.target.value)}
          rows={12}
          className="w-full rounded-lg border border-white/10 bg-black/40 px-4 py-3 font-mono text-xs text-white/80 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
        />
      </div>

      {/* Save Button */}
      <div className="flex items-center justify-between gap-4">
        {msg && (
          <div
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm ${
              msg.ok
                ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-300"
                : "bg-red-500/10 border border-red-500/30 text-red-300"
            }`}
          >
            {msg.ok ? (
              <Save className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            {msg.text}
          </div>
        )}
        <Button
          onClick={save}
          disabled={busy}
          className="gradient-button text-white ml-auto"
        >
          {busy ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Configuration
            </>
          )}
        </Button>
      </div>
    </div>
  );
}