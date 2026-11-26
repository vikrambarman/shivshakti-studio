"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { AddClientForm } from "@/components/forms/add-client-form";

export function AddClientDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} className="gradient-button text-white">
        <Plus className="mr-2 h-4 w-4" /> Add Client
      </Button>
      <AddClientForm open={open} onOpenChange={setOpen} />
    </>
  );
}