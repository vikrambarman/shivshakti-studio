"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createServiceSchema, type CreateServiceInput } from "@/server/validations/catalog";
import { createService } from "@/server/actions/catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { calculateMargin } from "@/lib/utils";

export function AddServiceForm({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [loading, setLoading] = useState(false);
  const [margin, setMargin] = useState(0);

  const { register, handleSubmit, reset, watch } = useForm<CreateServiceInput>({
    resolver: zodResolver(createServiceSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "ThirdParty",
      basePrice: 0,
      internalCost: 0,
      billingCycle: "ANNUALLY",
    },
  });

  const basePrice = watch("basePrice") || 0;
  const internalCost = watch("internalCost") || 0;

  useEffect(() => {
    setMargin(calculateMargin(Number(basePrice), Number(internalCost)));
  }, [basePrice, internalCost]);

  async function onSubmit(data: CreateServiceInput) {
    setLoading(true);
    const result = await createService(data);
    setLoading(false);
    if (result.success) {
      reset();
      onOpenChange(false);
    } else {
      alert(result.error);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card border-white/10 bg-zinc-900 text-white">
        <DialogHeader>
          <DialogTitle className="gradient-text text-xl">Add New Service</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Service Name</Label>
              <Input {...register("name")} placeholder="e.g., .com Domain" className="bg-white/5 border-white/10 text-white" />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <select {...register("category")} className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50">
                <option value="Hosting">Hosting</option>
                <option value="AMC">AMC</option>
                <option value="ThirdParty">Third Party</option>
                <option value="Development">Development</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Client Price (₹)</Label>
              <Input type="number" {...register("basePrice", { valueAsNumber: true })} className="bg-white/5 border-white/10 text-white" />
            </div>
            <div className="space-y-2">
              <Label>Your Cost (₹)</Label>
              <Input type="number" {...register("internalCost", { valueAsNumber: true })} className="bg-white/5 border-white/10 text-white" />
            </div>
          </div>

          <div className="rounded-lg bg-indigo-500/10 border border-indigo-500/20 p-3 flex justify-between items-center">
            <span className="text-sm text-indigo-300">Estimated Profit Margin:</span>
            <span className="text-lg font-bold text-indigo-400">{margin.toFixed(1)}%</span>
          </div>

          <div className="space-y-2">
            <Label>Billing Cycle</Label>
            <select {...register("billingCycle")} className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:outline-none">
              <option value="ONE_TIME">One Time</option>
              <option value="MONTHLY">Monthly</option>
              <option value="ANNUALLY">Annually</option>
            </select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="border-white/10 text-white hover:bg-white/10">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="gradient-button text-white">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Service
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}