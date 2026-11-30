import {
  Scissors, ChefHat, Smartphone, Package, Shirt, GraduationCap, BookOpen,
  Heart, Hotel, UtensilsCrossed, Dumbbell, Stethoscope, Building2, Truck,
  HeartHandshake, UserRound, Camera, Store, CreditCard, LayoutDashboard,
  CalendarCheck, Search, Languages, MessageCircle, Bell, BarChart3,
  type LucideIcon,
} from "lucide-react";

export type SolutionType = "website" | "app" | "combo";
export type DesignTier = "essential" | "signature" | "bespoke";
export type MaintenancePlan = "none" | "basic" | "pro";
export type AddonId =
  | "payments" | "admin" | "booking" | "seo"
  | "lang" | "whatsapp" | "sms" | "analytics";

export interface Industry {
  id: string;
  name: string;
  short: string;
  icon: LucideIcon;
  base: number;
  pages: number;
  accent: string;
  blurb: string;
  modules: string[];
}

export const INDUSTRIES: Industry[] = [
  { id: "saloon", name: "Saloon & Beauty Parlour", short: "Saloon", icon: Scissors, base: 12999, pages: 6, accent: "#EC4899",
    blurb: "Slot booking, stylist profiles, service menu and membership cards.",
    modules: ["Appointment slots", "Service & price menu", "Stylist profiles", "Before/after gallery", "Membership wallet"] },
  { id: "catering", name: "Catering & Event Services", short: "Catering", icon: ChefHat, base: 14999, pages: 7, accent: "#F59E0B",
    blurb: "Menu packages, per-plate pricing, event calendar and bulk enquiries.",
    modules: ["Menu package builder", "Per-plate calculator", "Event date calendar", "Bulk enquiry form", "Tasting booking"] },
  { id: "mobile", name: "Mobile & Electronics Shop", short: "Electronics", icon: Smartphone, base: 19999, pages: 8, accent: "#38BDF8",
    blurb: "Product catalogue, EMI calculator, warranty log and repair tickets.",
    modules: ["Spec-wise catalogue", "EMI calculator", "Warranty register", "Repair job tickets", "Stock alerts"] },
  { id: "traders", name: "Traders & Wholesalers", short: "Traders", icon: Package, base: 24999, pages: 8, accent: "#34D399",
    blurb: "GST billing, party ledger, rate lists and dispatch tracking.",
    modules: ["GST invoice engine", "Party ledger", "Bulk rate lists", "Dispatch tracking", "Credit limits"] },
  { id: "clothing", name: "Cloth & Fashion Store", short: "Fashion", icon: Shirt, base: 22999, pages: 9, accent: "#D946EF",
    blurb: "Size/colour variants, lookbooks, wishlist and online ordering.",
    modules: ["Size & colour variants", "Lookbook gallery", "Wishlist", "Order & return flow", "Size guide"] },
  { id: "coaching", name: "Coaching & Academy", short: "Academy", icon: GraduationCap, base: 29999, pages: 10, accent: "#6366F1",
    blurb: "Admissions, fee collection, attendance, tests and study material.",
    modules: ["Admission pipeline", "Fee & receipt engine", "Attendance", "Test results", "Study material vault"] },
  { id: "tuition", name: "Tuitions & Classes", short: "Tuitions", icon: BookOpen, base: 19999, pages: 8, accent: "#8B5CF6",
    blurb: "Batch scheduling, parent updates, fee reminders and results.",
    modules: ["Batch scheduler", "Parent notifications", "Fee reminders", "Result cards", "Homework board"] },
  { id: "wedding", name: "Wedding Planners & Venues", short: "Wedding", icon: Heart, base: 24999, pages: 9, accent: "#FB7185",
    blurb: "Portfolio films, package tiers, vendor list and date availability.",
    modules: ["Cinematic portfolio", "Package tiers", "Vendor directory", "Date availability", "Guest RSVP"] },
  { id: "hotel", name: "Hotels & Guest Houses", short: "Hotels", icon: Hotel, base: 29999, pages: 10, accent: "#FBBF24",
    blurb: "Room inventory, tariff seasons, direct booking and reviews.",
    modules: ["Room inventory", "Seasonal tariff", "Direct booking", "Check-in desk", "Review management"] },
  { id: "restaurant", name: "Restaurants & Cafés", short: "Restaurant", icon: UtensilsCrossed, base: 21999, pages: 8, accent: "#FB923C",
    blurb: "Digital menu, table reservation, takeaway orders and offers.",
    modules: ["Digital menu", "Table reservation", "Takeaway cart", "Offer engine", "Kitchen order view"] },
  { id: "gym", name: "Gyms & Fitness Centres", short: "Gym", icon: Dumbbell, base: 17999, pages: 7, accent: "#F87171",
    blurb: "Membership plans, trainer slots, class timetable and diet sheets.",
    modules: ["Membership plans", "Trainer slots", "Class timetable", "Diet & workout sheets", "Renewal reminders"] },
  { id: "clinic", name: "Doctors & Clinics", short: "Clinic", icon: Stethoscope, base: 34999, pages: 9, accent: "#2DD4BF",
    blurb: "Appointments, digital prescriptions, patient history and reports.",
    modules: ["Appointment queue", "Digital prescriptions", "Patient history", "Report delivery", "Follow-up reminders"] },
  { id: "realestate", name: "Real Estate & Builders", short: "Real Estate", icon: Building2, base: 27999, pages: 10, accent: "#94A3B8",
    blurb: "Property listings, map search, site visits and agent pipeline.",
    modules: ["Listing manager", "Map + filter search", "Site-visit booking", "Agent pipeline", "Brochure downloads"] },
  { id: "transport", name: "Transport & Logistics", short: "Logistics", icon: Truck, base: 29999, pages: 8, accent: "#FACC15",
    blurb: "Fleet status, route rates, consignment tracking and driver app.",
    modules: ["Fleet status", "Route rate card", "Consignment tracking", "Driver module", "POD uploads"] },
  { id: "ngo", name: "NGOs & Charitable Trusts", short: "NGO", icon: HeartHandshake, base: 14999, pages: 7, accent: "#4ADE80",
    blurb: "Donation gateway, 80G receipts, campaigns and volunteer signup.",
    modules: ["Donation gateway", "80G receipts", "Campaign pages", "Volunteer signup", "Impact reports"] },
  { id: "freelancer", name: "Freelancers & Consultants", short: "Freelancer", icon: UserRound, base: 9999, pages: 5, accent: "#A855F7",
    blurb: "Portfolio, service packages, discovery calls and testimonials.",
    modules: ["Portfolio grid", "Service packages", "Discovery call booking", "Testimonials", "Case studies"] },
  { id: "photography", name: "Photography & Studios", short: "Studio", icon: Camera, base: 16999, pages: 7, accent: "#22D3EE",
    blurb: "Client galleries, shoot packages, proofing and delivery links.",
    modules: ["Client galleries", "Shoot packages", "Proofing & selects", "Secure delivery", "Print orders"] },
  { id: "kirana", name: "Kirana & General Store", short: "Kirana", icon: Store, base: 18999, pages: 8, accent: "#A3E635",
    blurb: "Daily catalogue, home delivery slots, khata and reorder lists.",
    modules: ["Daily catalogue", "Delivery slots", "Digital khata", "One-tap reorder", "Local delivery radius"] },
];

