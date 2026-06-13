import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LeadForm, type LeadFormValues } from "./lead-form";
import { createLead } from "@/lib/leads.functions";

export function AddLeadDialog() {
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: (v: LeadFormValues) =>
      createLead({
        data: {
          company_name: v.company_name,
          industry: v.industry || undefined,
          website: v.website || undefined,
          contact_name: v.contact_name || undefined,
          contact_email: v.contact_email || undefined,
          contact_phone: v.contact_phone || undefined,
          linkedin_url: v.linkedin_url || undefined,
          source: v.source || undefined,
          estimated_value: v.estimated_value ? Number(v.estimated_value) : undefined,
        },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leads"] });
      toast.success("Lead added");
      setOpen(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button>Add Lead</Button></DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-auto">
        <DialogHeader><DialogTitle>New Lead</DialogTitle></DialogHeader>
        <LeadForm onSubmit={(v) => mutation.mutate(v)} submitLabel="Create lead" />
      </DialogContent>
    </Dialog>
  );
}
