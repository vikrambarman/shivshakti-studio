"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { InviteMemberForm } from "./invite-member-form";

export function InviteMemberDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} className="gradient-button text-white">
        <Plus className="mr-2 h-4 w-4" /> Invite Member
      </Button>
      <InviteMemberForm open={open} onOpenChange={setOpen} />
    </>
  );
}