export interface SolutionMeta {
  id: SolutionType;
  label: string;
  kicker: string;
  copy: string;
  weeks: number;
  perPage: number;
  accent: string;
}

export const SOLUTIONS: SolutionMeta[] = [
  { id: "website", label: "Website", kicker: "Browser-first", weeks: 3, perPage: 900, accent: "#6366F1",
    copy: "Responsive site with admin panel. Best when customers find you on Google and enquire from a browser." },
  { id: "app", label: "Mobile App", kicker: "Install & retain", weeks: 8, perPage: 2400, accent: "#EC4899",
    copy: "Android + iOS app with push notifications and login. Best for repeat bookings and member-based businesses." },
  { id: "combo", label: "Website + App", kicker: "One shared backend", weeks: 11, perPage: 2900, accent: "#2DD4BF",
    copy: "Both surfaces on a single database and admin. You pay for the backend once — roughly 22% less than building separately." },
];

export interface TierMeta {
  id: DesignTier;
  label: string;
  copy: string;
  mult: number;
  accent: string;
}

export const TIERS: TierMeta[] = [
  { id: "essential", label: "Essential", copy: "Clean, conversion-focused layout on our proven component system.", mult: 1, accent: "#38BDF8" },
  { id: "signature", label: "Signature", copy: "Custom art direction, section-specific layouts and scroll motion.", mult: 1.28, accent: "#A855F7" },
  { id: "bespoke", label: "Bespoke", copy: "Original design system, illustration, advanced interaction and motion.", mult: 1.6, accent: "#F59E0B" },
];

