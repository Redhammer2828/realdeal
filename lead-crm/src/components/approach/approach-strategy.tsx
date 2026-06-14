import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Workflow, CalendarPlus, Copy, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { channelLabel, type Channel } from "@/lib/constants";
import {
  generateApproachStrategy,
  scheduleApproachSteps,
  type ApproachStep,
} from "@/lib/strategy.functions";
import { scheduleApproachEmails } from "@/lib/email.functions";

const CHANNEL_TONE: Record<Channel, string> = {
  linkedin: "bg-blue-50 text-blue-700",
  email: "bg-violet-50 text-violet-700",
  whatsapp: "bg-emerald-50 text-emerald-700",
};

export function ApproachStrategy({ leadId, leadEmail }: { leadId: string; leadEmail: string | null }) {
  const qc = useQueryClient();
  const [steps, setSteps] = useState<ApproachStep[] | null>(null);
  const [source, setSource] = useState<"ai" | "default" | null>(null);

  const gen = useMutation({
    mutationFn: () => generateApproachStrategy({ data: { leadId } }),
    onSuccess: (r) => { setSteps(r.steps); setSource(r.source); },
    onError: (e: Error) => toast.error(e.message),
  });

  const schedule = useMutation({
    mutationFn: async () => {
      const all = steps ?? [];
      const r = await scheduleApproachSteps({
        data: { leadId, steps: all.map((s) => ({ day: s.day, channel: s.channel, goal: s.goal })) },
      });
      let queued = 0;
      const emailSteps = all.filter((s) => s.channel === "email");
      if (leadEmail && emailSteps.length > 0) {
        const er = await scheduleApproachEmails({
          data: {
            leadId,
            toEmail: leadEmail,
            emails: emailSteps.map((s) => ({ sendInDays: s.day, goal: s.goal, message: s.message })),
          },
        });
        queued = er.queued;
      }
      return { scheduled: r.scheduled, queued };
    },
    onSuccess: (r) => {
      qc.invalidateQueries({ queryKey: ["followups", leadId] });
      qc.invalidateQueries({ queryKey: ["followups-all"] });
      qc.invalidateQueries({ queryKey: ["email-queue", leadId] });
      toast.success(
        `Scheduled ${r.scheduled} touches` +
          (r.queued > 0 ? ` · ${r.queued} emails auto-queued` : ""),
      );
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    toast.success("Message copied");
  };

  return (
    <Card className="p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <Workflow className="h-4 w-4" /> Approach strategy
        </h2>
        <Button onClick={() => gen.mutate()} disabled={gen.isPending} className="h-8">
          <Wand2 className="mr-1.5 h-4 w-4" />
          {gen.isPending ? "Building…" : steps ? "Regenerate" : "Generate plan"}
        </Button>
      </div>

      {!steps && !gen.isPending && (
        <p className="text-sm text-slate-400">
          AI builds a multi-touch sequence (channels, timing, drafted messages) tailored to this lead.
        </p>
      )}
      {gen.isPending && <p className="text-sm text-slate-400">AI is designing the sequence…</p>}

      {steps && (
        <>
          {source === "default" && (
            <p className="mb-3 text-xs text-amber-700">
              Default sequence (set LOVABLE_API_KEY for AI-tailored plans).
            </p>
          )}
          <ol className="space-y-3">
            {steps.map((s, i) => (
              <li key={i} className="rounded-lg border border-[var(--color-border)] p-3">
                <div className="mb-2 flex items-center gap-2 text-xs">
                  <span className="rounded-full bg-[var(--color-muted)] px-2 py-0.5 font-medium text-slate-600">
                    Day {s.day}
                  </span>
                  <span className={`rounded-full px-2 py-0.5 font-medium ${CHANNEL_TONE[s.channel]}`}>
                    {channelLabel(s.channel)}
                  </span>
                  <span className="text-slate-500">{s.goal}</span>
                </div>
                <p className="whitespace-pre-wrap text-sm text-slate-700">{s.message}</p>
                <button
                  className="mt-2 inline-flex items-center gap-1 text-xs text-[var(--color-primary)]"
                  onClick={() => copy(s.message)}
                >
                  <Copy className="h-3.5 w-3.5" /> Copy
                </button>
              </li>
            ))}
          </ol>

          <div className="mt-4">
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={() => schedule.mutate()}
              disabled={schedule.isPending}
            >
              <CalendarPlus className="mr-2 h-4 w-4" />
              {schedule.isPending ? "Scheduling…" : "Auto-schedule this plan"}
            </Button>
            <p className="mt-2 text-xs text-slate-500">
              {leadEmail
                ? "Email touches auto-send via Resend on schedule; LinkedIn/WhatsApp become follow-up reminders."
                : "Add a contact email to this lead to auto-send the email touches. All touches become follow-up reminders."}
            </p>
          </div>
        </>
      )}
    </Card>
  );
}
