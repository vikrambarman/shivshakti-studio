"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createClientSchema, type CreateClientInput } from "@/server/validations/clients";
import { createClient } from "@/server/actions/clients";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";

export function AddClientForm({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const { register, handleSubmit, reset } = useForm<CreateClientInput>({
    resolver: zodResolver(createClientSchema),
    defaultValues: {
      companyName: "",
      contactPerson: "",
      email: "",
      phone: "",
      gstin: "",
      address: "",
      city: "Ambikapur",
      state: "Chhattisgarh",
      pincode: "",
    },
  });

  async function onSubmit(data: CreateClientInput) {
    setLoading(true);
    const result = await createClient(data);
    setLoading(false);
    
    if (result.success) {
      setSuccessMsg(result.message || "Client created successfully!");
      setTimeout(() => {
        setSuccessMsg("");
        reset();
        onOpenChange(false);
      }, 3000);
    } else {
      alert(result.error);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card border-white/10 bg-zinc-900 text-white max-w-2xl">
        <DialogHeader>
          <DialogTitle className="gradient-text text-xl">Add New Client</DialogTitle>
        </DialogHeader>
        
        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-lg text-sm">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Company Name</Label>
              <Input {...register("companyName")} className="bg-white/5 border-white/10 text-white" />
            </div>
            <div className="space-y-2">
              <Label>Contact Person</Label>
              <Input {...register("contactPerson")} className="bg-white/5 border-white/10 text-white" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Email (Login ID)</Label>
              <Input type="email" {...register("email")} className="bg-white/5 border-white/10 text-white" />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input {...register("phone")} className="bg-white/5 border-white/10 text-white" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>City</Label>
              <Input {...register("city")} className="bg-white/5 border-white/10 text-white" />
            </div>
            <div className="space-y-2">
              <Label>State</Label>
              <Input {...register("state")} className="bg-white/5 border-white/10 text-white" />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="border-white/10 text-white hover:bg-white/10">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="gradient-button text-white">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Client
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}