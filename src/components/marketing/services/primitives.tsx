"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import s from "./services.module.css";

export function Reveal({
  children, delay = 0, className,
}: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setShown(true); return; }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) { setShown(true); io.disconnect(); }
      },
      { threshold: 0.1, rootMargin: "0px 0px -48px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={cn(s.reveal, shown && s.revealIn, className)} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export function useAnimatedNumber(target: number, duration = 520) {
  const [display, setDisplay] = useState(target);
  const fromRef = useRef(target);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const from = fromRef.current;
    if (from === target) return;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = from + (target - from) * eased;
      fromRef.current = v;
      setDisplay(v);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
      else { fromRef.current = target; setDisplay(target); rafRef.current = null; }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current); };
  }, [target, duration]);

  return display;
}

export function AnimatedMoney({ value, format, className }: { value: number; format: (n: number) => string; className?: string }) {
  const v = useAnimatedNumber(value);
  return <span className={className}>{format(v)}</span>;
}

export function SectionHead({
  eyebrow, title, accent, copy, align = "center",
}: { eyebrow: string; title: string; accent: string; copy?: string; align?: "center" | "left" }) {
  return (
    <div className={cn("max-w-2xl", align === "center" ? "mx-auto text-center" : "text-left")}>
      <div className={cn("mb-4 flex items-center gap-3", align === "center" && "justify-center")}>
        <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#a88bfa]" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#a99fc7]">{eyebrow}</span>
        <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#a88bfa]" />
      </div>
      <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
        {title} <span className={s.gradientText}>{accent}</span>
      </h2>
      {copy && <p className="mt-4 text-[15px] leading-relaxed text-[#a99fc7]">{copy}</p>}
    </div>
  );
}

export function Switch({
  checked, onChange, label,
}: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(s.switch, checked && s.switchOn, s.focus)}
    >
      <span className={cn(s.knob, checked && s.knobOn)} />
    </button>
  );
}

export function Stepper({
  value, min, max, onChange, label, unit,
}: { value: number; min: number; max: number; onChange: (v: number) => void; label: string; unit: string }) {
  const dec = () => onChange(Math.max(min, value - 1));
  const inc = () => onChange(Math.min(max, value + 1));
  return (
    <div className="flex items-center gap-2">
      <button
        type="button" onClick={dec} disabled={value <= min} aria-label={`Decrease ${label}`}
        className={cn("flex h-9 w-9 items-center justify-center rounded-lg border border-[#a88bfa2b] bg-[#0a0714] text-[#f4f1ff] transition hover:border-[#ec4899] hover:text-[#ec4899] disabled:opacity-35 disabled:hover:border-[#a88bfa2b] disabled:hover:text-[#f4f1ff]", s.focus)}
      >
        <Minus className="h-4 w-4" />
      </button>
      <div className="min-w-[86px] rounded-lg border border-[#a88bfa2b] bg-[#0a0714] px-3 py-1.5 text-center">
        <div className="text-lg font-bold leading-none tabular-nums text-[#f4f1ff]">{value}</div>
        <div className="mt-0.5 text-[10px] uppercase tracking-wider text-[#6f6690]">{unit}</div>
      </div>
      <button
        type="button" onClick={inc} disabled={value >= max} aria-label={`Increase ${label}`}
        className={cn("flex h-9 w-9 items-center justify-center rounded-lg border border-[#a88bfa2b] bg-[#0a0714] text-[#f4f1ff] transition hover:border-[#6366f1] hover:text-[#818cf8] disabled:opacity-35 disabled:hover:border-[#a88bfa2b] disabled:hover:text-[#f4f1ff]", s.focus)}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a99fc7]">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-[#6f6690]">{hint}</span>}
    </label>
  );
}

export const inputCls =
  "w-full rounded-xl border border-[#a88bfa2b] bg-[#0a0714] px-3.5 py-2.5 text-sm text-[#f4f1ff] placeholder:text-[#5d5480] transition focus:border-[#6366f1] focus:outline-none focus:ring-2 focus:ring-[#6366f133]";

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch { return false; }
  }
}

export function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}