"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { updateClientAction } from "@/server/actions/clients";

interface EditClientFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client: {
    id: string;
    companyName: string;
    contactPerson: string;
    email: string;
    phone: string;
    gstin: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
  };
}

export function EditClientForm({ open, onOpenChange, client }: EditClientFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [form, setForm] = useState({
    companyName: client.companyName,
    contactPerson: client.contactPerson,
    email: client.email,
    phone: client.phone,
    gstin: client.gstin ?? undefined,
    address: client.address ?? undefined,
    city: client.city ?? undefined,
    state: client.state ?? undefined,
    pincode: client.pincode ?? undefined,
  });

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value || undefined }));
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const res = await updateClientAction(client.id, form);

    setLoading(false);
    if (res.success) {
      setSuccess("Client updated successfully!");
      router.refresh();
      setTimeout(() => {
        onOpenChange(false);
        setSuccess(null);
      }, 1500);
    } else {
      setError(res.error || "Failed to update");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card max-w-2xl border-white/10 bg-zinc-900 text-white max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="gradient-text text-xl">Edit Client Details</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-white/80">Company Name</Label>
              <Input
                value={form.companyName}
                onChange={(e) => setForm((prev) => ({ ...prev, companyName: e.target.value }))}
                className="border-white/10 bg-white/5 text-white"
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="text-white/80">Contact Person</Label>
              <Input
                value={form.contactPerson}
                onChange={(e) => setForm((prev) => ({ ...prev, contactPerson: e.target.value }))}
                className="border-white/10 bg-white/5 text-white"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-white/80">Email</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                className="border-white/10 bg-white/5 text-white"
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="text-white/80">Phone</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                className="border-white/10 bg-white/5 text-white"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-white/80">GSTIN (Optional)</Label>
            <Input
              value={form.gstin ?? ""}
              onChange={(e) => handleChange("gstin", e.target.value)}
              className="border-white/10 bg-white/5 text-white"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-white/80">Address</Label>
            <Input
              value={form.address ?? ""}
              onChange={(e) => handleChange("address", e.target.value)}
              className="border-white/10 bg-white/5 text-white"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-white/80">City</Label>
              <Input
                value={form.city ?? ""}
                onChange={(e) => handleChange("city", e.target.value)}
                className="border-white/10 bg-white/5 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-white/80">State</Label>
              <Input
                value={form.state ?? ""}
                onChange={(e) => handleChange("state", e.target.value)}
                className="border-white/10 bg-white/5 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-white/80">Pincode</Label>
              <Input
                value={form.pincode ?? ""}
                onChange={(e) => handleChange("pincode", e.target.value)}
                className="border-white/10 bg-white/5 text-white"
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}
          {success && <p className="text-sm text-emerald-400">{success}</p>}

          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="border-white/10 text-white hover:bg-white/10">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="gradient-button text-white">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save Changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}