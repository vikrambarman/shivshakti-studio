"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CreateProposalForm } from "@/components/forms/create-proposal-form";

interface ClientOption {
  id: string;
  companyName: string;
}
interface ServiceOption {
  id: string;
  name: string;
  basePrice: number;
}

export function CreateProposalDialog({
  clients,
  services,
}: {
  clients: ClientOption[];
  services: ServiceOption[];
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <>
      <Button onClick={() => setOpen(true)} className="gradient-button text-white">
        <Plus className="mr-2 h-4 w-4" /> New Proposal
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="glass-card max-h-[90vh] max-w-3xl overflow-y-auto border-white/10 bg-zinc-900 text-white">
          <DialogHeader>
            <DialogTitle className="gradient-text text-xl">Create New Proposal</DialogTitle>
          </DialogHeader>
          <CreateProposalForm
            clients={clients}
            services={services}
            onSuccess={() => {
              setOpen(false);
              router.refresh();
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}