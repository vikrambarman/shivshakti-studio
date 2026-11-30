import {
  Scissors, ChefHat, Smartphone, Package, Shirt, GraduationCap, BookOpen,
  Heart, Hotel, UtensilsCrossed, Dumbbell, Stethoscope, Building2, Truck,
  HeartHandshake, UserRound, Camera, Store, CreditCard, LayoutDashboard,
  CalendarCheck, Search, Languages, MessageCircle, Bell, BarChart3,
  Wrench, Zap, Database, Code2, type LucideIcon,
} from "lucide-react";

/* ── icon registry (DB stores a key, resolved to a component on demand) ── */
export const ICONS: Record<string, LucideIcon> = {
  scissors: Scissors, chef: ChefHat, phone: Smartphone, package: Package,
  shirt: Shirt, grad: GraduationCap, book: BookOpen, heart: Heart,
  hotel: Hotel, food: UtensilsCrossed, gym: Dumbbell, clinic: Stethoscope,
  building: Building2, truck: Truck, hand: HeartHandshake, user: UserRound,
  camera: Camera, store: Store, card: CreditCard, dashboard: LayoutDashboard,
  calendar: CalendarCheck, search: Search, globe: Languages, chat: MessageCircle,
  bell: Bell, chart: BarChart3, wrench: Wrench, zap: Zap, database: Database,
  code: Code2,
};
export const ICON_OPTIONS = Object.keys(ICONS);
export const getIcon = (key: string): LucideIcon => ICONS[key] ?? Package;

/* ── types (serializable — iconKey is a string, not a component) ── */
export type SolutionType = "website" | "app" | "combo";
export interface SolutionMeta { id: SolutionType; label: string; kicker: string; copy: string; weeks: number; perPage: number; accent: string }
export interface ScaleStop { label: string; copy: string; multiplier: number }
export interface Industry { id: string; slug: string; name: string; shortName: string; description: string; iconKey: string; accent: string; websiteBase: number; includedPages: number; modules: string[]; isActive: boolean; sortOrder: number }
export interface Addon { id: string; key: string; name: string; description: string; iconKey: string; accent: string; price: { website: number; app: number; combo: number }; defaultOn: boolean; isActive: boolean; sortOrder: number }
export interface Tier { id: string; key: string; name: string; description: string; multiplier: number; accent: string; isActive: boolean; sortOrder: number }
export interface Plan { id: string; key: string; name: string; description: string; monthly: number; isActive: boolean; sortOrder: number }

export interface RateCard {
  industries: Industry[];
  addons: Addon[];
  tiers: Tier[];
  plans: Plan[];
  solutions: SolutionMeta[];
  scaleStops: ScaleStop[];
  gstRate: number; appFactor: number; comboFactor: number; rushUplift: number;
  hero: { headline: string; highlight: string; tail: string; sub: string };
  process: { title: string; copy: string }[];
  faqs: { q: string; a: string }[];
}

/* ── defaults ── */
export const DEFAULT_SOLUTIONS: SolutionMeta[] = [
  { id: "website", label: "Website", kicker: "Browser-first", weeks: 3, perPage: 900, accent: "#6366F1", copy: "Responsive site with admin panel. Best when customers find you on Google and enquire from a browser." },
  { id: "app", label: "Mobile App", kicker: "Install & retain", weeks: 8, perPage: 2400, accent: "#EC4899", copy: "Android + iOS app with push notifications and login. Best for repeat bookings and member-based businesses." },
  { id: "combo", label: "Website + App", kicker: "One shared backend", weeks: 11, perPage: 2900, accent: "#2DD4BF", copy: "Both surfaces on a single database and admin. You pay for the backend once — roughly 22% less than building separately." },
];
export const DEFAULT_SCALE: ScaleStop[] = [
  { label: "Single outlet", copy: "One location, owner-run", multiplier: 1 },
  { label: "Small team", copy: "2–10 staff, one branch", multiplier: 1.12 },
  { label: "Growing", copy: "Departments or daily volume", multiplier: 1.28 },
  { label: "Multi-branch", copy: "2+ locations, shared data", multiplier: 1.5 },
  { label: "Enterprise", copy: "Roles, audits, integrations", multiplier: 1.8 },
];
export const DEFAULT_PROCESS = [
  { title: "Discovery call", copy: "30 minutes on your business, customers and what the software must actually do. Free, no obligation." },
  { title: "Written proposal", copy: "Fixed scope, module list, tech stack, milestone dates and the exact price. You approve before we write code." },
  { title: "Build in milestones", copy: "You watch progress in your own portal — every milestone, document and payment visible in one place." },
  { title: "Launch & handover", copy: "Deployment, source code, documentation and a live training session. Then Care plans keep it running." },
];
export const DEFAULT_FAQS = [
  { q: "Are these prices final?", a: "The configurator produces an indicative estimate from our live rate card. After a free discovery call we send a written proposal with a fixed price for a fixed scope." },
  { q: "Why is the combo cheaper?", a: "The database, admin panel, auth and business logic are built once and shared by both surfaces. You pay separately only for the two front-ends." },
  { q: "Do I own the code?", a: "Yes — completely. On final payment you receive the repository, database schema, deployment access and documentation." },
];

