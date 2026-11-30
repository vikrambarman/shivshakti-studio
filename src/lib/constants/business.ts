export const BUSINESS = {
  name: process.env.BUSINESS_NAME || "Shivshakti Studio",
  legalName: process.env.BUSINESS_LEGAL_NAME || "Shivshakti Computer Academy",
  email: process.env.BUSINESS_EMAIL || "studio@shivshakticomputer.in",
  phone: process.env.BUSINESS_PHONE || "",
  address: process.env.BUSINESS_ADDRESS || "Ambikapur, Chhattisgarh",
  gstin: process.env.BUSINESS_GSTIN || "",
  state: process.env.BUSINESS_STATE || "Chhattisgarh",
  stateCode: process.env.BUSINESS_STATE_CODE || "22",
  website: "https://shivshakticomputer.in",
  tagline: "Powered by Shivshakti Computer Academy",
} as const;

export const DEFAULT_TAX_RATE = 18;
export const DEFAULT_DUE_DAYS = 7;
export const REMINDER_STAGES = [30, 15, 5, 0] as const;