export const SCALE_STOPS = [
  { label: "Single outlet", copy: "One location, owner-run", mult: 1 },
  { label: "Small team", copy: "2–10 staff, one branch", mult: 1.12 },
  { label: "Growing", copy: "Departments or daily volume", mult: 1.28 },
  { label: "Multi-branch", copy: "2+ locations, shared data", mult: 1.5 },
  { label: "Enterprise", copy: "Roles, audits, integrations", mult: 1.8 },
];

export interface Addon {
  id: AddonId;
  name: string;
  copy: string;
  icon: LucideIcon;
  price: Record<SolutionType, number>;
  accent: string;
}

export const ADDONS: Addon[] = [
  { id: "payments", name: "Payment gateway", copy: "Cashfree / Razorpay, UPI + cards, auto receipts", icon: CreditCard, accent: "#34D399",
    price: { website: 4999, app: 7999, combo: 9999 } },
  { id: "admin", name: "Admin dashboard", copy: "Manage content, orders and records yourself", icon: LayoutDashboard, accent: "#6366F1",
    price: { website: 6999, app: 9999, combo: 11999 } },
  { id: "booking", name: "Booking & slots", copy: "Calendar, availability, confirmations", icon: CalendarCheck, accent: "#EC4899",
    price: { website: 7999, app: 11999, combo: 14999 } },
  { id: "seo", name: "Technical SEO setup", copy: "Schema, sitemap, meta, Search Console", icon: Search, accent: "#38BDF8",
    price: { website: 5000, app: 5000, combo: 6500 } },
  { id: "lang", name: "Hindi + English", copy: "Bilingual content with language switch", icon: Languages, accent: "#F59E0B",
    price: { website: 4999, app: 6999, combo: 8999 } },
  { id: "whatsapp", name: "WhatsApp automation", copy: "Enquiry alerts and order updates", icon: MessageCircle, accent: "#4ADE80",
    price: { website: 3999, app: 4999, combo: 5999 } },
  { id: "sms", name: "SMS / OTP gateway", copy: "Transactional OTP and reminders", icon: Bell, accent: "#D946EF",
    price: { website: 2999, app: 3999, combo: 4499 } },
  { id: "analytics", name: "Analytics & reports", copy: "Traffic, conversion and revenue dashboards", icon: BarChart3, accent: "#2DD4BF",
    price: { website: 2499, app: 3499, combo: 3999 } },
];

export const MAINTENANCE: { id: MaintenancePlan; label: string; price: number; copy: string }[] = [
  { id: "none", label: "No plan", price: 0, copy: "Pay per request when you need changes." },
  { id: "basic", label: "Care", price: 2000, copy: "Updates, backups, bug fixes, email support." },
  { id: "pro", label: "Care Pro", price: 4500, copy: "Priority phone support, content edits, monitoring, monthly report." },
];

export const GST_RATE = 0.18;
export const RUSH_UPLIFT = 0.25;
const APP_FACTOR = 3.4;
const COMBO_FACTOR = 0.78;

const round999 = (n: number) => Math.max(999, Math.round(n / 1000) * 1000 - 1);

export function appBase(webBase: number) { return round999(webBase * APP_FACTOR); }
export function comboBase(webBase: number) { return round999((webBase + appBase(webBase)) * COMBO_FACTOR); }

export function baseFor(industry: Industry, type: SolutionType) {
  if (type === "website") return industry.base;
  if (type === "app") return appBase(industry.base);
  return comboBase(industry.base);
}

export interface Config {
  industryId: string;
  type: SolutionType;
  tier: DesignTier;
  scale: number;
  pages: number;
  addons: AddonId[];
  rush: boolean;
  maintenance: MaintenancePlan;
}

export const DEFAULT_CONFIG: Config = {
  industryId: "coaching",
  type: "combo",
  tier: "signature",
  scale: 1,
  pages: 10,
  addons: ["admin", "payments", "seo"],
  rush: false,
  maintenance: "basic",
};

