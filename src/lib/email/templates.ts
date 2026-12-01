import { BUSINESS } from "@/lib/constants/business";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/utils";

// ============================================================================
// EMAIL SHELL - Common wrapper for all emails
// Table-based layout for maximum email client compatibility
// ============================================================================

function emailShell(params: {
  preheader: string;
  title: string;
  body: string;
  accentColor?: string;
}) {
  const accent = params.accentColor || "#6366f1";
  const year = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <title>${params.title}</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style>
    /* Reset */
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }
    body { margin: 0; padding: 0; width: 100% !important; height: 100% !important; }
    
    /* Dark mode */
    @media (prefers-color-scheme: dark) {
      .dark-bg { background-color: #09090b !important; }
      .dark-card { background-color: #18181b !important; }
      .dark-text { color: #fafafa !important; }
      .dark-muted { color: #a1a1aa !important; }
    }
    
    /* Mobile responsive */
    @media screen and (max-width: 600px) {
      .mobile-stack { display: block !important; width: 100% !important; }
      .mobile-padding { padding: 16px !important; }
      .mobile-hide { display: none !important; }
      .mobile-center { text-align: center !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;" class="dark-bg">
  <!-- Preheader (hidden preview text) -->
  <div style="display:none;font-size:1px;color:#f4f4f5;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">
    ${params.preheader}
  </div>
  
  <!-- Main wrapper -->
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#f4f4f5;" class="dark-bg">
    <tr>
      <td align="center" style="padding:24px 16px;">
        <!-- Email container -->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1);" class="dark-card">
          
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#6366f1 0%,#a855f7 50%,#ec4899 100%);padding:32px 40px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td>
                    <h1 style="margin:0;font-size:22px;font-weight:700;color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
                      ${BUSINESS.name}
                    </h1>
                    <p style="margin:8px 0 0;font-size:13px;color:rgba(255,255,255,0.9);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
                      ${BUSINESS.tagline}
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding:40px;" class="mobile-padding">
              <h2 style="margin:0 0 24px 0;font-size:20px;font-weight:700;color:#18181b;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;" class="dark-text">
                ${params.title}
              </h2>
              <div style="font-size:15px;line-height:1.6;color:#52525b;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;" class="dark-text">
                ${params.body}
              </div>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color:#fafafa;padding:24px 40px;border-top:1px solid #e4e4e7;" class="dark-card mobile-padding">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td style="font-size:12px;line-height:1.6;color:#71717a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;" class="dark-muted">
                    <p style="margin:0 0 8px 0;">
                      <strong style="color:#18181b;" class="dark-text">${BUSINESS.legalName}</strong>
                    </p>
                    <p style="margin:0 0 4px 0;">
                      ${BUSINESS.address}
                    </p>
                    <p style="margin:0 0 4px 0;">
                      Email: <a href="mailto:${BUSINESS.email}" style="color:#6366f1;text-decoration:none;">${BUSINESS.email}</a> · 
                      Phone: <a href="tel:${BUSINESS.phone}" style="color:#6366f1;text-decoration:none;">${BUSINESS.phone}</a>
                    </p>
                    <p style="margin:0;">
                      Website: <a href="${BUSINESS.website}" style="color:#6366f1;text-decoration:none;">${BUSINESS.website}</a>
                    </p>
                    ${BUSINESS.gstin ? `<p style="margin:8px 0 0 0;">GSTIN: ${BUSINESS.gstin}</p>` : ""}
                  </td>
                </tr>
                <tr>
                  <td style="padding-top:16px;font-size:11px;color:#a1a1aa;text-align:center;" class="dark-muted">
                    <p style="margin:0;">
                      © ${year} ${BUSINESS.legalName}. All rights reserved.
                    </p>
                    <p style="margin:8px 0 0 0;">
                      This is an automated email. Please do not reply to this message.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ============================================================================
// BUTTON COMPONENT
// ============================================================================

function emailButton(params: { href: string; label: string; color?: string }) {
  const bgColor = params.color || "#6366f1";
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0;">
      <tr>
        <td style="border-radius:8px;background-color:${bgColor};">
          <a href="${params.href}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;border-radius:8px;">
            ${params.label} →
          </a>
        </td>
      </tr>
    </table>
  `;
}

// ============================================================================
// INVOICE EMAIL TEMPLATE
// ============================================================================

export function invoiceEmailTemplate(p: {
  clientName: string;
  invoiceNumber: string;
  total: number;
  dueDate?: Date | null;
  payUrl: string;
  items?: Array<{ description: string; amount: number }>;
}) {
  const dueDateText = p.dueDate 
    ? `<p style="margin:0;font-size:13px;color:#71717a;">Due date: <strong style="color:#18181b;">${formatDate(p.dueDate)}</strong></p>`
    : "";

  const itemsList = p.items && p.items.length > 0
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:24px 0;border:1px solid #e4e4e7;border-radius:8px;overflow:hidden;">
        <tr style="background-color:#f4f4f5;">
          <td style="padding:12px 16px;font-size:12px;font-weight:600;color:#52525b;text-transform:uppercase;letter-spacing:0.5px;">Description</td>
          <td style="padding:12px 16px;font-size:12px;font-weight:600;color:#52525b;text-transform:uppercase;letter-spacing:0.5px;text-align:right;">Amount</td>
        </tr>
        ${p.items.map((item, idx) => `
          <tr style="${idx % 2 === 0 ? 'background-color:#ffffff;' : 'background-color:#fafafa;'}">
            <td style="padding:12px 16px;font-size:14px;color:#18181b;">${item.description}</td>
            <td style="padding:12px 16px;font-size:14px;font-weight:600;color:#18181b;text-align:right;">${formatMoney(item.amount)}</td>
          </tr>
        `).join("")}
        <tr style="background-color:#f4f4f5;border-top:2px solid #e4e4e7;">
          <td style="padding:12px 16px;font-size:14px;font-weight:700;color:#18181b;">Total</td>
          <td style="padding:12px 16px;font-size:16px;font-weight:700;color:#6366f1;text-align:right;">${formatMoney(p.total)}</td>
        </tr>
      </table>`
    : "";

  return {
    subject: `Invoice ${p.invoiceNumber} from ${BUSINESS.name} — ${formatMoney(p.total)}`,
    html: emailShell({
      preheader: `Your invoice ${p.invoiceNumber} for ${formatMoney(p.total)} is ready.`,
      title: `Invoice ${p.invoiceNumber}`,
      body: `
        <p style="margin:0 0 16px 0;">Dear ${p.clientName},</p>
        <p style="margin:0 0 24px 0;">A new invoice has been generated for your account. Please find the details below:</p>
        
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:24px 0;background-color:#f4f4f5;border-radius:8px;padding:20px;">
          <tr>
            <td style="padding:20px;background-color:#f4f4f5;border-radius:8px;border-left:4px solid #6366f1;">
              <p style="margin:0 0 8px 0;font-size:12px;color:#71717a;text-transform:uppercase;letter-spacing:0.5px;">Total Amount</p>
              <p style="margin:0;font-size:28px;font-weight:700;color:#18181b;">${formatMoney(p.total)}</p>
              ${dueDateText}
            </td>
          </tr>
        </table>
        
        ${itemsList}
        
        <p style="margin:24px 0 16px 0;">You can pay this invoice securely online using UPI, credit/debit card, or net banking:</p>
        
        ${emailButton({ href: p.payUrl, label: "Pay Invoice Now", color: "#6366f1" })}
        
        <p style="margin:24px 0 0 0;font-size:13px;color:#71717a;">
          If you have already made the payment, please ignore this email. For any questions about this invoice, feel free to contact us.
        </p>
      `,
    }),
  };
}

// ============================================================================
// RECEIPT EMAIL TEMPLATE
// ============================================================================

export function receiptEmailTemplate(p: {
  clientName: string;
  receiptNumber: string;
  invoiceNumber: string;
  amount: number;
  balance: number;
  portalUrl: string;
  paymentMethod?: string;
  transactionId?: string;
  paidAt?: Date;
}) {
  const paymentDetails = `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:24px 0;">
      <tr>
        <td style="padding:12px 0;font-size:14px;color:#52525b;border-bottom:1px solid #e4e4e7;">Receipt Number</td>
        <td style="padding:12px 0;font-size:14px;font-weight:600;color:#18181b;text-align:right;border-bottom:1px solid #e4e4e7;">${p.receiptNumber}</td>
      </tr>
      <tr>
        <td style="padding:12px 0;font-size:14px;color:#52525b;border-bottom:1px solid #e4e4e7;">Invoice Number</td>
        <td style="padding:12px 0;font-size:14px;font-weight:600;color:#18181b;text-align:right;border-bottom:1px solid #e4e4e7;">${p.invoiceNumber}</td>
      </tr>
      ${p.paymentMethod ? `
      <tr>
        <td style="padding:12px 0;font-size:14px;color:#52525b;border-bottom:1px solid #e4e4e7;">Payment Method</td>
        <td style="padding:12px 0;font-size:14px;font-weight:600;color:#18181b;text-align:right;border-bottom:1px solid #e4e4e7;">${p.paymentMethod}</td>
      </tr>` : ""}
      ${p.transactionId ? `
      <tr>
        <td style="padding:12px 0;font-size:14px;color:#52525b;border-bottom:1px solid #e4e4e7;">Transaction ID</td>
        <td style="padding:12px 0;font-size:14px;font-weight:600;color:#18181b;text-align:right;border-bottom:1px solid #e4e4e7;font-family:monospace;">${p.transactionId}</td>
      </tr>` : ""}
      ${p.paidAt ? `
      <tr>
        <td style="padding:12px 0;font-size:14px;color:#52525b;border-bottom:1px solid #e4e4e7;">Paid On</td>
        <td style="padding:12px 0;font-size:14px;font-weight:600;color:#18181b;text-align:right;border-bottom:1px solid #e4e4e7;">${formatDate(p.paidAt)}</td>
      </tr>` : ""}
      <tr>
        <td style="padding:12px 0;font-size:14px;color:#52525b;border-bottom:1px solid #e4e4e7;">Amount Paid</td>
        <td style="padding:12px 0;font-size:16px;font-weight:700;color:#10b981;text-align:right;border-bottom:1px solid #e4e4e7;">${formatMoney(p.amount)}</td>
      </tr>
      <tr>
        <td style="padding:12px 0;font-size:14px;color:#52525b;">Balance Due</td>
        <td style="padding:12px 0;font-size:14px;font-weight:600;color:#18181b;text-align:right;">${formatMoney(p.balance)}</td>
      </tr>
    </table>
  `;

  return {
    subject: `Payment Confirmation — Receipt ${p.receiptNumber} from ${BUSINESS.name}`,
    html: emailShell({
      preheader: `Thank you for your payment of ${formatMoney(p.amount)}. Receipt ${p.receiptNumber} is attached.`,
      title: "Payment Received ✓",
      accentColor: "#10b981",
      body: `
        <p style="margin:0 0 16px 0;">Dear ${p.clientName},</p>
        <p style="margin:0 0 24px 0;">Thank you for your payment! We have successfully received your payment. Here are the details:</p>
        
        ${paymentDetails}
        
        <p style="margin:24px 0 16px 0;">A PDF receipt has been attached to this email for your records. You can also download it from your client portal:</p>
        
        ${emailButton({ href: p.portalUrl, label: "View in Portal", color: "#10b981" })}
        
        <p style="margin:24px 0 0 0;font-size:13px;color:#71717a;">
          If you have any questions about this payment, please contact our support team.
        </p>
      `,
    }),
  };
}

// ============================================================================
// RENEWAL REMINDER EMAIL TEMPLATE
// ============================================================================

export function renewalReminderEmailTemplate(p: {
  clientName: string;
  daysLeft: number;
  services: Array<{ name: string; expiry: Date; price: number }>;
  renewUrl: string;
}) {
  const isExpired = p.daysLeft <= 0;
  const urgencyColor = isExpired ? "#ef4444" : p.daysLeft <= 7 ? "#f59e0b" : "#6366f1";
  
  const title = isExpired 
    ? "Action Required: Service Expired" 
    : p.daysLeft === 1 
      ? "Urgent: Service Expires Tomorrow"
      : `Renewal Reminder: ${p.daysLeft} Days Remaining`;

  const servicesTable = `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:24px 0;border:1px solid #e4e4e7;border-radius:8px;overflow:hidden;">
      <tr style="background-color:#f4f4f5;">
        <td style="padding:12px 16px;font-size:12px;font-weight:600;color:#52525b;text-transform:uppercase;letter-spacing:0.5px;">Service</td>
        <td style="padding:12px 16px;font-size:12px;font-weight:600;color:#52525b;text-transform:uppercase;letter-spacing:0.5px;text-align:center;">Expiry Date</td>
        <td style="padding:12px 16px;font-size:12px;font-weight:600;color:#52525b;text-transform:uppercase;letter-spacing:0.5px;text-align:right;">Renewal Price</td>
      </tr>
      ${p.services.map((s, idx) => `
        <tr style="${idx % 2 === 0 ? 'background-color:#ffffff;' : 'background-color:#fafafa;'}">
          <td style="padding:12px 16px;font-size:14px;font-weight:600;color:#18181b;">${s.name}</td>
          <td style="padding:12px 16px;font-size:14px;color:#52525b;text-align:center;">${formatDate(s.expiry)}</td>
          <td style="padding:12px 16px;font-size:14px;font-weight:600;color:#18181b;text-align:right;">${formatMoney(s.price)}</td>
        </tr>
      `).join("")}
    </table>
  `;

  const urgencyBanner = `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:24px 0;">
      <tr>
        <td style="padding:16px 20px;background-color:${urgencyColor}15;border-left:4px solid ${urgencyColor};border-radius:4px;">
          <p style="margin:0;font-size:14px;font-weight:600;color:${urgencyColor};">
            ${isExpired 
              ? "⚠️ Your service has expired. Renew now to avoid interruption." 
              : `⏰ Your service will expire in ${p.daysLeft} day${p.daysLeft !== 1 ? 's' : ''}. Renew now to ensure uninterrupted service.`}
          </p>
        </td>
      </tr>
    </table>
  `;

  return {
    subject: `${title} — ${BUSINESS.name}`,
    html: emailShell({
      preheader: isExpired 
        ? "Your service has expired. Renew now to avoid interruption." 
        : `Your service expires in ${p.daysLeft} days. Renew now.`,
      title,
      accentColor: urgencyColor,
      body: `
        <p style="margin:0 0 16px 0;">Dear ${p.clientName},</p>
        <p style="margin:0 0 24px 0;">This is a reminder that the following service(s) are due for renewal:</p>
        
        ${urgencyBanner}
        ${servicesTable}
        
        <p style="margin:24px 0 16px 0;">You can renew all services in a single payment:</p>
        
        ${emailButton({ href: p.renewUrl, label: "Renew Now", color: urgencyColor })}
        
        <p style="margin:24px 0 0 0;font-size:13px;color:#71717a;">
          If you have already renewed, please ignore this email. For any questions, feel free to contact us.
        </p>
      `,
    }),
  };
}

// ============================================================================
// OTP EMAIL TEMPLATE (For 2FA and Password Reset)
// ============================================================================

export function otpEmailTemplate(p: {
  otp: string;
  purpose: "LOGIN_2FA" | "PASSWORD_RESET" | "EMAIL_VERIFY";
  expiryMinutes: number;
}) {
  const purposeText = {
    LOGIN_2FA: "login verification",
    PASSWORD_RESET: "password reset",
    EMAIL_VERIFY: "email verification",
  }[p.purpose];

  const title = {
    LOGIN_2FA: "Your Verification Code",
    PASSWORD_RESET: "Password Reset Code",
    EMAIL_VERIFY: "Verify Your Email",
  }[p.purpose];

  return {
    subject: `${title} — ${BUSINESS.name}`,
    html: emailShell({
      preheader: `Your ${purposeText} code is ${p.otp}. It expires in ${p.expiryMinutes} minutes.`,
      title,
      body: `
        <p style="margin:0 0 16px 0;">Hello,</p>
        <p style="margin:0 0 24px 0;">You requested a ${purposeText} code. Use the following one-time password (OTP) to continue:</p>
        
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:24px 0;">
          <tr>
            <td align="center" style="padding:24px;background-color:#f4f4f5;border-radius:8px;">
              <p style="margin:0;font-size:32px;font-weight:700;letter-spacing:8px;color:#6366f1;font-family:'Courier New',monospace;">
                ${p.otp}
              </p>
            </td>
          </tr>
        </table>
        
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:24px 0;">
          <tr>
            <td style="padding:16px;background-color:#fef3c7;border-left:4px solid #f59e0b;border-radius:4px;">
              <p style="margin:0;font-size:13px;color:#92400e;">
                <strong>Security Notice:</strong> This code will expire in <strong>${p.expiryMinutes} minutes</strong>. 
                If you did not request this code, please ignore this email or contact our support team immediately.
              </p>
            </td>
          </tr>
        </table>
        
        <p style="margin:24px 0 0 0;font-size:13px;color:#71717a;">
          For security reasons, please do not share this code with anyone. ${BUSINESS.name} will never ask for your OTP via phone or email.
        </p>
      `,
    }),
  };
}

// ============================================================================
// WELCOME EMAIL TEMPLATE (For New Clients)
// ============================================================================

export function welcomeEmailTemplate(p: {
  clientName: string;
  portalUrl: string;
  loginEmail: string;
}) {
  return {
    subject: `Welcome to ${BUSINESS.name} — Your Client Portal is Ready`,
    html: emailShell({
      preheader: `Welcome aboard! Your client portal is ready. Login with ${p.loginEmail}.`,
      title: "Welcome to Shivshakti Studio!",
      body: `
        <p style="margin:0 0 16px 0;">Dear ${p.clientName},</p>
        <p style="margin:0 0 24px 0;">Welcome to ${BUSINESS.name}! We're excited to have you as our client. Your dedicated client portal is now ready.</p>
        
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:24px 0;background-color:#f4f4f5;border-radius:8px;padding:20px;">
          <tr>
            <td style="padding:20px;">
              <p style="margin:0 0 8px 0;font-size:12px;color:#71717a;text-transform:uppercase;letter-spacing:0.5px;">Login Email</p>
              <p style="margin:0;font-size:16px;font-weight:600;color:#18181b;">${p.loginEmail}</p>
            </td>
          </tr>
        </table>
        
        <p style="margin:24px 0 16px 0;">Through your client portal, you can:</p>
        
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:16px 0;">
          <tr>
            <td style="padding:8px 0;font-size:14px;color:#52525b;">✓</td>
            <td style="padding:8px 0;font-size:14px;color:#52525b;">Track project progress and milestones</td>
          </tr>
          <tr>
            <td style="padding:8px 0;font-size:14px;color:#52525b;">✓</td>
            <td style="padding:8px 0;font-size:14px;color:#52525b;">View and pay invoices securely</td>
          </tr>
          <tr>
            <td style="padding:8px 0;font-size:14px;color:#52525b;">✓</td>
            <td style="padding:8px 0;font-size:14px;color:#52525b;">Access documents and receipts</td>
          </tr>
          <tr>
            <td style="padding:8px 0;font-size:14px;color:#52525b;">✓</td>
            <td style="padding:8px 0;font-size:14px;color:#52525b;">Manage service renewals</td>
          </tr>
        </table>
        
        ${emailButton({ href: p.portalUrl, label: "Access Your Portal", color: "#6366f1" })}
        
        <p style="margin:24px 0 0 0;font-size:13px;color:#71717a;">
          If you have any questions or need assistance, our support team is here to help. Welcome aboard!
        </p>
      `,
    }),
  };
}