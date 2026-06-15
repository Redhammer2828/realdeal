import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { KanbanSquare } from "lucide-react";
import { listLeads } from "@/lib/leads.functions";
import { KanbanBoard } from "@/components/leads/kanban-board";
import { AddLeadDialog } from "@/components/leads/add-lead-dialog";
import { PageHeader } from "@/components/ui/page-header";

export const Route = createFileRoute("/leads/")({ component: LeadsPage });

function LeadsPage() {
  const { data: leads, isLoading, isError, error } = useQuery({
    queryKey: ["leads"],
    queryFn: () => listLeads(),
  });

  return (
    <div>
      <PageHeader
        icon={KanbanSquare}
        title="Leads"
        subtitle="Drag leads across your pipeline."
        action={<AddLeadDialog />}
      />
      {isLoading ? (
        <KanbanSkeleton />
      ) : isError ? (
        <ErrorState message={error instanceof Error ? error.message : "Failed to load leads"} />
      ) : (
        <KanbanBoard leads={leads ?? []} />
      )}
    </div>
  );
}

function KanbanSkeleton() {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="w-64 shrink-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-muted)]/60 p-3">
          <div className="mb-3 h-4 w-24 animate-pulse rounded bg-slate-200" />
          <div className="space-y-2">
            <div className="h-16 animate-pulse rounded-xl bg-white" />
            <div className="h-16 animate-pulse rounded-xl bg-white" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
      <p className="font-medium text-amber-800">Couldn't load leads</p>
      <p className="mt-1 text-sm text-amber-700">{message}</p>
      <p className="mt-2 text-xs text-amber-600">
        Tip: this usually means Supabase isn't configured yet. Add your keys to <code>lead-crm/.env</code> and run the migrations.
      </p>
    </div>
  );
}