export interface Segment { key: string; label: string; value: number; color: string }

export interface Estimate {
  industry: Industry;
  solution: SolutionMeta;
  tier: TierMeta;
  base: number;
  uplift: number;
  extraPages: number;
  pagesCost: number;
  addonLines: { id: AddonId; name: string; value: number; color: string }[];
  addonsCost: number;
  rushFee: number;
  subtotal: number;
  gst: number;
  total: number;
  monthly: number;
  weeksLow: number;
  weeksHigh: number;
  separateCost: number;
  savings: number;
  segments: Segment[];
}

export function estimate(cfg: Config): Estimate {
  const industry = INDUSTRIES.find((i) => i.id === cfg.industryId) ?? INDUSTRIES[0];
  const solution = SOLUTIONS.find((s) => s.id === cfg.type) ?? SOLUTIONS[0];
  const tier = TIERS.find((t) => t.id === cfg.tier) ?? TIERS[0];
  const scale = SCALE_STOPS[Math.min(Math.max(cfg.scale, 0), SCALE_STOPS.length - 1)];

  const base = baseFor(industry, cfg.type);
  const uplift = Math.round(base * scale.mult * tier.mult) - base;
  const extraPages = Math.max(0, cfg.pages - industry.pages);
  const pagesCost = extraPages * solution.perPage;

  const addonLines = ADDONS
    .filter((a) => cfg.addons.includes(a.id))
    .map((a) => ({ id: a.id, name: a.name, value: a.price[cfg.type], color: a.accent }));
  const addonsCost = addonLines.reduce((s, a) => s + a.value, 0);

  const preRush = base + uplift + pagesCost + addonsCost;
  const rushFee = cfg.rush ? Math.round(preRush * RUSH_UPLIFT) : 0;
  const subtotal = preRush + rushFee;
  const gst = Math.round(subtotal * GST_RATE);
  const total = subtotal + gst;

  const plan = MAINTENANCE.find((m) => m.id === cfg.maintenance) ?? MAINTENANCE[0];

  let weeks = solution.weeks + extraPages * (cfg.type === "website" ? 0.15 : 0.3)
    + cfg.scale * 0.8 + addonLines.length * 0.25
    + (cfg.tier === "bespoke" ? 2 : cfg.tier === "signature" ? 1 : 0);
  if (cfg.rush) weeks *= 0.7;
  const weeksLow = Math.max(2, Math.round(weeks));
  const weeksHigh = weeksLow + (cfg.type === "website" ? 1 : 2);

  const separateCost = industry.base + appBase(industry.base);
  const savings = cfg.type === "combo" ? Math.max(0, separateCost - base) : 0;

  const segments: Segment[] = [
    { key: "base", label: `${solution.label} build`, value: base, color: "#6366F1" },
    { key: "uplift", label: `${tier.label} · ${scale.label}`, value: uplift, color: "#EC4899" },
    { key: "pages", label: `${extraPages} extra ${cfg.type === "website" ? "pages" : "screens"}`, value: pagesCost, color: "#38BDF8" },
    { key: "addons", label: `${addonLines.length} add-ons`, value: addonsCost, color: "#2DD4BF" },
    { key: "rush", label: "Priority delivery", value: rushFee, color: "#F59E0B" },
    { key: "gst", label: "GST 18%", value: gst, color: "#94A3B8" },
  ].filter((s) => s.value > 0);

  return {
    industry, solution, tier, base, uplift, extraPages, pagesCost, addonLines, addonsCost,
    rushFee, subtotal, gst, total, monthly: plan.price, weeksLow, weeksHigh,
    separateCost, savings, segments,
  };
}

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Math.round(n));

export const compact = (n: number) =>
  n >= 100000 ? `₹${(n / 100000).toFixed(n % 100000 === 0 ? 0 : 1)}L` : `₹${Math.round(n / 1000)}k`;

export function estimateRef(cfg: Config) {
  const s = JSON.stringify(cfg);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return `SS-${(h >>> 0).toString(36).toUpperCase().padStart(6, "0").slice(0, 6)}`;
}

