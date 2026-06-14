import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Mail, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { listEmailQueueForLead, processEmailQueue } from "@/lib/email.functions";
import type { EmailStatus } from "@/integrations/supabase/types";

const STATUS_TONE: Record<EmailStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  sent: "bg-emerald-50 text-emerald-700",
  failed: "bg-red-50 text-red-700",
};

export function EmailAutomation({ leadId }: { leadId: string }) {
  const qc = useQueryClient();
  const { data: queue } = useQuery({
    queryKey: ["email-queue", leadId],
    queryFn: () => listEmailQueueForLead({ data: { leadId } }),
  });

  const process = useMutation({
    mutationFn: () => processEmailQueue(),
    onSuccess: (r) => {
      qc.invalidateQueries({ queryKey: ["email-queue", leadId] });
      toast.success(`Processed ${r.processed} · sent ${r.sent} · failed ${r.failed}`);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const rows = queue ?? [];

  return (
    <Card className="p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <Mail className="h-4 w-4" /> Email automation
        </h2>
        <Button onClick={() => process.mutate()} disabled={process.isPending} className="h-8">
          <Play className="mr-1.5 h-4 w-4" />
          {process.isPending ? "Sending…" : "Process due now"}
        </Button>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-slate-400">
          No emails queued. Generate an approach plan and auto-schedule it to queue email touches.
        </p>
      ) : (
        <ul className="space-y-2 text-sm">
          {rows.map((e) => (
            <li key={e.id} className="rounded-lg border border-[var(--color-border)] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-slate-800">{e.subject}</span>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_TONE[e.status]}`}>
                  {e.status}
                </span>
              </div>
              <div className="mt-1 text-xs text-slate-500">
                to {e.to_email} · {e.status === "sent" && e.sent_at
                  ? `sent ${new Date(e.sent_at).toLocaleString()}`
                  : `scheduled ${new Date(e.send_at).toLocaleString()}`}
              </div>
              {e.error && <div className="mt-1 text-xs text-red-600">{e.error}</div>}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
