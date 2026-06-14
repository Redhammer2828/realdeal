import { createServerFn } from "@tanstack/react-start";
import { generateText } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";
import { supabase } from "@/integrations/supabase/client";
import { CHANNELS, OCTAPUS_SERVICES } from "@/lib/constants";

export interface ApproachStep {
  day: number; // days after start
  channel: "linkedin" | "email" | "whatsapp";
  goal: string; // what this touch tries to achieve
  message: string; // drafted message
}

const StepSchema = z.object({
  day: z.number().int().min(0).max(60),
  channel: z.enum(CHANNELS),
  goal: z.string().min(1),
  message: z.string().min(1),
});

const GenerateInput = z.object({ leadId: z.string().uuid() });

function buildStrategyPrompt(lead: {
  company_name: string;
  industry: string | null;
  website: string | null;
  contact_name: string | null;
}): string {
  return [
    "You are an outbound sales strategist for Octapus.ae, a premium UAE digital agency",
    "offering: " + OCTAPUS_SERVICES.join(", ") + ".",
    "",
    "Design a multi-touch outreach sequence to win this prospect:",
    `- Company: ${lead.company_name}`,
    lead.industry ? `- Industry: ${lead.industry}` : "",
    lead.website ? `- Website: ${lead.website}` : "",
    lead.contact_name ? `- Contact: ${lead.contact_name}` : "",
    "",
    "Create 4-6 touches spread over ~2-3 weeks, mixing channels (linkedin, email, whatsapp).",
    "Start soft (build rapport), add value, then a clear ask, then a polite break-up.",
    "Tone fits the UAE market: warm, professional, not pushy.",
    "",
    "Return ONLY a JSON array, no prose, no code fences. Each element:",
    "{",
    '  "day": number (0 = first touch, then cadence offsets),',
    '  "channel": "linkedin" | "email" | "whatsapp",',
    '  "goal": string (short, what this touch achieves),',
    '  "message": string (the actual drafted message, ready to send)',
    "}",
    "Order by day ascending.",
  ].filter(Boolean).join("\n");
}

function fallbackSequence(companyName: string, contact: string | null): ApproachStep[] {
  const name = contact || "there";
  return [
    { day: 0, channel: "linkedin", goal: "Connect & build rapport",
      message: `Hi ${name}, I came across ${companyName} and really liked what you're building. I work with UAE businesses at Octapus.ae on their digital presence — would love to connect.` },
    { day: 2, channel: "whatsapp", goal: "Light intro + value",
      message: `Hi ${name}, this is from Octapus.ae. I had a quick idea that could help ${companyName} attract more customers online. Mind if I share it?` },
    { day: 5, channel: "email", goal: "Deliver value + soft ask",
      message: `Subject: A quick idea for ${companyName}\n\nHi ${name},\n\nI took a look at ${companyName} and spotted a couple of easy wins to bring in more business online. At Octapus.ae we help UAE brands with exactly this. Open to a 15-minute call this week?\n\nBest,\nOctapus team` },
    { day: 9, channel: "whatsapp", goal: "Follow-up nudge",
      message: `Hi ${name}, just floating my note back up — happy to send a short example of what we'd do for ${companyName}. Worth a quick chat?` },
    { day: 14, channel: "email", goal: "Polite break-up",
      message: `Subject: Should I close the loop?\n\nHi ${name},\n\nHaven't heard back, so I'll assume the timing isn't right. If things change and ${companyName} wants to grow online, we're here.\n\nBest,\nOctapus team` },
  ];
}

/**
 * AI-generated multi-touch approach strategy for a lead.
 * Falls back to a sensible default sequence when no API key / bad output.
 */
export const generateApproachStrategy = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => GenerateInput.parse(i))
  .handler(async ({ data }): Promise<{ steps: ApproachStep[]; source: "ai" | "default" }> => {
    const { data: lead, error } = await supabase
      .from("leads")
      .select("company_name, industry, website, contact_name")
      .eq("id", data.leadId)
      .single();
    if (error || !lead) throw new Error("Lead not found");

    const key = process.env.LOVABLE_API_KEY;
    if (key) {
      try {
        const gateway = createLovableAiGatewayProvider(key);
        const { text } = await generateText({
          model: gateway("google/gemini-3-flash-preview"),
          prompt: buildStrategyPrompt(lead),
        });
        const fenced = text.replace(/```(?:json)?/gi, "").trim();
        const s = fenced.indexOf("[");
        const e = fenced.lastIndexOf("]");
        if (s !== -1 && e !== -1) {
          const steps = z.array(StepSchema).parse(JSON.parse(fenced.slice(s, e + 1)))
            .sort((a, b) => a.day - b.day);
          if (steps.length > 0) return { steps, source: "ai" };
        }
      } catch {
        // fall through
      }
    }
    return { steps: fallbackSequence(lead.company_name, lead.contact_name), source: "default" };
  });

const ScheduleInput = z.object({
  leadId: z.string().uuid(),
  steps: z.array(z.object({
    day: z.number().int().min(0),
    channel: z.enum(CHANNELS),
    goal: z.string().min(1),
  })).min(1),
});

/**
 * Auto-schedule the approach plan: one follow-up per step,
 * due_date = today + step.day. This is the "automated cadence" —
 * the system queues every touch and surfaces it on /follow-ups when due.
 */
export const scheduleApproachSteps = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => ScheduleInput.parse(i))
  .handler(async ({ data }) => {
    const today = new Date();
    const rows = data.steps.map((step) => {
      const due = new Date(today);
      due.setDate(due.getDate() + step.day);
      return {
        lead_id: data.leadId,
        due_date: due.toISOString().slice(0, 10),
        note: `[${step.channel}] ${step.goal}`,
      };
    });
    const { error } = await supabase.from("follow_ups").insert(rows);
    if (error) throw new Error(error.message);
    return { ok: true, scheduled: rows.length };
  });
