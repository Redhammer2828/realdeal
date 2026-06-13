import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const listFollowUps = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await supabase
    .from("follow_ups")
    .select("*, leads(company_name)")
    .eq("completed", false)
    .order("due_date", { ascending: true });
  if (error) throw new Error(error.message);
  return data;
});

const ListForLeadInput = z.object({ leadId: z.string().uuid() });

export const listFollowUpsForLead = createServerFn({ method: "GET" })
  .inputValidator((i: unknown) => ListForLeadInput.parse(i))
  .handler(async ({ data }) => {
    const { data: rows, error } = await supabase
      .from("follow_ups")
      .select("*")
      .eq("lead_id", data.leadId)
      .order("due_date", { ascending: true });
    if (error) throw new Error(error.message);
    return rows;
  });

const CreateFollowUpInput = z.object({
  leadId: z.string().uuid(),
  dueDate: z.string(),
  note: z.string().optional(),
});

export const createFollowUp = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => CreateFollowUpInput.parse(i))
  .handler(async ({ data }) => {
    const { data: row, error } = await supabase
      .from("follow_ups")
      .insert({ lead_id: data.leadId, due_date: data.dueDate, note: data.note })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

const CompleteFollowUpInput = z.object({ id: z.string().uuid() });

export const completeFollowUp = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => CompleteFollowUpInput.parse(i))
  .handler(async ({ data }) => {
    const { error } = await supabase
      .from("follow_ups")
      .update({ completed: true })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
