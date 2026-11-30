import { PrismaClient, Prisma } from "@prisma/client";
import { DEFAULT_SOLUTIONS, DEFAULT_SCALE, DEFAULT_PROCESS, DEFAULT_FAQS } from "../src/lib/pricing";

const db = new PrismaClient();

const json = (v: unknown): Prisma.InputJsonValue => v as Prisma.InputJsonValue;

const industries = [
  { slug: "saloon", name: "Saloon & Beauty Parlour", shortName: "Saloon", iconKey: "scissors", accent: "#EC4899", websiteBase: 12999, includedPages: 6, description: "Slot booking, stylist profiles, service menu and membership cards.", modules: ["Appointment slots", "Service & price menu", "Stylist profiles", "Before/after gallery", "Membership wallet"], sortOrder: 1 },
  { slug: "catering", name: "Catering & Event Services", shortName: "Catering", iconKey: "chef", accent: "#F59E0B", websiteBase: 14999, includedPages: 7, description: "Menu packages, per-plate pricing, event calendar and bulk enquiries.", modules: ["Menu package builder", "Per-plate calculator", "Event date calendar", "Bulk enquiry form", "Tasting booking"], sortOrder: 2 },
  { slug: "mobile-shop", name: "Mobile & Electronics Shop", shortName: "Electronics", iconKey: "phone", accent: "#38BDF8", websiteBase: 19999, includedPages: 8, description: "Product catalogue, EMI calculator, warranty log and repair tickets.", modules: ["Spec-wise catalogue", "EMI calculator", "Warranty register", "Repair job tickets", "Stock alerts"], sortOrder: 3 },
  { slug: "traders", name: "Traders & Wholesalers", shortName: "Traders", iconKey: "package", accent: "#34D399", websiteBase: 24999, includedPages: 8, description: "GST billing, party ledger, rate lists and dispatch tracking.", modules: ["GST invoice engine", "Party ledger", "Bulk rate lists", "Dispatch tracking", "Credit limits"], sortOrder: 4 },
  { slug: "clothing", name: "Cloth & Fashion Store", shortName: "Fashion", iconKey: "shirt", accent: "#D946EF", websiteBase: 22999, includedPages: 9, description: "Size/colour variants, lookbooks, wishlist and online ordering.", modules: ["Size & colour variants", "Lookbook gallery", "Wishlist", "Order & return flow", "Size guide"], sortOrder: 5 },
  { slug: "coaching", name: "Coaching & Academy", shortName: "Academy", iconKey: "grad", accent: "#6366F1", websiteBase: 29999, includedPages: 10, description: "Admissions, fee collection, attendance, tests and study material.", modules: ["Admission pipeline", "Fee & receipt engine", "Attendance", "Test results", "Study material vault"], sortOrder: 6 },
  { slug: "tuition", name: "Tuitions & Classes", shortName: "Tuitions", iconKey: "book", accent: "#8B5CF6", websiteBase: 19999, includedPages: 8, description: "Batch scheduling, parent updates, fee reminders and results.", modules: ["Batch scheduler", "Parent notifications", "Fee reminders", "Result cards", "Homework board"], sortOrder: 7 },
  { slug: "wedding", name: "Wedding Planners & Venues", shortName: "Wedding", iconKey: "heart", accent: "#FB7185", websiteBase: 24999, includedPages: 9, description: "Portfolio films, package tiers, vendor list and date availability.", modules: ["Cinematic portfolio", "Package tiers", "Vendor directory", "Date availability", "Guest RSVP"], sortOrder: 8 },
  { slug: "hotel", name: "Hotels & Guest Houses", shortName: "Hotels", iconKey: "hotel", accent: "#FBBF24", websiteBase: 29999, includedPages: 10, description: "Room inventory, tariff seasons, direct booking and reviews.", modules: ["Room inventory", "Seasonal tariff", "Direct booking", "Check-in desk", "Review management"], sortOrder: 9 },
  { slug: "restaurant", name: "Restaurants & Cafés", shortName: "Restaurant", iconKey: "food", accent: "#FB923C", websiteBase: 21999, includedPages: 8, description: "Digital menu, table reservation, takeaway orders and offers.", modules: ["Digital menu", "Table reservation", "Takeaway cart", "Offer engine", "Kitchen order view"], sortOrder: 10 },
  { slug: "gym", name: "Gyms & Fitness Centres", shortName: "Gym", iconKey: "gym", accent: "#F87171", websiteBase: 17999, includedPages: 7, description: "Membership plans, trainer slots, class timetable and diet sheets.", modules: ["Membership plans", "Trainer slots", "Class timetable", "Diet & workout sheets", "Renewal reminders"], sortOrder: 11 },
  { slug: "clinic", name: "Doctors & Clinics", shortName: "Clinic", iconKey: "clinic", accent: "#2DD4BF", websiteBase: 34999, includedPages: 9, description: "Appointments, digital prescriptions, patient history and reports.", modules: ["Appointment queue", "Digital prescriptions", "Patient history", "Report delivery", "Follow-up reminders"], sortOrder: 12 },
  { slug: "real-estate", name: "Real Estate & Builders", shortName: "Real Estate", iconKey: "building", accent: "#94A3B8", websiteBase: 27999, includedPages: 10, description: "Property listings, map search, site visits and agent pipeline.", modules: ["Listing manager", "Map + filter search", "Site-visit booking", "Agent pipeline", "Brochure downloads"], sortOrder: 13 },
  { slug: "transport", name: "Transport & Logistics", shortName: "Logistics", iconKey: "truck", accent: "#FACC15", websiteBase: 29999, includedPages: 8, description: "Fleet status, route rates, consignment tracking and driver app.", modules: ["Fleet status", "Route rate card", "Consignment tracking", "Driver module", "POD uploads"], sortOrder: 14 },
  { slug: "ngo", name: "NGOs & Charitable Trusts", shortName: "NGO", iconKey: "hand", accent: "#4ADE80", websiteBase: 14999, includedPages: 7, description: "Donation gateway, 80G receipts, campaigns and volunteer signup.", modules: ["Donation gateway", "80G receipts", "Campaign pages", "Volunteer signup", "Impact reports"], sortOrder: 15 },
  { slug: "freelancer", name: "Freelancers & Consultants", shortName: "Freelancer", iconKey: "user", accent: "#A855F7", websiteBase: 9999, includedPages: 5, description: "Portfolio, service packages, discovery calls and testimonials.", modules: ["Portfolio grid", "Service packages", "Discovery call booking", "Testimonials", "Case studies"], sortOrder: 16 },
  { slug: "photography", name: "Photography & Studios", shortName: "Studio", iconKey: "camera", accent: "#22D3EE", websiteBase: 16999, includedPages: 7, description: "Client galleries, shoot packages, proofing and delivery links.", modules: ["Client galleries", "Shoot packages", "Proofing & selects", "Secure delivery", "Print orders"], sortOrder: 17 },
  { slug: "kirana", name: "Kirana & General Store", shortName: "Kirana", iconKey: "store", accent: "#A3E635", websiteBase: 18999, includedPages: 8, description: "Daily catalogue, home delivery slots, khata and reorder lists.", modules: ["Daily catalogue", "Delivery slots", "Digital khata", "One-tap reorder", "Local delivery radius"], sortOrder: 18 },
];

