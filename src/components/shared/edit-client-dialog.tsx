"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";
import { EditClientForm } from "@/components/forms/edit-client-form";

interface EditClientDialogProps {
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

export function EditClientDialog({ client }: EditClientDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)} className="gradient-button text-white">
        <Edit className="mr-2 h-4 w-4" /> Edit Client
      </Button>
      <EditClientForm open={open} onOpenChange={setOpen} client={client} />
    </>
  );
}