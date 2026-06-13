import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export interface LeadFormValues {
  company_name: string;
  industry: string;
  website: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  linkedin_url: string;
  estimated_value: string;
  source: string;
  notes: string;
}

const EMPTY: LeadFormValues = {
  company_name: "", industry: "", website: "", contact_name: "",
  contact_email: "", contact_phone: "", linkedin_url: "",
  estimated_value: "", source: "", notes: "",
};

export function LeadForm({
  initial, onSubmit, submitLabel = "Save",
}: {
  initial?: Partial<LeadFormValues>;
  onSubmit: (v: LeadFormValues) => void;
  submitLabel?: string;
}) {
  const [v, setV] = useState<LeadFormValues>({ ...EMPTY, ...initial });
  const set = (k: keyof LeadFormValues) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setV((p) => ({ ...p, [k]: e.target.value }));

  const fields: [keyof LeadFormValues, string][] = [
    ["company_name", "Company name *"],
    ["industry", "Industry"],
    ["contact_name", "Contact name"],
    ["contact_email", "Email"],
    ["contact_phone", "WhatsApp / phone"],
    ["linkedin_url", "LinkedIn URL"],
    ["website", "Website"],
    ["estimated_value", "Estimated value (AED)"],
    ["source", "Source"],
  ];

  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => { e.preventDefault(); if (v.company_name.trim()) onSubmit(v); }}
    >
      {fields.map(([k, label]) => (
        <div key={k} className="grid gap-1">
          <Label htmlFor={k}>{label}</Label>
          <Input id={k} value={v[k]} onChange={set(k)} />
        </div>
      ))}
      <Button type="submit">{submitLabel}</Button>
    </form>
  );
}