const addons = [
  { key: "payments", name: "Payment gateway", description: "Cashfree / Razorpay, UPI + cards, auto receipts", iconKey: "card", accent: "#34D399", websitePrice: 4999, appPrice: 7999, comboPrice: 9999, defaultOn: true, sortOrder: 1 },
  { key: "admin", name: "Admin dashboard", description: "Manage content, orders and records yourself", iconKey: "dashboard", accent: "#6366F1", websitePrice: 6999, appPrice: 9999, comboPrice: 11999, defaultOn: true, sortOrder: 2 },
  { key: "booking", name: "Booking & slots", description: "Calendar, availability, confirmations", iconKey: "calendar", accent: "#EC4899", websitePrice: 7999, appPrice: 11999, comboPrice: 14999, defaultOn: false, sortOrder: 3 },
  { key: "seo", name: "Technical SEO setup", description: "Schema, sitemap, meta, Search Console", iconKey: "search", accent: "#38BDF8", websitePrice: 5000, appPrice: 5000, comboPrice: 6500, defaultOn: true, sortOrder: 4 },
  { key: "lang", name: "Hindi + English", description: "Bilingual content with language switch", iconKey: "globe", accent: "#F59E0B", websitePrice: 4999, appPrice: 6999, comboPrice: 8999, defaultOn: false, sortOrder: 5 },
  { key: "whatsapp", name: "WhatsApp automation", description: "Enquiry alerts and order updates", iconKey: "chat", accent: "#4ADE80", websitePrice: 3999, appPrice: 4999, comboPrice: 5999, defaultOn: false, sortOrder: 6 },
  { key: "sms", name: "SMS / OTP gateway", description: "Transactional OTP and reminders", iconKey: "bell", accent: "#D946EF", websitePrice: 2999, appPrice: 3999, comboPrice: 4499, defaultOn: false, sortOrder: 7 },
  { key: "analytics", name: "Analytics & reports", description: "Traffic, conversion and revenue dashboards", iconKey: "chart", accent: "#2DD4BF", websitePrice: 2499, appPrice: 3499, comboPrice: 3999, defaultOn: false, sortOrder: 8 },
];

