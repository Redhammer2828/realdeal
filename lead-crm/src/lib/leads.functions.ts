import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { PIPELINE_STAGES } from "@/lib/constants";

export const listLeads = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data;
});

const GetLeadInput = z.object({ id: z.string().uuid() });

export const getLead = createServerFn({ method: "GET" })
  .inputValidator((i: unknown) => GetLeadInput.parse(i))
  .handler(async ({ data }) => {
    const { data: row, error } = await supabase
      .from("leads")
      .select("*")
      .eq("id", data.id)
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

const CreateLeadInput = z.object({
  company_name: z.string().min(1),
  industry: z.string().optional(),
  website: z.string().optional(),
  contact_name: z.string().optional(),
  contact_email: z.string().optional(),
  contact_phone: z.string().optional(),
  linkedin_url: z.string().optional(),
  estimated_value: z.number().optional(),
  source: z.string().optional(),
  notes: z.string().optional(),
});

export const createLead = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => CreateLeadInput.parse(i))
  .handler(async ({ data }) => {
    const { data: row, error } = await supabase
      .from("leads")
      .insert(data)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

const UpdateLeadInput = z.object({
  id: z.string().uuid(),
  patch: z.object({
    company_name: z.string().min(1).optional(),
    industry: z.string().nullable().optional(),
    website: z.string().nullable().optional(),
    contact_name: z.string().nullable().optional(),
    contact_email: z.string().nullable().optional(),
    contact_phone: z.string().nullable().optional(),
    linkedin_url: z.string().nullable().optional(),
    pipeline_stage: z.enum(PIPELINE_STAGES).optional(),
    estimated_value: z.number().nullable().optional(),
    source: z.string().nullable().optional(),
    notes: z.string().nullable().optional(),
  }),
});

export const updateLead = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => UpdateLeadInput.parse(i))
  .handler(async ({ data }) => {
    const { data: row, error } = await supabase
      .from("leads")
      .update(data.patch)
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

const DeleteLeadInput = z.object({ id: z.string().uuid() });

export const deleteLead = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => DeleteLeadInput.parse(i))
  .handler(async ({ data }) => {
    const { error } = await supabase.from("leads").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
