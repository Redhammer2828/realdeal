import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { sendEmail } from "@/lib/email.server";

const QueueEmailInput = z.object({
  leadId: z.string().uuid(),
  toEmail: z.string().email(),
  subject: z.string().min(1),
  body: z.string().min(1),
  sendAt: z.string().optional(), // ISO; defaults to now
});

export const queueEmail = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => QueueEmailInput.parse(i))
  .handler(async ({ data }) => {
    const { error } = await supabase.from("email_queue").insert({
      lead_id: data.leadId,
      to_email: data.toEmail,
      subject: data.subject,
      body: data.body,
      send_at: data.sendAt ?? new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Split an email draft into subject + body. Honors a leading "Subject:" line. */
export function splitSubjectBody(message: string, fallbackSubject: string): { subject: string; body: string } {
  const m = message.match(/^\s*subject:\s*(.+?)\r?\n([\s\S]*)$/i);
  if (m) return { subject: m[1].trim(), body: m[2].trim() };
  return { subject: fallbackSubject, body: message.trim() };
}

const ScheduleApproachEmailsInput = z.object({
  leadId: z.string().uuid(),
  toEmail: z.string().email(),
  emails: z.array(z.object({
    sendInDays: z.number().int().min(0),
    goal: z.string().min(1),
    message: z.string().min(1),
  })).min(1),
});

/** Queue the email-channel touches of an approach plan as real scheduled emails. */
export const scheduleApproachEmails = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => ScheduleApproachEmailsInput.parse(i))
  .handler(async ({ data }) => {
    const now = Date.now();
    const rows = data.emails.map((e) => {
      const { subject, body } = splitSubjectBody(e.message, e.goal);
      return {
        lead_id: data.leadId,
        to_email: data.toEmail,
        subject,
        body,
        send_at: new Date(now + e.sendInDays * 86400000).toISOString(),
      };
    });
    const { error } = await supabase.from("email_queue").insert(rows);
    if (error) throw new Error(error.message);
    return { queued: rows.length };
  });

const ListForLeadInput = z.object({ leadId: z.string().uuid() });

export const listEmailQueueForLead = createServerFn({ method: "GET" })
  .inputValidator((i: unknown) => ListForLeadInput.parse(i))
  .handler(async ({ data }) => {
    const { data: rows, error } = await supabase
      .from("email_queue")
      .select("*")
      .eq("lead_id", data.leadId)
      .order("send_at", { ascending: true });
    if (error) throw new Error(error.message);
    return rows;
  });

/**
 * The automation worker. Sends every pending email whose send_at has passed,
 * marks each sent/failed, and (on send) advances the lead's last_contacted_at.
 * Call from the cron API route or the manual "Process now" button.
 */
export const processEmailQueue = createServerFn({ method: "POST" }).handler(async () => {
  const nowIso = new Date().toISOString();
  const { data: due, error } = await supabase
    .from("email_queue")
    .select("*")
    .eq("status", "pending")
    .lte("send_at", nowIso);
  if (error) throw new Error(error.message);

  let sent = 0;
  let failed = 0;

  for (const item of due ?? []) {
    try {
      await sendEmail({ to: item.to_email, subject: item.subject, text: item.body });
      await supabase
        .from("email_queue")
        .update({ status: "sent", sent_at: new Date().toISOString(), error: null })
        .eq("id", item.id);
      await supabase
        .from("leads")
        .update({ last_contacted_at: new Date().toISOString() })
        .eq("id", item.lead_id);
      sent++;
    } catch (e) {
      await supabase
        .from("email_queue")
        .update({ status: "failed", error: e instanceof Error ? e.message : String(e) })
        .eq("id", item.id);
      failed++;
    }
  }

  return { processed: (due ?? []).length, sent, failed };
});
