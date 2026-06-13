import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { listLeads } from "@/lib/leads.functions";
import { KanbanBoard } from "@/components/leads/kanban-board";
import { AddLeadDialog } from "@/components/leads/add-lead-dialog";

export const Route = createFileRoute("/leads/")({ component: LeadsPage });

function LeadsPage() {
  const { data: leads, isLoading } = useQuery({
    queryKey: ["leads"],
    queryFn: () => listLeads(),
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Leads</h1>
        <AddLeadDialog />
      </div>
      {isLoading ? <p className="text-slate-500">Loading…</p> : <KanbanBoard leads={leads ?? []} />}
    </div>
  );
}
