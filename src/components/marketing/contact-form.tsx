"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, CheckCircle2 } from "lucide-react";
import { submitLeadAction, type SubmitLeadInput } from "@/server/actions/leads";
import { z } from "zod";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(10, "Valid phone number required"),
  companyName: z.string().optional(),
  message: z.string().max(2000).optional(),
});

type FormInput = z.infer<typeof formSchema>;

export function ContactForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, reset } = useForm<FormInput>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      companyName: "",
      message: "",
    },
  });

  async function onSubmit(data: FormInput) {
    setLoading(true);
    setError(null);
    const res = await submitLeadAction({ ...data, source: "website" });
    setLoading(false);
    if (res.success) {
      setSuccess(true);
      reset();
    } else {
      setError(res.error);
    }
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <CheckCircle2 className="h-16 w-16 text-emerald-400" />
        <h3 className="mt-4 text-xl font-bold text-white">Thank You!</h3>
        <p className="mt-2 text-white/60">
          We've received your message and will contact you within 24 hours.
        </p>
        <Button
          onClick={() => setSuccess(false)}
          variant="outline"
          className="mt-6 border-white/20 text-white hover:bg-white/10"
        >
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className="text-white/80">Name *</Label>
          <Input {...register("name")} placeholder="Your name" className="border-white/10 bg-white/5 text-white" />
        </div>
        <div className="space-y-2">
          <Label className="text-white/80">Email *</Label>
          <Input type="email" {...register("email")} placeholder="you@example.com" className="border-white/10 bg-white/5 text-white" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className="text-white/80">Phone *</Label>
          <Input {...register("phone")} placeholder="+91 98765 43210" className="border-white/10 bg-white/5 text-white" />
        </div>
        <div className="space-y-2">
          <Label className="text-white/80">Company Name</Label>
          <Input {...register("companyName")} placeholder="Your business" className="border-white/10 bg-white/5 text-white" />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-white/80">Message</Label>
        <textarea
          {...register("message")}
          rows={4}
          placeholder="Tell us about your project..."
          className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
      </div>

      {error && <p className="text-sm text-red-300">{error}</p>}

      <Button type="submit" disabled={loading} className="gradient-button w-full text-white">
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...
          </>
        ) : (
          "Send Message"
        )}
      </Button>

      <p className="text-center text-xs text-white/40">
        We'll respond within 24 hours. No spam, ever.
      </p>
    </form>
  );
}