export function estimateToText(cfg: Config, e: Estimate) {
  const scale = SCALE_STOPS[cfg.scale];
  const plan = MAINTENANCE.find((m) => m.id === cfg.maintenance)!;
  return [
    `SHIVSHAKTI STUDIO — SERVICE ESTIMATE`,
    `Reference: ${estimateRef(cfg)}`,
    ``,
    `Business category : ${e.industry.name}`,
    `Solution          : ${e.solution.label}`,
    `Design tier       : ${e.tier.label}`,
    `Business scale    : ${scale.label}`,
    `${cfg.type === "website" ? "Pages" : "Screens"}            : ${cfg.pages} (${e.industry.pages} included)`,
    `Delivery          : ${cfg.rush ? "Priority" : "Standard"} — ${e.weeksLow}–${e.weeksHigh} weeks`,
    ``,
    `INCLUDED MODULES`,
    ...e.industry.modules.map((m) => `  • ${m}`),
    ``,
    `COST BREAKDOWN`,
    `  Base build              ${inr(e.base)}`,
    `  Tier & scale            ${inr(e.uplift)}`,
    `  Extra ${cfg.type === "website" ? "pages" : "screens"} (${e.extraPages})       ${inr(e.pagesCost)}`,
    ...e.addonLines.map((a) => `  ${a.name.padEnd(24)}${inr(a.value)}`),
    ...(e.rushFee ? [`  Priority delivery       ${inr(e.rushFee)}`] : []),
    `  ------------------------------------`,
    `  Subtotal                ${inr(e.subtotal)}`,
    `  GST (18%)               ${inr(e.gst)}`,
    `  ONE-TIME TOTAL          ${inr(e.total)}`,
    ``,
    `RECURRING`,
    `  ${plan.label.padEnd(24)}${plan.price ? `${inr(plan.price)}/month` : "—"}`,
    ``,
    `Estimate is indicative. Final quote confirmed after a free consultation.`,
    `studio.shivshakticomputer.in · studio@shivshakticomputer.in`,
  ].join("\n");
}

export const PROCESS = [
  { n: "01", title: "Discovery call", copy: "30 minutes on your business, customers and what the software must actually do. Free, no obligation.", accent: "#6366F1" },
  { n: "02", title: "Written proposal", copy: "Fixed scope, module list, tech stack, milestone dates and the exact price. You approve before we write code.", accent: "#EC4899" },
  { n: "03", title: "Build in milestones", copy: "You watch progress in your own portal — every milestone, document and payment visible in one place.", accent: "#2DD4BF" },
  { n: "04", title: "Launch & handover", copy: "Deployment, source code, documentation and a live training session. Then Care plans keep it running.", accent: "#F59E0B" },
];

export const FAQS = [
  { q: "Are these prices final?", a: "The configurator produces an indicative estimate using our real rate card. After a free discovery call we send a written proposal with a fixed price for a fixed scope — that number does not move unless you change the scope." },
  { q: "Why is the combo cheaper than website plus app?", a: "Because the database, admin panel, authentication and business logic are built once and shared by both surfaces. You only pay separately for the two front-ends. That is roughly a 22% saving against commissioning them independently." },
  { q: "What is actually included in the base price?", a: "Responsive front-end, the industry modules listed on your selected category, deployment, SSL, basic analytics and 30 days of post-launch bug fixes. Domain and hosting are billed at actual cost, never marked up silently." },
  { q: "How do payments work?", a: "Typically 50% to start and 50% on delivery. Projects above ₹50,000 can be split into milestone payments. Everything is collected through Cashfree with an auto-generated GST receipt in your portal." },
  { q: "Do I own the code?", a: "Yes — completely. On final payment you receive the repository, database schema, deployment access and documentation. No lock-in, no proprietary platform you cannot leave." },
  { q: "My business is not in the list. Can you still build it?", a: "The 18 categories are our most common briefs, not a limit. Pick the closest one for a ballpark, then tell us the real requirement in the enquiry — we scope anything from a single landing page to a multi-branch ERP." },
  { q: "What happens after launch?", a: "Care plans start at ₹2,000/month covering updates, backups, bug fixes and support. Care Pro adds priority phone support, content edits, uptime monitoring and a monthly report. First month is included with every project." },
  { q: "Can you work with clients outside Ambikapur?", a: "Yes. We are based in Ambikapur, Surguja and work across Chhattisgarh and India. Discovery calls happen on video, and your project portal keeps every document, milestone and invoice in one place." },
];