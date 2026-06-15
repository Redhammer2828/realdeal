import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Lead } from "@/integrations/supabase/types";
import { PIPELINE_STAGES, stageLabel, type PipelineStage } from "@/lib/constants";
import { updateLead } from "@/lib/leads.functions";
import { LeadCard } from "./lead-card";

const STAGE_DOT: Record<PipelineStage, string> = {
  new: "#6366f1",
  contacted: "#0ea5e9",
  replied: "#f59e0b",
  proposal_sent: "#8b5cf6",
  won: "#10b981",
  lost: "#ef4444",
};

export function KanbanBoard({ leads }: { leads: Lead[] }) {
  const qc = useQueryClient();
  const move = useMutation({
    mutationFn: (args: { id: string; stage: PipelineStage }) =>
      updateLead({ data: { id: args.id, patch: { pipeline_stage: args.stage } } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["leads"] }),
  });

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {PIPELINE_STAGES.map((stage) => {
        const inStage = leads.filter((l) => l.pipeline_stage === stage);
        return (
          <div
            key={stage}
            className="flex w-64 shrink-0 flex-col gap-2.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-muted)]/60 p-3"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              const id = e.dataTransfer.getData("text/plain");
              if (id) move.mutate({ id, stage });
            }}
          >
            <div className="flex items-center justify-between px-1.5 pt-1 text-sm font-semibold text-[var(--color-foreground)]">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ background: STAGE_DOT[stage] }} />
                {stageLabel(stage)}
              </span>
              <span className="rounded-full bg-white px-2 text-xs font-medium text-[var(--color-muted-foreground)]">
                {inStage.length}
              </span>
            </div>
            {inStage.map((lead) => (
              <div
                key={lead.id}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("text/plain", lead.id)}
              >
                <LeadCard lead={lead} />
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
