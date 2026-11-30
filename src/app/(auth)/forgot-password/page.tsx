"use client";

import { useState } from "react";
import { Sparkles, Loader2, ArrowLeft } from "lucide-react";
import { GradientWrapper } from "@/components/shared/gradient-wrapper";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { sendOtpAction } from "@/server/actions/auth";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await sendOtpAction({
        email,
        purpose: "PASSWORD_RESET",
      });

      if (!result.success) {
        setError(result.error || "Failed to send OTP");
        setLoading(false);
        return;
      }

      setSuccess(true);
      setLoading(false);
    } catch {
      setError("Something went wrong");
      setLoading(false);
    }
  }

  if (success) {
    return (
      <GradientWrapper variant="strong">
        <div className="flex min-h-screen items-center justify-center p-4">
          <Card className="glass-card w-full max-w-md border-white/10">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold text-white">Check Your Email</CardTitle>
              <CardDescription className="text-white/60">
                We've sent an OTP to <span className="text-white">{email}</span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href={`/verify-otp?email=${encodeURIComponent(email)}&purpose=PASSWORD_RESET`}>
                <Button className="gradient-button w-full text-white">Enter OTP</Button>
              </Link>
              {process.env.NODE_ENV === "development" && !process.env.RESEND_API_KEY && (
                <p className="mt-4 text-center text-xs text-amber-400">
                  Dev mode: OTP is <strong>123456</strong>
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </GradientWrapper>
    );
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
            <CardTitle className="text-2xl font-bold text-white">Forgot Password</CardTitle>
            <CardDescription className="text-white/60">
              Enter your email to receive a reset code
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
                <Label className="text-white/80">Email</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="border-white/10 bg-white/5 text-white"
                />
              </div>
              <Button type="submit" disabled={loading} className="gradient-button w-full text-white">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Send Reset Code"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </GradientWrapper>
  );
}