/* ── pricing engine (pure) ── */
export interface Config { industryId: string; type: SolutionType; tierId: string; scale: number; pages: number; addonIds: string[]; rush: boolean; planId: string }
export interface Segment { key: string; label: string; value: number; color: string }
export interface Estimate {
  industry: Industry; solution: SolutionMeta; tier: Tier; plan: Plan | null;
  base: number; uplift: number; extraPages: number; pagesCost: number;
  addonLines: { id: string; name: string; value: number; color: string }[];
  addonsCost: number; rushFee: number; subtotal: number; gst: number; total: number;
  monthly: number; weeksLow: number; weeksHigh: number; separateCost: number; savings: number;
  segments: Segment[];
}

const round999 = (n: number) => Math.max(999, Math.round(n / 1000) * 1000 - 1);
export const appBase = (web: number, f: number) => round999(web * f);
export const comboBase = (web: number, af: number, cf: number) => round999((web + appBase(web, af)) * cf);
export function baseFor(rc: RateCard, ind: Industry, type: SolutionType) {
  if (type === "website") return ind.websiteBase;
  if (type === "app") return appBase(ind.websiteBase, rc.appFactor);
  return comboBase(ind.websiteBase, rc.appFactor, rc.comboFactor);
}

export function estimate(rc: RateCard, cfg: Config): Estimate {
  const industry = rc.industries.find((i) => i.id === cfg.industryId) ?? rc.industries[0];
  const solution = rc.solutions.find((s) => s.id === cfg.type) ?? rc.solutions[0];
  const tier = rc.tiers.find((t) => t.id === cfg.tierId) ?? rc.tiers[0];
  const scale = rc.scaleStops[Math.min(Math.max(cfg.scale, 0), rc.scaleStops.length - 1)];
  const plan = rc.plans.find((p) => p.id === cfg.planId) ?? null;

  const base = baseFor(rc, industry, cfg.type);
  const uplift = Math.round(base * scale.multiplier * (tier?.multiplier ?? 1)) - base;
  const extraPages = Math.max(0, cfg.pages - industry.includedPages);
  const pagesCost = extraPages * solution.perPage;

  const addonLines = rc.addons
    .filter((a) => cfg.addonIds.includes(a.id))
    .map((a) => ({ id: a.id, name: a.name, value: a.price[cfg.type], color: a.accent }));
  const addonsCost = addonLines.reduce((s, a) => s + a.value, 0);

  const preRush = base + uplift + pagesCost + addonsCost;
  const rushFee = cfg.rush ? Math.round(preRush * rc.rushUplift) : 0;
  const subtotal = preRush + rushFee;
  const gst = Math.round(subtotal * rc.gstRate);
  const total = subtotal + gst;

  let weeks = solution.weeks + extraPages * (cfg.type === "website" ? 0.15 : 0.3) + cfg.scale * 0.8 + addonLines.length * 0.25 + ((tier?.multiplier ?? 1) >= 1.6 ? 2 : (tier?.multiplier ?? 1) >= 1.2 ? 1 : 0);
  if (cfg.rush) weeks *= 0.7;
  const weeksLow = Math.max(2, Math.round(weeks));
  const weeksHigh = weeksLow + (cfg.type === "website" ? 1 : 2);

  const separateCost = industry.websiteBase + appBase(industry.websiteBase, rc.appFactor);
  const savings = cfg.type === "combo" ? Math.max(0, separateCost - base) : 0;

  const segments: Segment[] = [
    { key: "base", label: `${solution.label} build`, value: base, color: "#6366F1" },
    { key: "uplift", label: `${tier?.name ?? ""} · ${scale.label}`, value: uplift, color: "#EC4899" },
    { key: "pages", label: `${extraPages} extra ${cfg.type === "website" ? "pages" : "screens"}`, value: pagesCost, color: "#38BDF8" },
    { key: "addons", label: `${addonLines.length} add-ons`, value: addonsCost, color: "#2DD4BF" },
    { key: "rush", label: "Priority delivery", value: rushFee, color: "#F59E0B" },
    { key: "gst", label: `GST ${Math.round(rc.gstRate * 100)}%`, value: gst, color: "#94A3B8" },
  ].filter((s) => s.value > 0);

  return { industry, solution, tier, plan, base, uplift, extraPages, pagesCost, addonLines, addonsCost, rushFee, subtotal, gst, total, monthly: plan?.monthly ?? 0, weeksLow, weeksHigh, separateCost, savings, segments };
}

