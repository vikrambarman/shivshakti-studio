"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Sparkles, Loader2, ArrowLeft } from "lucide-react";
import { GradientWrapper } from "@/components/shared/gradient-wrapper";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { verifyOtpAction } from "@/server/actions/auth";
import Link from "next/link";

export default function VerifyOtpPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const purpose = (searchParams.get("purpose") || "LOGIN_2FA") as "LOGIN_2FA" | "PASSWORD_RESET";

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
            const result = await verifyOtpAction({ email, code: otp, purpose });

      if (!result.success) {
        setError(result.error || "Invalid OTP");
        setLoading(false);
        return;
      }
      if (!result.data?.valid) {
        setError("Invalid OTP");
        setLoading(false);
        return;
      }

            if (purpose === "PASSWORD_RESET") {
        router.push(`/reset-password?email=${encodeURIComponent(email)}&otp=${otp}`);
      } else {
        // Role-aware redirect
        let targetUrl = callbackUrl;
        
        if (!targetUrl || targetUrl === "/") {
          // Fetch session to check role
          const sessionRes = await fetch("/api/auth/session");
          const session = await sessionRes.json();
          
          if (session?.user?.role === "CLIENT") {
            targetUrl = "/overview";
          } else {
            targetUrl = "/dashboard";
          }
        }
        
        router.push(targetUrl);
        router.refresh();
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <GradientWrapper variant="strong">
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="glass-card w-full max-w-md border-white/10">
          <CardHeader className="text-center">
            <Link href="/login" className="absolute left-4 top-4 text-white/60 hover:text-white">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl gradient-button glow-purple">
              <Sparkles className="h-7 w-7 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-white">Verify OTP</CardTitle>
            <CardDescription className="text-white/60">
              Enter the 6-digit code sent to <span className="text-white">{email}</span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                  {error}
                </div>
              )}
              <div className="space-y-2">
                <Label className="text-white/80">OTP Code</Label>
                <Input
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="123456"
                  maxLength={6}
                  className="border-white/10 bg-white/5 text-center text-2xl tracking-widest text-white"
                  required
                />
                {/* ✅ FIX: Hardcoded text hata diya gaya hai. Ab OTP terminal me dikhega. */}
                {process.env.NODE_ENV === "development" && !process.env.RESEND_API_KEY && (
                  <p className="text-xs text-amber-400 text-center">
                    💡 Check your terminal/console for the OTP code.
                  </p>
                )}
              </div>
              <Button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="gradient-button w-full text-white"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Verify & Continue"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </GradientWrapper>
  );
}