const tiers = [
  { key: "essential", name: "Essential", description: "Clean, conversion-focused layout on our proven component system.", multiplier: 1, accent: "#38BDF8", sortOrder: 1 },
  { key: "signature", name: "Signature", description: "Custom art direction, section-specific layouts and scroll motion.", multiplier: 1.28, accent: "#A855F7", sortOrder: 2 },
  { key: "bespoke", name: "Bespoke", description: "Original design system, illustration, advanced interaction and motion.", multiplier: 1.6, accent: "#F59E0B", sortOrder: 3 },
];

const plans = [
  { key: "none", name: "No plan", description: "Pay per request when you need changes.", monthly: 0, sortOrder: 1 },
  { key: "care", name: "Care", description: "Updates, backups, bug fixes, email support.", monthly: 2000, sortOrder: 2 },
  { key: "care-pro", name: "Care Pro", description: "Priority phone support, content edits, monitoring, monthly report.", monthly: 4500, sortOrder: 3 },
];

async function main() {
  for (const i of industries) await db.industry.upsert({ where: { slug: i.slug }, update: i, create: i });
  for (const a of addons) await db.rateAddon.upsert({ where: { key: a.key }, update: a, create: a });
  for (const t of tiers) await db.designTier.upsert({ where: { key: t.key }, update: t, create: t });
  for (const p of plans) await db.maintenancePlan.upsert({ where: { key: p.key }, update: p, create: p });

    const hero = {
    heroHeadline: "Build the exact",
    heroHighlight: "software your business",
    heroTail: "actually needs.",
    heroSub:
      "Pick your category, choose website, app or both, and watch a real estimate build itself — from our actual rate card, not a sales call.",
  };

  const configData = {
    gstRate: 0.18,
    appFactor: 3.4,
    comboFactor: 0.78,
    rushUplift: 0.25,
    solutions: json(DEFAULT_SOLUTIONS),
    scaleStops: json(DEFAULT_SCALE),
    process: json(DEFAULT_PROCESS),
    faqs: json(DEFAULT_FAQS),
    ...hero,
  };

  await db.servicesConfig.upsert({
    where: { id: "singleton" },
    update: { ...configData },
    create: { id: "singleton", ...configData },
  });

  console.log("✅ Rate card seeded: 18 industries, 8 addons, 3 tiers, 3 plans, config");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => db.$disconnect());