export function defaultConfig(rc: RateCard): Config {
  return {
    industryId: rc.industries[0]?.id ?? "",
    type: "combo",
    tierId: rc.tiers.find((t) => t.multiplier >= 1.2)?.id ?? rc.tiers[0]?.id ?? "",
    scale: 1,
    pages: rc.industries[0]?.includedPages ?? 6,
    addonIds: rc.addons.filter((a) => a.defaultOn).map((a) => a.id),
    rush: false,
    planId: rc.plans.find((p) => p.monthly > 0)?.id ?? "",
  };
}

export const inr = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Math.round(n));
export const compact = (n: number) => n >= 100000 ? `₹${(n / 100000).toFixed(n % 100000 === 0 ? 0 : 1)}L` : `₹${Math.round(n / 1000)}k`;

export function estimateRef(cfg: Config) {
  const s = JSON.stringify(cfg);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return `SS-${(h >>> 0).toString(36).toUpperCase().padStart(6, "0").slice(0, 6)}`;
}

export function estimateToText(rc: RateCard, cfg: Config, e: Estimate) {
  const scale = rc.scaleStops[cfg.scale];
  return [
    `SHIVSHAKTI STUDIO — SERVICE ESTIMATE`, `Reference: ${estimateRef(cfg)}`, ``,
    `Business category : ${e.industry.name}`, `Solution          : ${e.solution.label}`,
    `Design tier       : ${e.tier?.name ?? "—"}`, `Business scale    : ${scale?.label ?? "—"}`,
    `${cfg.type === "website" ? "Pages" : "Screens"}            : ${cfg.pages} (${e.industry.includedPages} included)`,
    `Delivery          : ${cfg.rush ? "Priority" : "Standard"} — ${e.weeksLow}–${e.weeksHigh} weeks`, ``,
    `INCLUDED MODULES`, ...e.industry.modules.map((m) => `  • ${m}`), ``,
    `COST BREAKDOWN`, `  Base build              ${inr(e.base)}`, `  Tier & scale            ${inr(e.uplift)}`,
    `  Extra pages/screens     ${inr(e.pagesCost)}`,
    ...e.addonLines.map((a) => `  ${a.name.padEnd(24)}${inr(a.value)}`),
    ...(e.rushFee ? [`  Priority delivery       ${inr(e.rushFee)}`] : []),
    `  Subtotal                ${inr(e.subtotal)}`, `  GST                     ${inr(e.gst)}`,
    `  ONE-TIME TOTAL          ${inr(e.total)}`, ``,
    `RECURRING`, `  ${e.plan ? `${e.plan.name.padEnd(24)}${inr(e.plan.monthly)}/month` : "No care plan"}`, ``,
    `studio.shivshakticomputer.in`,
  ].join("\n");
}