"use server";

import crypto from "node:crypto";
import { addMinutes } from "date-fns";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { AppError, toErrorMessage, type ActionResult } from "@/lib/errors";
import { sendEmail } from "@/lib/email/client";
import { audit } from "@/lib/audit";
import { z } from "zod";

const OTP_LENGTH = 6;
const OTP_EXPIRY_MINUTES = 10;
const DEV_OTP = "123456"; // Dev mode me yeh OTP use hoga

function isDevMode(): boolean {
  return process.env.NODE_ENV === "development" && !process.env.RESEND_API_KEY;
}

function generateOtp(): string {
  // Hamesha random 6-digit OTP generate karega
  const code = crypto.randomInt(100000, 999999).toString();
  
  // Dev mode me terminal me print kar dega taaki aap copy kar sakein
  if (isDevMode()) {
    console.log(`\n🔐 =========================================`);
    console.log(`   [DEV MODE] OTP for Login/Reset is: ${code}`);
    console.log(`   =========================================\n`);
  }
  
  return code;
}

const sendOtpSchema = z.object({
  email: z.string().email("Valid email required"),
  purpose: z.enum(["LOGIN_2FA", "PASSWORD_RESET", "EMAIL_VERIFY"]),
});

export async function sendOtpAction(
  input: z.infer<typeof sendOtpSchema>
): Promise<ActionResult<{ message: string; devOtp?: string }>> {
  try {
    const data = sendOtpSchema.parse(input);

    // Rate limit: max 3 OTPs per email per hour
    const recentCount = await db.otpToken.count({
      where: {
        email: data.email,
        purpose: data.purpose,
        createdAt: { gte: addMinutes(new Date(), -60) },
      },
    });

    if (recentCount >= 3) {
      throw new AppError("RATE_LIMIT", "Too many OTP requests. Try again later.");
    }

    const code = generateOtp();
    const expiresAt = addMinutes(new Date(), OTP_EXPIRY_MINUTES);

    // Invalidate previous OTPs
    await db.otpToken.updateMany({
      where: { email: data.email, purpose: data.purpose, used: false },
      data: { used: true },
    });

    await db.otpToken.create({
      data: {
        email: data.email,
        code,
        purpose: data.purpose,
        expiresAt,
      },
    });

    // Send email (skip in dev mode without Resend)
    if (!isDevMode()) {
      const subject =
        data.purpose === "LOGIN_2FA"
          ? "Your Login OTP"
          : data.purpose === "PASSWORD_RESET"
            ? "Password Reset OTP"
            : "Email Verification OTP";

      await sendEmail({
        to: data.email,
        subject,
        html: `
          <div style="font-family:Inter,Arial,sans-serif;padding:24px;background:#09090b;color:#fafafa">
            <div style="max-width:500px;margin:auto;background:#18181b;padding:32px;border-radius:16px;border:1px solid rgba(255,255,255,.1)">
              <h2 style="margin:0 0 16px">${subject}</h2>
              <p style="color:#d4d4d8">Your OTP code is:</p>
              <div style="margin:24px 0;padding:16px;background:linear-gradient(135deg,#6366f1,#a855f7);border-radius:12px;text-align:center">
                <span style="font-size:32px;font-weight:700;letter-spacing:8px;color:#fff">${code}</span>
              </div>
              <p style="color:#a1a1aa;font-size:13px">This code expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
              <p style="color:#71717a;font-size:12px;margin-top:16px">If you didn't request this, please ignore this email.</p>
            </div>
          </div>
        `,
      });
    }

    await audit({
      action: "otp.send",
      entityType: "User",
      metadata: { email: data.email, purpose: data.purpose },
    });

    return {
      success: true,
      data: {
        message: isDevMode()
          ? `Dev mode: OTP is ${DEV_OTP}`
          : "OTP sent to your email",
        devOtp: isDevMode() ? DEV_OTP : undefined,
      },
    };
  } catch (error) {
    return { success: false, error: toErrorMessage(error, "Failed to send OTP") };
  }
}

const verifyOtpSchema = z.object({
  email: z.string().email(),
  code: z.string().length(6, "OTP must be 6 digits"),
  purpose: z.enum(["LOGIN_2FA", "PASSWORD_RESET", "EMAIL_VERIFY"]),
});

export async function verifyOtpAction(
  input: z.infer<typeof verifyOtpSchema>
): Promise<ActionResult<{ valid: boolean }>> {
  try {
    const data = verifyOtpSchema.parse(input);

    const otp = await db.otpToken.findFirst({
      where: {
        email: data.email,
        code: data.code,
        purpose: data.purpose,
        used: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!otp) {
      return { success: false, error: "Invalid or expired OTP" };
    }

    await db.otpToken.update({
      where: { id: otp.id },
      data: { used: true },
    });

    await audit({
      action: "otp.verify",
      entityType: "User",
      metadata: { email: data.email, purpose: data.purpose, success: true },
    });

    return { success: true, data: { valid: true } };
  } catch (error) {
    return { success: false, error: toErrorMessage(error, "Failed to verify OTP") };
  }
}

const resetPasswordSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
  newPassword: z.string().min(8, "Password must be 8+ characters"),
});

export async function resetPasswordAction(
  input: z.infer<typeof resetPasswordSchema>
): Promise<ActionResult> {
  try {
    const data = resetPasswordSchema.parse(input);

    // Verify OTP first
    const verifyResult = await verifyOtpAction({
      email: data.email,
      code: data.otp,
      purpose: "PASSWORD_RESET",
    });

    if (!verifyResult.success) {
      return { success: false, error: verifyResult.error || "Invalid OTP" };
    }

    if (!verifyResult.data?.valid) {
      return { success: false, error: "Invalid OTP" };
    }

    const user = await db.user.findUnique({ where: { email: data.email } });
    if (!user) {
      throw new AppError("USER_NOT_FOUND", "User not found", 404);
    }

    const passwordHash = await bcrypt.hash(data.newPassword, 10);

    await db.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    await audit({
      action: "user.password_reset",
      entityType: "User",
      entityId: user.id,
      metadata: { email: user.email },
    });

    return { success: true, message: "Password reset successfully" };
  } catch (error) {
    return { success: false, error: toErrorMessage(error, "Failed to reset password") };
  }
}