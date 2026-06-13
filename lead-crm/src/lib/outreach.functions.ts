import { createServerFn } from "@tanstack/react-start";
import { generateText } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";
import { buildPitchPrompt } from "@/lib/pitch-prompt";
import { supabase } from "@/integrations/supabase/client";
import { CHANNELS } from "@/lib/constants";

const GeneratePitchInput = z.object({
  leadId: z.string().uuid(),
  channel: z.enum(CHANNELS),
  service: z.string().min(1),
});

export const generatePitch = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => GeneratePitchInput.parse(i))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");

    const { data: lead, error } = await supabase
      .from("leads")
      .select("company_name, industry, website, contact_name")
      .eq("id", data.leadId)
      .single();
    if (error || !lead) throw new Error("Lead not found");

    const prompt = buildPitchPrompt({ lead, channel: data.channel, service: data.service });

    const gateway = createLovableAiGatewayProvider(key);
    const { text } = await generateText({
      model: gateway("google/gemini-3-flash-preview"),
      prompt,
    });

    return { message: text };
  });

const SaveOutreachInput = z.object({
  leadId: z.string().uuid(),
  channel: z.enum(CHANNELS),
  service: z.string().min(1),
  message: z.string().min(1),
});

export const saveOutreach = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => SaveOutreachInput.parse(i))
  .handler(async ({ data }) => {
    const nowIso = new Date().toISOString();

    const { error: insErr } = await supabase.from("outreach").insert({
      lead_id: data.leadId,
      channel: data.channel,
      service_pitched: data.service,
      message_body: data.message,
      sent_at: nowIso,
    });
    if (insErr) throw new Error(insErr.message);

    const { error: updErr } = await supabase
      .from("leads")
      .update({ last_contacted_at: nowIso, pipeline_stage: "contacted" })
      .eq("id", data.leadId)
      .eq("pipeline_stage", "new");
    if (updErr) throw new Error(updErr.message);

    return { ok: true };
  });

const ListOutreachInput = z.object({ leadId: z.string().uuid() });

export const listOutreach = createServerFn({ method: "GET" })
  .inputValidator((i: unknown) => ListOutreachInput.parse(i))
  .handler(async ({ data }) => {
    const { data: rows, error } = await supabase
      .from("outreach")
      .select("*")
      .eq("lead_id", data.leadId)
      .order("generated_at", { ascending: false });
    if (error) throw new Error(error.message);
    return rows;
  });
