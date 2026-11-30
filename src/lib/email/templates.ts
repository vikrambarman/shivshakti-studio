import { BUSINESS } from "@/lib/constants/business";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/utils";

function shell(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#09090b;padding:24px;font-family:Inter,Arial,sans-serif;color:#fafafa">
  <div style="max-width:600px;margin:auto;background:#18181b;border:1px solid rgba(255,255,255,.1);border-radius:16px;overflow:hidden">
    <div style="padding:20px 24px;background:linear-gradient(135deg,#6366f1,#a855f7,#ec4899)">
      <h1 style="margin:0;font-size:18px;color:#fff">${BUSINESS.name}</h1>
      <p style="margin:4px 0 0;font-size:12px;color:rgba(255,255,255,.85)">${BUSINESS.tagline}</p>
    </div>
    <div style="padding:24px">
      <h2 style="margin:0 0 16px;font-size:16px">${title}</h2>
      ${body}
    </div>
    <div style="padding:16px 24px;border-top:1px solid rgba(255,255,255,.08);font-size:11px;color:#a1a1aa">
      ${BUSINESS.address} · ${BUSINESS.email} · ${BUSINESS.phone}
    </div>
  </div></body></html>`;
}

const btn = (href: string, label: string) =>
  `<a href="${href}" style="display:inline-block;margin-top:16px;padding:12px 20px;border-radius:10px;background:linear-gradient(135deg,#6366f1,#a855f7);color:#fff;text-decoration:none;font-weight:600;font-size:14px">${label}</a>`;

export function invoiceEmailTemplate(p: {
  clientName: string;
  invoiceNumber: string;
  total: number;
  dueDate?: Date | null;
  payUrl: string;
}) {
  return {
    subject: `Invoice ${p.invoiceNumber} — ${formatMoney(p.total)} | ${BUSINESS.name}`,
    html: shell(
      `New invoice ${p.invoiceNumber}`,
      `<p style="font-size:14px;color:#d4d4d8">Hi ${p.clientName},</p>
       <p style="font-size:14px;color:#d4d4d8">Aapka invoice generate ho gaya hai.</p>
       <div style="margin:16px 0;padding:16px;background:rgba(99,102,241,.12);border:1px solid rgba(99,102,241,.3);border-radius:12px">
         <div style="font-size:24px;font-weight:700">${formatMoney(p.total)}</div>
         ${p.dueDate ? `<div style="font-size:12px;color:#a1a1aa;margin-top:4px">Due by ${formatDate(p.dueDate)}</div>` : ""}
       </div>
       ${btn(p.payUrl, "Pay securely online")}
       <p style="font-size:12px;color:#71717a;margin-top:16px">UPI / Card / Netbanking — Cashfree secure checkout.</p>`
    ),
  };
}

export function receiptEmailTemplate(p: {
  clientName: string;
  receiptNumber: string;
  invoiceNumber: string;
  amount: number;
  balance: number;
  portalUrl: string;
}) {
  return {
    subject: `Payment received ${formatMoney(p.amount)} — Receipt ${p.receiptNumber}`,
    html: shell(
      "Payment received 🎉",
      `<p style="font-size:14px;color:#d4d4d8">Thank you ${p.clientName}!</p>
       <table style="width:100%;font-size:14px;color:#d4d4d8">
         <tr><td style="padding:6px 0">Receipt</td><td style="text-align:right">${p.receiptNumber}</td></tr>
         <tr><td style="padding:6px 0">Invoice</td><td style="text-align:right">${p.invoiceNumber}</td></tr>
         <tr><td style="padding:6px 0">Amount received</td><td style="text-align:right;color:#34d399;font-weight:700">${formatMoney(p.amount)}</td></tr>
         <tr><td style="padding:6px 0">Balance due</td><td style="text-align:right">${formatMoney(p.balance)}</td></tr>
       </table>
       ${btn(p.portalUrl, "Download receipt")}
       <p style="font-size:12px;color:#71717a;margin-top:16px">PDF receipt is attached with this email.</p>`
    ),
  };
}

export function renewalReminderEmailTemplate(p: {
  clientName: string;
  daysLeft: number;
  services: Array<{ name: string; expiry: Date; price: number }>;
  renewUrl: string;
}) {
  const rows = p.services
    .map(
      (s) =>
        `<tr><td style="padding:8px 0;font-size:13px;color:#d4d4d8">${s.name}<div style="font-size:11px;color:#71717a">Expires ${formatDate(s.expiry)}</div></td><td style="text-align:right;font-size:13px;color:#fafafa">${formatMoney(s.price)}</td></tr>`
    )
    .join("");

  const title =
    p.daysLeft <= 0 ? "Service expired — renew now" : `Renewal due in ${p.daysLeft} day(s)`;

  return {
    subject: `${title} | ${BUSINESS.name}`,
    html: shell(
      title,
      `<p style="font-size:14px;color:#d4d4d8">Hi ${p.clientName}, yeh services renewal ke liye due hain:</p>
       <table style="width:100%">${rows}</table>
       ${btn(p.renewUrl, "Renew & pay in one click")}
       <p style="font-size:12px;color:#71717a;margin-top:16px">Ek hi payment me sab services renew ho jayengi.</p>`
    ),
  };
}