"use client";

import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Sparkles, Loader2, ArrowLeft } from "lucide-react"; // ✅ ArrowLeft add kiya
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
import { sendOtpAction } from "@/server/actions/auth";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  useEffect(() => {
    if (otpSent) {
      router.push(
        `/verify-otp?email=${encodeURIComponent(email)}&callbackUrl=${encodeURIComponent(callbackUrl)}`
      );
    }
  }, [otpSent, email, callbackUrl, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password");
        setLoading(false);
        return;
      }

      const otpResult = await sendOtpAction({
        email,
        purpose: "LOGIN_2FA",
      });

      if (!otpResult.success) {
        setError(otpResult.error || "Failed to send OTP");
        setLoading(false);
        return;
      }

      setOtpSent(true);
    } catch {
      setError("Something went wrong");
      setLoading(false);
    }
  }

  return (
    <GradientWrapper variant="strong">
      <div className="flex min-h-screen items-center justify-center p-4">
        {/* ✅ 'relative' add kiya taaki absolute positioned back button sahi se kaam kare */}
        <Card className="glass-card relative w-full max-w-md border-white/10">
          
          {/* ✅ Back to Home Link (Top-Left) */}
          <Link 
            href="/" 
            className="absolute left-4 top-4 flex items-center gap-1 text-sm text-white/60 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>

          <CardHeader className="text-center pt-12"> {/* Top padding thoda badhaya taaki back button se takraye nahi */}
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl gradient-button glow-purple">
              <Sparkles className="h-7 w-7 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-white">
              Welcome Back
            </CardTitle>
            <CardDescription className="text-white/60">
              Sign in to Shivshakti Studio Portal
            </CardDescription>
          </CardHeader>
          <CardContent>
            {otpSent ? (
              <div className="flex flex-col items-center justify-center py-8 space-y-4">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
                <p className="text-sm text-white/60">
                  Redirecting to OTP verification...
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                    {error}
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-white/80">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="border-white/10 bg-white/5 text-white placeholder:text-white/40"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-white/80">
                    Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="border-white/10 bg-white/5 text-white placeholder:text-white/40"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="gradient-button w-full text-white"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>
                <div className="text-center">
                  <Link
                    href="/forgot-password"
                    className="text-xs text-white/60 hover:text-white"
                  >
                    Forgot password?
                  </Link>
                </div>
                <p className="text-center text-xs text-white/40">
                  Powered by Shivshakti Computer Academy
                </p>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </GradientWrapper>
  );
}