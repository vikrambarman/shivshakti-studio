import "server-only";
import { Resend } from "resend";

let resend: Resend | null = null;

export function getEmailClient(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null; // dev: email silently skip
  if (!resend) resend = new Resend(key);
  return resend;
}

export async function sendEmail(params: {
  to: string | string[];
  subject: string;
  html: string;
  attachments?: Array<{ filename: string; content: string }>;
}) {
  const client = getEmailClient();
  if (!client) {
    console.info("[email:skipped]", params.subject, "->", params.to);
    return { skipped: true as const };
  }
  try {
    const res = await client.emails.send({
      from: process.env.EMAIL_FROM || "Shivshakti Studio <onboarding@resend.dev>",
      to: params.to,
      subject: params.subject,
      html: params.html,
      attachments: params.attachments,
    });
    return { skipped: false as const, id: res.data?.id };
  } catch (error) {
    // Email failure se payment flow kabhi fail nahi hona chahiye
    console.error("[email:error]", error);
    return { skipped: false as const, error: true as const };
  }
}