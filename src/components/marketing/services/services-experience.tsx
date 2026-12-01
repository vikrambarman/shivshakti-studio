"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Search, Check, ArrowRight, RotateCcw, Copy, Download, Send, Loader2, X,
  Clock, ShieldCheck, Layers, Globe, Smartphone, TrendingUp, ArrowUpDown,
  CheckCircle2, Sparkles, IndianRupee, Gauge,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { submitLeadAction } from "@/server/actions/leads";
import {
  estimate, estimateRef, estimateToText, inr, compact, appBase, comboBase, defaultConfig, getIcon,
  type RateCard, type Config, type SolutionType, type Estimate,
} from "@/lib/pricing";
import { Reveal, AnimatedMoney, SectionHead, Switch, Stepper, Field, inputCls, copyText, downloadText } from "./primitives";
import s from "./services.module.css";

const TYPE_ICON: Record<SolutionType, typeof Globe> = { website: Globe, app: Smartphone, combo: Layers };
type SortKey = "name" | "website" | "app" | "combo";

export function ServicesExperience({ rateCard: rc }: { rateCard: RateCard }) {
  const [cfg, setCfg] = useState<Config>(() => defaultConfig(rc));
  const [query, setQuery] = useState("");
  const [matrixQuery, setMatrixQuery] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "website", dir: 1 });
  const [copied, setCopied] = useState(false);
  const [modal, setModal] = useState(false);
  const configRef = useRef<HTMLDivElement>(null);

  const e = useMemo(() => estimate(rc, cfg), [rc, cfg]);
  const ref = useMemo(() => estimateRef(cfg), [cfg]);
  const text = useMemo(() => estimateToText(rc, cfg, e), [rc, cfg, e]);

  const patch = useCallback((p: Partial<Config>) => setCfg((c) => ({ ...c, ...p })), []);
  const pickIndustry = useCallback((id: string, scroll = false) => {
    const ind = rc.industries.find((i) => i.id === id);
    setCfg((c) => ({ ...c, industryId: id, pages: ind ? Math.max(ind.includedPages, Math.min(c.pages, 48)) : c.pages }));
    if (scroll) configRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [rc.industries]);

  const toggleAddon = useCallback((id: string) => setCfg((c) => ({ ...c, addonIds: c.addonIds.includes(id) ? c.addonIds.filter((a) => a !== id) : [...c.addonIds, id] })), []);
  const reset = useCallback(() => { setCfg(defaultConfig(rc)); setQuery(""); }, [rc]);

  const doCopy = useCallback(async () => { if (await copyText(text)) { setCopied(true); window.setTimeout(() => setCopied(false), 2000); } }, [text]);

  const filteredIndustries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rc.industries;
    return rc.industries.filter((i) => i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q) || i.modules.some((m) => m.toLowerCase().includes(q)));
  }, [query, rc.industries]);

  const matrixRows = useMemo(() => {
    const q = matrixQuery.trim().toLowerCase();
    const rows = rc.industries
      .filter((i) => !q || i.name.toLowerCase().includes(q) || i.shortName.toLowerCase().includes(q))
      .map((i) => ({ i, website: i.websiteBase, app: appBase(i.websiteBase, rc.appFactor), combo: comboBase(i.websiteBase, rc.appFactor, rc.comboFactor) }));
    rows.sort((a, b) => sort.key === "name" ? a.i.name.localeCompare(b.i.name) * sort.dir : (a[sort.key] - b[sort.key]) * sort.dir);
    return rows;
  }, [matrixQuery, sort, rc]);

  const toggleSort = (key: SortKey) => setSort((p) => (p.key === key ? { key, dir: p.dir === 1 ? -1 : 1 } : { key, dir: 1 }));

  return (
    <div style={{ position: "relative", background: "#08060f", color: "#f4f1ff", isolation: "isolate", overflow: "hidden" }}>
      {/* Aurora backgrounds */}
      <div style={{
        position: "absolute",
        top: "-140px",
        left: "-100px",
        width: "520px",
        height: "520px",
        borderRadius: "999px",
        filter: "blur(90px)",
        background: "rgba(99,102,241,.42)",
        pointerEvents: "none",
        zIndex: -1,
      }} />
      <div style={{
        position: "absolute",
        top: "380px",
        right: "-160px",
        width: "560px",
        height: "560px",
        borderRadius: "999px",
        filter: "blur(90px)",
        background: "rgba(236,72,153,.28)",
        pointerEvents: "none",
        zIndex: -1,
        animation: "drift 22s ease-in-out infinite alternate",
      }} />
      <style>{`
        @keyframes drift {
          0% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(34px, -26px, 0) scale(1.12); }
          100% { transform: translate3d(-24px, 22px, 0) scale(0.96); }
        }
      `}</style>

      {/* HERO */}
      <section className="relative mx-auto max-w-7xl px-4 pb-14 pt-16 sm:px-6 sm:pt-24 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#a88bfa3d] bg-[#150f28cc] px-3.5 py-1.5 text-[12px] text-[#c4b5fd]">
              <Sparkles className="h-3.5 w-3.5" /> {rc.industries.length} industries · 3 solution types · live pricing
            </div>
            {/* ✅ Mobile-responsive heading */}
            <h1 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              {rc.hero.headline}<br />
              <span className={s.gradientText}>{rc.hero.highlight}</span><br />
              {rc.hero.tail}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#a99fc7] sm:text-[16px]">
              {rc.hero.sub || "Pick your category, choose website, app or both, and watch a real estimate build itself — from our actual rate card."}
            </p>
            {/* ✅ Mobile-friendly buttons */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="#configure" className={cn(s.cta, s.focus, "inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-semibold sm:w-auto")}>
                Configure your build <ArrowRight className="h-4 w-4" />
              </a>
              <a href="#rates" className={cn(s.focus, "inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#a88bfa3d] px-6 text-[15px] font-medium transition hover:border-[#a88bfa80] hover:bg-[#150f28] sm:w-auto")}>
                <IndianRupee className="h-4 w-4" /> Full rate card
              </a>
            </div>
            {/* ✅ Mobile-friendly trust badges */}
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-7">
              {["Fixed-price written proposal", "You own the source code", "Ambikapur-based team"].map((t) => (
                <span key={t} className="inline-flex items-center gap-2 text-[13px] text-[#a99fc7]">
                  <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-[#2dd4bf]" /> {t}
                </span>
              ))}
            </div>
          </Reveal>

          <Reveal delay={140}>
            <div className={cn(s.panel, "relative overflow-hidden p-6")}>
              <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#ec489940] blur-3xl" />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6f6690]">Live estimate</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2dd4bf1f] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5eead4]">
                    <span className={cn(s.pulse, "h-1.5 w-1.5 rounded-full bg-[#2dd4bf]")} /> calculating
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <AnimatedMoney value={e.total} format={inr} className="text-4xl font-bold tabular-nums tracking-tight sm:text-5xl" />
                  <span className="text-xs text-[#6f6690]">incl. GST</span>
                </div>
                <p className="mt-1.5 text-[13px] text-[#a99fc7]">{e.industry.name} · {e.solution.label} · {e.tier?.name}</p>
                <div className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-[#0a0714]">
                  {e.segments.map((seg) => <div key={seg.key} className={s.bar} style={{ width: `${(seg.value / e.total) * 100}%`, background: seg.color }} title={`${seg.label} — ${inr(seg.value)}`} />)}
                </div>
                <div className="mt-5 grid grid-cols-3 gap-2.5">
                  {[
                    { k: "Timeline", v: `${e.weeksLow}–${e.weeksHigh}w`, c: "#38bdf8" },
                    { k: "Modules", v: `${e.industry.modules.length}+`, c: "#a3e635" },
                    { k: "Care / mo", v: e.monthly ? compact(e.monthly) : "—", c: "#f59e0b" },
                  ].map((m) => (
                    <div key={m.k} className={cn(s.panelFlat, "px-3 py-2.5")}>
                      <div className="text-[10px] uppercase tracking-wider text-[#6f6690]">{m.k}</div>
                      <div className="mt-0.5 text-base font-bold tabular-nums" style={{ color: m.c }}>{m.v}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-5 space-y-1.5 border-t border-[#a88bfa26] pt-4">
                  {e.industry.modules.slice(0, 4).map((m) => (
                    <div key={m} className="flex items-center gap-2 text-[13px] text-[#c9c1e4]">
                      <Check className="h-3.5 w-3.5 flex-shrink-0 text-[#2dd4bf]" /> {m}
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-[11px] leading-relaxed text-[#6f6690]">Ref {ref} — adjust anything below and this number moves instantly.</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* MARQUEE */}
      <section className="relative border-y border-[#a88bfa26] bg-[#0a071499] py-4">
        <div className={cn(s.marqueeWrap, "overflow-hidden")}>
          <div className={s.marquee}>
            {[...rc.industries, ...rc.industries].map((i, idx) => {
              const Icon = getIcon(i.iconKey);
              return <span key={`${i.id}-${idx}`} className="mx-5 inline-flex items-center gap-2 whitespace-nowrap text-[13px] text-[#8b81ad]"><Icon className="h-4 w-4" style={{ color: i.accent }} /> {i.name}</span>;
            })}
          </div>
        </div>
      </section>

      {/* CONFIGURATOR */}
      <section id="configure" ref={configRef} className="relative scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <Reveal><SectionHead eyebrow="Step 1 — configure" title="Every control changes" accent="the price live" copy="Each toggle, slider and stepper feeds the same estimate you will receive in writing." /></Reveal>

          <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,1fr)_398px]">
            <div className="space-y-5">
              {/* Industry picker */}
              <Reveal>
                <div className={cn(s.panel, "p-5 sm:p-6")}>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-[15px] font-bold">Business category</h3>
                      <p className="text-[12px] text-[#6f6690]">Sets included modules and the base rate.</p>
                    </div>
                    <div className="relative w-full sm:w-64">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5d5480]" />
                      <input value={query} onChange={(ev) => setQuery(ev.target.value)} placeholder={`Search ${rc.industries.length} categories…`} aria-label="Search business categories" className={cn(inputCls, "pl-9")} />
                    </div>
                  </div>
                  <div className={cn(s.scroll, "mt-4 max-h-[268px] overflow-y-auto pr-2")}>
                    {filteredIndustries.length === 0 ? (
                      <p className="py-8 text-center text-[13px] text-[#6f6690]">No category matches "{query}".</p>
                    ) : (
                      /* ✅ Mobile: 2 columns on small screens */
                      <div className="grid gap-2.5 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
                        {filteredIndustries.map((i) => {
                          const Icon = getIcon(i.iconKey);
                          const on = cfg.industryId === i.id;
                          return (
                            <button key={i.id} type="button" onClick={() => pickIndustry(i.id)} aria-pressed={on}
                              className={cn(s.chip, s.focus, "rounded-xl border p-3 text-left", on ? "border-transparent bg-[#1d1536]" : "border-[#a88bfa26] bg-[#0f0b1e] hover:border-[#a88bfa59]")}
                              style={on ? { boxShadow: `0 0 0 1.5px ${i.accent}, 0 10px 28px -18px ${i.accent}` } : undefined}>
                              <div className="flex items-start gap-2.5">
                                <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg" style={{ background: `${i.accent}1f`, color: i.accent }}><Icon className="h-4 w-4" /></span>
                                <span className="min-w-0">
                                  <span className="block truncate text-[13px] font-semibold">{i.name}</span>
                                  <span className="mt-0.5 block text-[11px] tabular-nums text-[#6f6690]">from {inr(i.websiteBase)}</span>
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <div className="mt-4 rounded-xl border border-[#a88bfa26] bg-[#0a0714] p-4">
                    <p className="text-[13px] leading-relaxed text-[#a99fc7]">{e.industry.description}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {e.industry.modules.map((m) => <span key={m} className="rounded-full px-2.5 py-1 text-[11px] font-medium" style={{ background: `${e.industry.accent}1a`, color: e.industry.accent }}>{m}</span>)}
                    </div>
                  </div>
                </div>
              </Reveal>

              {/* Solution type */}
              <Reveal>
                <div className={cn(s.panel, "p-5 sm:p-6")}>
                  <h3 className="text-[15px] font-bold">What should we build?</h3>
                  {/* ✅ Mobile: Stack vertically, desktop: 3 columns */}
                  <div className="mt-4 grid gap-3 grid-cols-1 md:grid-cols-3">
                    {rc.solutions.map((sol) => {
                      const Icon = TYPE_ICON[sol.id];
                      const on = cfg.type === sol.id;
                      const price = estimate(rc, { ...cfg, type: sol.id }).total;
                      return (
                        <button key={sol.id} type="button" onClick={() => patch({ type: sol.id })} aria-pressed={on}
                          className={cn(s.tile, s.focus, "relative overflow-hidden rounded-xl border p-4 text-left", on ? "border-transparent bg-[#1d1536]" : "border-[#a88bfa26] bg-[#0f0b1e] hover:border-[#a88bfa59]")}
                          style={on ? { boxShadow: `0 0 0 1.5px ${sol.accent}, 0 14px 34px -20px ${sol.accent}` } : undefined}>
                          {sol.id === "combo" && <span className="absolute right-3 top-3 rounded-full bg-gradient-to-r from-[#f59e0b] to-[#ec4899] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">best value</span>}
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: `${sol.accent}24`, color: sol.accent }}><Icon className="h-5 w-5" /></span>
                          <div className="mt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6f6690]">{sol.kicker}</div>
                          <div className="text-[17px] font-bold">{sol.label}</div>
                          <p className="mt-1.5 text-[12px] leading-relaxed text-[#8b81ad]">{sol.copy}</p>
                          <div className="mt-3 border-t border-[#a88bfa26] pt-2.5">
                            <div className="text-[10px] uppercase tracking-wider text-[#6f6690]">your config</div>
                            <div className="text-lg font-bold tabular-nums" style={{ color: sol.accent }}>{inr(price)}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {cfg.type === "combo" && e.savings > 0 && (
                    <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-[#2dd4bf3d] bg-[#2dd4bf14] px-4 py-3 text-[13px] text-[#5eead4]">
                      <TrendingUp className="h-4 w-4 flex-shrink-0" /> Shared backend saves <strong className="tabular-nums">{inr(e.savings)}</strong> versus building separately ({inr(e.separateCost)}).
                    </div>
                  )}
                </div>
              </Reveal>

              {/* Tier + Scale + Pages */}
              <Reveal>
                <div className={cn(s.panel, "space-y-6 p-5 sm:p-6")}>
                  <div>
                    <h3 className="text-[15px] font-bold">Design tier</h3>
                    {/* ✅ Mobile: Stack, tablet+: 3 columns */}
                    <div className="mt-3 grid gap-2.5 grid-cols-1 sm:grid-cols-3">
                      {rc.tiers.map((t) => {
                        const on = cfg.tierId === t.id;
                        return (
                          <button key={t.id} type="button" onClick={() => patch({ tierId: t.id })} aria-pressed={on}
                            className={cn(s.chip, s.focus, "rounded-xl border p-3.5 text-left", on ? "border-transparent bg-[#1d1536]" : "border-[#a88bfa26] bg-[#0f0b1e] hover:border-[#a88bfa59]")}
                            style={on ? { boxShadow: `0 0 0 1.5px ${t.accent}` } : undefined}>
                            <div className="flex items-center justify-between">
                              <span className="text-[14px] font-bold" style={{ color: on ? t.accent : undefined }}>{t.name}</span>
                              <span className="text-[11px] tabular-nums text-[#6f6690]">×{t.multiplier}</span>
                            </div>
                            <p className="mt-1 text-[11.5px] leading-relaxed text-[#8b81ad]">{t.description}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-[#a88bfa26] pt-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[15px] font-bold">Business scale</h3>
                      <span className="rounded-full bg-[#6366f11f] px-2.5 py-1 text-[11px] font-semibold text-[#a5b4fc]">×{rc.scaleStops[cfg.scale]?.multiplier} complexity</span>
                    </div>
                    <input type="range" min={0} max={rc.scaleStops.length - 1} step={1} value={cfg.scale}
                      onChange={(ev) => patch({ scale: Number(ev.target.value) })} aria-label="Business scale"
                      className={cn(s.track, "mt-2")} style={{ ["--fill" as string]: `${(cfg.scale / (rc.scaleStops.length - 1)) * 100}%` }} />
                    <div className="flex flex-wrap justify-between gap-1">
                      {rc.scaleStops.map((st, i) => (
                        <button key={st.label} type="button" onClick={() => patch({ scale: i })}
                          className={cn(s.focus, "flex-1 rounded-md px-1 py-1 text-center text-[10.5px] leading-tight transition", i === cfg.scale ? "font-bold text-[#f4f1ff]" : "text-[#6f6690] hover:text-[#a99fc7]")}>
                          {st.label}
                        </button>
                      ))}
                    </div>
                    <p className="mt-1 text-[12px] text-[#8b81ad]">{rc.scaleStops[cfg.scale]?.copy}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#a88bfa26] pt-5">
                    <div>
                      <h3 className="text-[15px] font-bold">{cfg.type === "website" ? "Pages" : cfg.type === "app" ? "App screens" : "Pages + screens"}</h3>
                      <p className="text-[12px] text-[#6f6690]">{e.industry.includedPages} included · each extra {inr(e.solution.perPage)}{e.extraPages > 0 && <> · <span className="text-[#38bdf8]">+{inr(e.pagesCost)}</span></>}</p>
                    </div>
                    <Stepper value={cfg.pages} min={e.industry.includedPages} max={48} onChange={(v) => patch({ pages: v })} label="page count" unit={cfg.type === "website" ? "pages" : "screens"} />
                  </div>
                </div>
              </Reveal>

              {/* Addons */}
              <Reveal>
                <div className={cn(s.panel, "p-5 sm:p-6")}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-[15px] font-bold">Add-ons</h3>
                      <p className="text-[12px] text-[#6f6690]">Toggle what you need — priced for your solution type.</p>
                    </div>
                    <span className="rounded-full bg-[#2dd4bf1a] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[#5eead4]">{cfg.addonIds.length} selected · {inr(e.addonsCost)}</span>
                  </div>
                  {/* ✅ Mobile: 1 column, tablet+: 2 columns */}
                  <div className="mt-4 grid gap-2.5 grid-cols-1 sm:grid-cols-2">
                    {rc.addons.map((a) => {
                      const Icon = getIcon(a.iconKey);
                      const on = cfg.addonIds.includes(a.id);
                      return (
                        <div key={a.id} className={cn("flex items-center gap-3 rounded-xl border p-3.5 transition", on ? "border-transparent bg-[#1d1536]" : "border-[#a88bfa26] bg-[#0f0b1e]")}
                          style={on ? { boxShadow: `0 0 0 1.5px ${a.accent}80` } : undefined}>
                          <span className="flex h-9 w-9 flex-none items-center justify-center rounded-lg" style={{ background: `${a.accent}1f`, color: a.accent }}><Icon className="h-4 w-4" /></span>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[13px] font-semibold">{a.name}</div>
                            <div className="truncate text-[11px] text-[#6f6690]">{a.description}</div>
                            <div className="mt-0.5 text-[12px] font-bold tabular-nums" style={{ color: a.accent }}>+{inr(a.price[cfg.type])}</div>
                          </div>
                          <Switch checked={on} onChange={() => toggleAddon(a.id)} label={a.name} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Reveal>

              {/* Delivery + Care */}
              <Reveal>
                <div className={cn(s.panel, "grid gap-6 p-5 sm:p-6 grid-cols-1 md:grid-cols-2")}>
                  <div>
                    <h3 className="text-[15px] font-bold">Delivery speed</h3>
                    <div className="mt-3 flex rounded-xl border border-[#a88bfa26] bg-[#0a0714] p-1">
                      {[{ v: false, label: "Standard", sub: `${e.weeksLow}–${e.weeksHigh} weeks` }, { v: true, label: "Priority", sub: `+${Math.round(rc.rushUplift * 100)}% fee` }].map((o) => {
                        const on = cfg.rush === o.v;
                        return (
                          <button key={o.label} type="button" onClick={() => patch({ rush: o.v })} aria-pressed={on}
                            className={cn(s.focus, "flex-1 rounded-lg px-3 py-2 text-center transition", on ? "bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white" : "text-[#a99fc7] hover:text-[#f4f1ff]")}>
                            <span className="block text-[13px] font-semibold">{o.label}</span>
                            <span className={cn("block text-[10.5px]", on ? "text-white/80" : "text-[#6f6690]")}>{o.sub}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold">Care plan</h3>
                    <div className="mt-3 space-y-2">
                      {rc.plans.map((m) => {
                        const on = cfg.planId === m.id;
                        return (
                          <button key={m.id} type="button" onClick={() => patch({ planId: on ? "" : m.id })} aria-pressed={on}
                            className={cn(s.focus, "flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition", on ? "border-[#f59e0b80] bg-[#f59e0b14]" : "border-[#a88bfa26] bg-[#0f0b1e] hover:border-[#a88bfa59]")}>
                            <span className={cn("h-2 w-2 flex-none rounded-full", on ? "bg-[#f59e0b]" : "bg-[#3d3459]")} />
                            <span className="min-w-0 flex-1"><span className="block text-[13px] font-semibold">{m.name}</span><span className="block truncate text-[11px] text-[#6f6690]">{m.description}</span></span>
                            <span className="flex-none text-[12px] font-bold tabular-nums text-[#fbbf24]">{m.monthly ? `${inr(m.monthly)}/mo` : "—"}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <button type="button" onClick={reset} className={cn(s.focus, "inline-flex items-center gap-2 rounded-xl border border-[#a88bfa26] px-4 py-2 text-[13px] text-[#a99fc7] transition hover:border-[#fb718580] hover:text-[#fb7185]")}>
                      <RotateCcw className="h-3.5 w-3.5" /> Reset configuration
                    </button>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* ✅ QUOTE RAIL: Hidden on mobile (mobile bar shows key info) */}
            <div className="hidden lg:block lg:relative">
              <div className="lg:sticky lg:top-24">
                <Reveal delay={80}>
                  <QuotePanel e={e} cfg={cfg} rc={rc} reference={ref} copied={copied} onCopy={doCopy} onDownload={() => downloadText(`${ref}-estimate.txt`, text)} onEnquire={() => setModal(true)} />
                </Reveal>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RATE CARD TABLE */}
      <section id="rates" className="relative scroll-mt-24 border-y border-[#a88bfa26] bg-[#0a071499] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <Reveal><SectionHead eyebrow="Step 2 — compare" title="The whole rate card," accent="nothing hidden" copy="Starting prices per category. Sort any column, then click a row to load it into the configurator." /></Reveal>
          <Reveal delay={80}>
            <div className={cn(s.panel, "mt-10 overflow-hidden")}>
              <div className="flex flex-col gap-3 border-b border-[#a88bfa26] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5d5480]" />
                  <input value={matrixQuery} onChange={(ev) => setMatrixQuery(ev.target.value)} placeholder="Filter categories…" aria-label="Filter rate card" className={cn(inputCls, "pl-9")} />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {([["name", "A–Z"], ["website", "Website"], ["app", "App"], ["combo", "Combo"]] as [SortKey, string][]).map(([k, label]) => (
                    <button key={k} type="button" onClick={() => toggleSort(k)}
                      className={cn(s.focus, "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-medium transition", sort.key === k ? "border-[#6366f1] bg-[#6366f11f] text-[#a5b4fc]" : "border-[#a88bfa26] text-[#a99fc7] hover:border-[#a88bfa59]")}>
                      {label}<ArrowUpDown className={cn("h-3 w-3 transition", sort.key === k && sort.dir === -1 && "rotate-180")} />
                    </button>
                  ))}
                </div>
              </div>
              {/* ✅ Mobile: Horizontal scroll with visual hint */}
              <div className={cn(s.scroll, "max-h-[560px] overflow-auto")}>
                <div className="min-w-[640px]">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 z-10 bg-[#150f28] text-[11px] uppercase tracking-wider text-[#8b81ad]">
                      <tr>
                        <th className="px-5 py-3 text-left font-semibold">Category</th>
                        <th className="px-5 py-3 text-right font-semibold text-[#a5b4fc]">Website</th>
                        <th className="px-5 py-3 text-right font-semibold text-[#f9a8d4]">Mobile app</th>
                        <th className="px-5 py-3 text-right font-semibold text-[#5eead4]">Website + app</th>
                        <th className="px-5 py-3 text-right font-semibold">Load</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#a88bfa1a]">
                      {matrixRows.map(({ i, website, app, combo }) => (
                        <tr key={i.id} className={cn(s.row, "cursor-pointer hover:bg-[#1d1536]", cfg.industryId === i.id && "bg-[#1d153699]")} onClick={() => pickIndustry(i.id, true)}>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg" style={{ background: `${i.accent}1f`, color: i.accent }}>
                                {(() => { const Icon = getIcon(i.iconKey); return <Icon className="h-4 w-4" />; })()}
                              </span>
                              <span>
                                <span className="block font-semibold">{i.name}</span>
                                <span className="block text-[11px] text-[#6f6690]">{i.includedPages} pages · {i.modules.length} modules</span>
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-right font-medium tabular-nums text-[#c9c1e4]">{inr(website)}</td>
                          <td className="px-5 py-3.5 text-right font-medium tabular-nums text-[#c9c1e4]">{inr(app)}</td>
                          <td className="px-5 py-3.5 text-right font-bold tabular-nums text-[#5eead4]">{inr(combo)}</td>
                          <td className="px-5 py-3.5 text-right"><span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#a5b4fc]">Use <ArrowRight className="h-3 w-3" /></span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="border-t border-[#a88bfa26] bg-[#0a0714] px-5 py-3.5 text-[11.5px] leading-relaxed text-[#6f6690]">
                Starting rates, exclusive of GST. Final price is fixed in a written proposal after a free discovery call.
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ASSURANCES */}
      <section className="relative px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* ✅ Mobile: 1 column, tablet: 2, desktop: 4 */}
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: ShieldCheck, t: "Fixed scope, fixed price", c: "The proposal number does not move unless you change the scope.", a: "#2dd4bf" },
              { icon: IndianRupee, t: "Transparent line items", c: "Every module, add-on and tax line is itemised.", a: "#f59e0b" },
              { icon: Gauge, t: "Built to be fast", c: "Server-rendered pages and sub-two-second loads on Indian mobile.", a: "#38bdf8" },
              { icon: Clock, t: "Milestone visibility", c: "Your portal shows progress, documents, invoices and receipts.", a: "#ec4899" },
            ].map((k, i) => (
              <Reveal key={k.t} delay={i * 70}>
                <div className={cn(s.panel, s.tile, "h-full p-5")}>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ background: `${k.a}1f`, color: k.a }}><k.icon className="h-5 w-5" /></span>
                  <h3 className="mt-4 text-[15px] font-bold">{k.t}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#8b81ad]">{k.c}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="relative px-4 pb-24 sm:px-6 lg:px-8 lg:pb-20">
        <div className="mx-auto max-w-5xl">
          <Reveal>
            <div className={cn(s.panel, "relative overflow-hidden p-8 text-center sm:p-12")}>
              <div className="absolute -left-20 -top-20 h-56 w-56 rounded-full bg-[#6366f140] blur-3xl" />
              <div className="absolute -bottom-24 -right-16 h-56 w-56 rounded-full bg-[#ec489940] blur-3xl" />
              <div className="relative">
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Your estimate is <span className={s.gradientText}>{inr(e.total)}</span></h2>
                <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-[#a99fc7]">Send this exact configuration to us. We will reply with a fixed-price proposal, usually within one working day.</p>
                {/* ✅ Mobile: Stack buttons */}
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
                  <button type="button" onClick={() => setModal(true)} className={cn(s.cta, s.focus, "inline-flex h-12 items-center justify-center gap-2 rounded-xl px-7 text-[15px] font-semibold sm:w-auto")}>
                    <Send className="h-4 w-4" /> Send this configuration
                  </button>
                  <Link href="/contact" className={cn(s.focus, "inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#a88bfa3d] px-7 text-[15px] font-medium transition hover:border-[#a88bfa80] hover:bg-[#150f28] sm:w-auto")}>
                    Talk to us first <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <p className="mt-6 text-[11.5px] text-[#6f6690]">Free consultation · No obligation · Ref {ref}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* MOBILE BAR */}
      <div className={cn(s.mobileBar, "lg:hidden")}>
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="min-w-0 flex-1">
            <div className="truncate text-[10.5px] uppercase tracking-wider text-[#6f6690]">{e.industry.shortName} · {e.solution.label}</div>
            <AnimatedMoney value={e.total} format={inr} className="block text-xl font-bold tabular-nums leading-tight" />
          </div>
          <button type="button" onClick={doCopy} aria-label="Copy estimate" className={cn(s.focus, "flex h-11 w-11 flex-none items-center justify-center rounded-xl border border-[#a88bfa3d] text-[#a99fc7]")}>
            {copied ? <Check className="h-4 w-4 text-[#2dd4bf]" /> : <Copy className="h-4 w-4" />}
          </button>
          <button type="button" onClick={() => setModal(true)} className={cn(s.cta, s.focus, "flex h-11 flex-none items-center gap-1.5 rounded-xl px-5 text-[14px] font-semibold")}>
            Get quote <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="h-20 lg:hidden" />

      {modal && <InquiryModal cfg={cfg} e={e} reference={ref} text={text} onClose={() => setModal(false)} />}
    </div>
  );
}

/* QUOTE PANEL */
function QuotePanel({ e, cfg, rc, reference, copied, onCopy, onDownload, onEnquire }: {
  e: Estimate; cfg: Config; rc: RateCard; reference: string; copied: boolean;
  onCopy: () => void; onDownload: () => void; onEnquire: () => void;
}) {
  return (
    <div className={cn(s.panel, "overflow-hidden")}>
      <div className="relative border-b border-[#a88bfa26] p-5">
        <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[#6366f133] blur-2xl" />
        <div className="relative">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6f6690]">Your estimate</span>
            <span className="rounded-full bg-[#150f28] px-2 py-0.5 font-mono text-[10px] text-[#8b81ad]">{reference}</span>
          </div>
          <div className="mt-3"><AnimatedMoney value={e.total} format={inr} className="text-[2.4rem] font-bold leading-none tabular-nums tracking-tight" /></div>
          <p className="mt-1.5 text-[12px] text-[#6f6690]">{inr(e.subtotal)} + {inr(e.gst)} GST · one-time</p>
          <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-[#0a0714]">
            {e.segments.map((seg) => <div key={seg.key} className={s.bar} style={{ width: `${(seg.value / e.total) * 100}%`, background: seg.color }} />)}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5">
            {e.segments.map((seg) => (
              <div key={seg.key} className="flex items-center gap-1.5 text-[10.5px]">
                <span className="h-2 w-2 flex-none rounded-sm" style={{ background: seg.color }} />
                <span className="min-w-0 flex-1 truncate text-[#8b81ad]">{seg.label}</span>
                <span className="flex-none tabular-nums text-[#c9c1e4]">{compact(seg.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={cn(s.scroll, "max-h-[248px] overflow-y-auto px-5 py-4")}>
        <div className="space-y-2 text-[13px]">
          <Line label={`${e.solution.label} base`} sub={`${e.industry.includedPages} pages · ${e.industry.modules.length} modules`} value={e.base} />
          {e.uplift > 0 && <Line label={e.tier?.name ?? "Design"} sub={rc.scaleStops[cfg.scale]?.label} value={e.uplift} />}
          {e.pagesCost > 0 && <Line label={`Extra ${cfg.type === "website" ? "pages" : "screens"}`} sub={`${e.extraPages} × ${inr(e.solution.perPage)}`} value={e.pagesCost} />}
          {e.addonLines.map((a) => <Line key={a.id} label={a.name} value={a.value} dot={a.color} />)}
          {e.rushFee > 0 && <Line label="Priority delivery" sub="~30% faster" value={e.rushFee} dot="#f59e0b" />}
          <div className="!mt-3 border-t border-[#a88bfa26] pt-2.5"><Line label="GST" sub={`${Math.round(rc.gstRate * 100)}%`} value={e.gst} dot="#94a3b8" /></div>
        </div>
      </div>

      <div className="space-y-3 border-t border-[#a88bfa26] bg-[#0a0714] p-5">
        <div className="grid grid-cols-2 gap-2.5">
          <div className={cn(s.panelFlat, "px-3 py-2.5")}><div className="text-[10px] uppercase tracking-wider text-[#6f6690]">Timeline</div><div className="mt-0.5 text-[15px] font-bold text-[#38bdf8]">{e.weeksLow}–{e.weeksHigh} weeks</div></div>
          <div className={cn(s.panelFlat, "px-3 py-2.5")}><div className="text-[10px] uppercase tracking-wider text-[#6f6690]">{e.plan?.name ?? "Care"}</div><div className="mt-0.5 text-[15px] font-bold text-[#fbbf24]">{e.monthly ? `${inr(e.monthly)}/mo` : "Not added"}</div></div>
        </div>
        <button type="button" onClick={onEnquire} className={cn(s.cta, s.focus, "flex h-12 w-full items-center justify-center gap-2 rounded-xl text-[15px] font-semibold")}><Send className="h-4 w-4" /> Send this configuration</button>
        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" onClick={onCopy} className={cn(s.focus, "flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#a88bfa3d] text-[13px] font-medium text-[#c9c1e4] transition hover:border-[#a88bfa80] hover:bg-[#150f28]")}>
            {copied ? <><Check className="h-3.5 w-3.5 text-[#2dd4bf]" /> Copied</> : <><Copy className="h-3.5 w-3.5" /> Copy</>}
          </button>
          <button type="button" onClick={onDownload} className={cn(s.focus, "flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#a88bfa3d] text-[13px] font-medium text-[#c9c1e4] transition hover:border-[#a88bfa80] hover:bg-[#150f28]")}><Download className="h-3.5 w-3.5" /> .txt</button>
        </div>
        <p className="text-[10.5px] leading-relaxed text-[#6f6690]">Indicative estimate from the live rate card. A fixed price is confirmed in writing after a free discovery call.</p>
      </div>
    </div>
  );
}

function Line({ label, sub, value, dot }: { label: string; sub?: string; value: number; dot?: string }) {
  return (
    <div className="flex items-start gap-2">
      {dot && <span className="mt-1.5 h-2 w-2 flex-none rounded-sm" style={{ background: dot }} />}
      <span className="min-w-0 flex-1"><span className="block truncate text-[#c9c1e4]">{label}</span>{sub && <span className="block truncate text-[11px] text-[#6f6690]">{sub}</span>}</span>
      <span className="flex-none font-medium tabular-nums text-[#f4f1ff]">{inr(value)}</span>
    </div>
  );
}

/* INQUIRY MODAL */
function InquiryModal({ cfg, e, reference, text, onClose }: { cfg: Config; e: Estimate; reference: string; text: string; onClose: () => void }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", companyName: "", notes: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const firstRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    firstRef.current?.focus();
    const onKey = (ev: KeyboardEvent) => { if (ev.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [onClose]);

  const set = (k: keyof typeof form) => (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: ev.target.value }));

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setErr(null);
    if (form.name.trim().length < 2) return setErr("Please enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) return setErr("Please enter a valid email address.");
    if (form.phone.replace(/\D/g, "").length < 10) return setErr("Please enter a 10-digit phone number.");
    setBusy(true);
    const message = [form.notes.trim() ? `CLIENT NOTES\n${form.notes.trim()}\n` : "", text].filter(Boolean).join("\n");
    const res = await submitLeadAction({ name: form.name.trim(), email: form.email.trim().toLowerCase(), phone: form.phone.trim(), companyName: form.companyName.trim() || undefined, message, source: `services-configurator:${reference}` });
    setBusy(false);
    if (res.success) setDone(true); else setErr(res.error);
  }

  return (
    <div className={s.backdrop} onClick={onClose} role="presentation">
      <div className="flex min-h-full items-end justify-center p-0 sm:items-center sm:p-6">
        <div role="dialog" aria-modal="true" aria-label="Send configuration" onClick={(ev) => ev.stopPropagation()}
          className={cn(s.modal, s.panel, s.scroll, "max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-b-none rounded-t-2xl sm:rounded-2xl")}>
          {done ? (
            <div className="p-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#2dd4bf1f]"><CheckCircle2 className="h-8 w-8 text-[#2dd4bf]" /></div>
              <h3 className="mt-5 text-2xl font-bold">Configuration sent</h3>
              <p className="mt-3 text-[14px] leading-relaxed text-[#a99fc7]">Reference <span className="font-mono text-[#5eead4]">{reference}</span> is with our team. We will reply with a fixed-price proposal within one working day.</p>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <button type="button" onClick={() => downloadText(`${reference}-estimate.txt`, text)} className={cn(s.focus, "flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[#a88bfa3d] text-[14px] font-medium transition hover:bg-[#150f28]")}><Download className="h-4 w-4" /> Keep a copy</button>
                <button type="button" onClick={onClose} className={cn(s.cta, s.focus, "h-11 flex-1 rounded-xl text-[14px] font-semibold")}>Done</button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit}>
              <div className="flex items-start justify-between gap-4 border-b border-[#a88bfa26] p-5">
                <div><h3 className="text-lg font-bold">Send this configuration</h3><p className="mt-0.5 text-[12px] text-[#6f6690]">{e.industry.name} · {e.solution.label} · <span className="tabular-nums text-[#5eead4]">{inr(e.total)}</span> · {reference}</p></div>
                <button type="button" onClick={onClose} aria-label="Close" className={cn(s.focus, "flex h-9 w-9 flex-none items-center justify-center rounded-lg border border-[#a88bfa26] text-[#a99fc7] transition hover:border-[#fb718580] hover:text-[#fb7185]")}><X className="h-4 w-4" /></button>
              </div>
              <div className="space-y-4 p-5">
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                  <Field label="Your name"><input ref={firstRef} value={form.name} onChange={set("name")} className={inputCls} placeholder="Vikram Sharma" autoComplete="name" /></Field>
                  <Field label="Business name" hint="Optional"><input value={form.companyName} onChange={set("companyName")} className={inputCls} placeholder="Sharma Academy" autoComplete="organization" /></Field>
                </div>
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                  <Field label="Email"><input value={form.email} onChange={set("email")} type="email" className={inputCls} placeholder="you@business.in" autoComplete="email" /></Field>
                  <Field label="Phone"><input value={form.phone} onChange={set("phone")} type="tel" className={inputCls} placeholder="98765 43210" autoComplete="tel" /></Field>
                </div>
                <Field label="Anything specific?" hint="Optional"><textarea value={form.notes} onChange={set("notes")} rows={3} className={cn(inputCls, "resize-none")} placeholder="e.g. We need fee receipts in Hindi." /></Field>
                {err && <div className="rounded-xl border border-[#fb718580] bg-[#fb718514] px-4 py-3 text-[13px] text-[#fda4af]">{err}</div>}
                <button type="submit" disabled={busy} className={cn(s.cta, s.focus, "flex h-12 w-full items-center justify-center gap-2 rounded-xl text-[15px] font-semibold")}>
                  {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : <><Send className="h-4 w-4" /> Send configuration</>}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}