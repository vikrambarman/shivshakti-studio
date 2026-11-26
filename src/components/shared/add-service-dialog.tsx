"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { AddServiceForm } from "@/components/forms/add-service-form";

export function AddServiceDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} className="gradient-button text-white">
        <Plus className="mr-2 h-4 w-4" /> Add Service
      </Button>
      <AddServiceForm open={open} onOpenChange={setOpen} />
    </>
  );
}