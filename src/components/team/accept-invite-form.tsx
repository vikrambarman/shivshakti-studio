"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Sparkles } from "lucide-react";
import { acceptInviteSchema, type AcceptInviteInput } from "@/server/validations/team";
import { acceptInviteAction } from "@/server/actions/team";
import type { UserRole } from "@prisma/client";

export function AcceptInviteForm({ token, email, role }: { token: string; email: string; role: UserRole }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit } = useForm<AcceptInviteInput>({
    resolver: zodResolver(acceptInviteSchema),
    defaultValues: { token, name: "", password: "" },
  });

  async function onSubmit(data: AcceptInviteInput) {
    setLoading(true);
    setError(null);
    const res = await acceptInviteAction(data);
    if (!res.success) {
      setError(res.error);
      setLoading(false);
      return;
    }
    // Auto-login after acceptance
    const signInRes = await signIn("credentials", {
      email,
      password: data.password,
      redirect: false,
    });
    setLoading(false);
    if (signInRes?.error) {
      setError("Account created but login failed. Please login manually.");
      router.push("/login");
    } else {
      router.push(role === "DEVELOPER" ? "/projects" : "/dashboard");
      router.refresh();
    }
  }

  return (
    <Card className="glass-card w-full max-w-md border-white/10">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl gradient-button glow-purple">
          <Sparkles className="h-7 w-7 text-white" />
        </div>
        <CardTitle className="text-2xl font-bold text-white">Join the Team</CardTitle>
        <CardDescription className="text-white/60">
          You've been invited as <span className="font-semibold text-white">{role}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-white/70">
            <p className="text-white/40">Email</p>
            <p className="font-medium text-white">{email}</p>
          </div>

          <div className="space-y-2">
            <Label className="text-white/80">Your Name</Label>
            <Input {...register("name")} placeholder="Full name" className="border-white/10 bg-white/5 text-white" />
          </div>

          <div className="space-y-2">
            <Label className="text-white/80">Create Password</Label>
            <Input {...register("password")} type="password" placeholder="Min 8 characters" className="border-white/10 bg-white/5 text-white" />
          </div>

          {error && <p className="text-sm text-red-300">{error}</p>}

          <Button type="submit" disabled={loading} className="gradient-button w-full text-white">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Accept & Continue
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}