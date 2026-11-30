"use client";

import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createProposalSchema, type CreateProposalInput } from "@/server/validations/proposals";
import { createProposal } from "@/server/actions/proposals";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Plus, Trash2, Calculator } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface ClientOption {
  id: string;
  companyName: string;
}

interface ServiceOption {
  id: string;
  name: string;
  basePrice: number;
}

export function CreateProposalForm({ 
  clients, 
  services, 
  onSuccess 
}: { 
  clients: ClientOption[]; 
  services: ServiceOption[]; 
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [totals, setTotals] = useState({ subtotal: 0, tax: 0, total: 0 });

    const { register, control, handleSubmit, watch, setValue } = useForm<CreateProposalInput>({
    resolver: zodResolver(createProposalSchema),
    defaultValues: {
      clientId: "",
      title: "",
      timelineDays: 15,
      taxRate: 18, // Default value yahan set karein
      lineItems: [{ name: "", quantity: 1, unitPrice: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "lineItems",
  });

  const lineItems = watch("lineItems");
  const taxRate = watch("taxRate") || 18;

  // Auto-calculate totals whenever line items or tax rate changes
  useEffect(() => {
    let subtotal = 0;
    lineItems.forEach(item => {
      subtotal += (item.quantity || 0) * (item.unitPrice || 0);
    });
    const tax = (subtotal * taxRate) / 100;
    setTotals({ subtotal, tax, total: subtotal + tax });
  }, [lineItems, taxRate]);

  const handleServiceSelect = (index: number, serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    if (service) {
      setValue(`lineItems.${index}.name`, service.name);
      setValue(`lineItems.${index}.unitPrice`, service.basePrice);
      setValue(`lineItems.${index}.serviceId`, serviceId);
    }
  };

  async function onSubmit(data: CreateProposalInput) {
    setLoading(true);
    const result = await createProposal(data);
    setLoading(false);
    if (result.success) {
      onSuccess();
    } else {
      alert(result.error);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Header Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Select Client</Label>
          <select {...register("clientId")} className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50">
            <option value="">-- Choose Client --</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.companyName}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <Label>Proposal Title</Label>
          <Input {...register("title")} placeholder="e.g., E-commerce Website" className="bg-white/5 border-white/10 text-white" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Estimated Timeline (Days)</Label>
          <Input type="number" {...register("timelineDays", { valueAsNumber: true })} className="bg-white/5 border-white/10 text-white" />
        </div>
        <div className="space-y-2">
          <Label>GST Rate (%)</Label>
          <Input type="number" {...register("taxRate", { valueAsNumber: true })} className="bg-white/5 border-white/10 text-white" />
        </div>
      </div>

      {/* Line Items */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-base">Services & Line Items</Label>
          <Button type="button" variant="outline" size="sm" onClick={() => append({ name: "", quantity: 1, unitPrice: 0 })} className="border-white/10 text-white hover:bg-white/10">
            <Plus className="h-4 w-4 mr-1" /> Add Item
          </Button>
        </div>

        <div className="glass-card border-white/10 bg-white/5 rounded-lg overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-white/5 text-white/70 border-b border-white/10">
              <tr>
                <th className="px-4 py-3">Service / Item</th>
                <th className="px-4 py-3 w-24">Qty</th>
                <th className="px-4 py-3 w-32">Unit Price (₹)</th>
                <th className="px-4 py-3 w-32 text-right">Total (₹)</th>
                <th className="px-4 py-3 w-16"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {fields.map((field, index) => (
                <tr key={field.id}>
                  <td className="px-4 py-3">
                    <select 
                      className="w-full bg-transparent text-white text-sm focus:outline-none"
                      onChange={(e) => handleServiceSelect(index, e.target.value)}
                      value={lineItems[index].serviceId || ""}
                    >
                      <option value="">Custom Item</option>
                      {services.map(s => <option key={s.id} value={s.id}>{s.name} (₹{s.basePrice})</option>)}
                    </select>
                    <input 
                      {...register(`lineItems.${index}.name`)} 
                      placeholder="Or type custom name" 
                      className="w-full bg-transparent text-white/60 text-xs mt-1 focus:outline-none border-b border-white/10 pb-1" 
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input type="number" {...register(`lineItems.${index}.quantity`, { valueAsNumber: true })} className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-white text-center" />
                  </td>
                  <td className="px-4 py-3">
                    <input type="number" {...register(`lineItems.${index}.unitPrice`, { valueAsNumber: true })} className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-white text-right" />
                  </td>
                  <td className="px-4 py-3 text-right text-white font-medium">
                    {formatCurrency((lineItems[index].quantity || 0) * (lineItems[index].unitPrice || 0))}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button type="button" onClick={() => remove(index)} className="text-red-400 hover:text-red-300">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Totals Summary */}
      <div className="glass-card border-white/10 bg-indigo-500/5 rounded-lg p-4 flex flex-col items-end gap-2">
        <div className="flex justify-between w-full max-w-xs text-sm">
          <span className="text-white/70">Subtotal:</span>
          <span className="text-white font-medium">{formatCurrency(totals.subtotal)}</span>
        </div>
        <div className="flex justify-between w-full max-w-xs text-sm">
          <span className="text-white/70">GST ({taxRate}%):</span>
          <span className="text-white font-medium">{formatCurrency(totals.tax)}</span>
        </div>
        <div className="border-t border-white/10 w-full max-w-xs my-1"></div>
        <div className="flex justify-between w-full max-w-xs text-lg font-bold">
          <span className="gradient-text">Total Amount:</span>
          <span className="gradient-text">{formatCurrency(totals.total)}</span>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Notes / Terms & Conditions</Label>
        <textarea {...register("notes")} rows={3} placeholder="e.g., 50% advance payment required..." className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50" />
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onSuccess} className="border-white/10 text-white hover:bg-white/10">
          Cancel
        </Button>
        <Button type="submit" disabled={loading} className="gradient-button text-white">
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          <Calculator className="mr-2 h-4 w-4" />
          Generate Proposal
        </Button>
      </div>
    </form>
  );
}