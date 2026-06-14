import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getDashboardStats } from "@/lib/dashboard.functions";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/dashboard")({ component: Dashboard });

function Dashboard() {
  const { data: stats } = useQuery({ queryKey: ["dashboard"], queryFn: () => getDashboardStats() });

  const cards = [
    { label: "Total leads", value: stats?.totalLeads ?? 0 },
    { label: "Contacted this week", value: stats?.contactedThisWeek ?? 0 },
    { label: "Win rate", value: `${stats?.winRate ?? 0}%` },
    { label: "Pipeline value", value: `AED ${(stats?.pipelineValue ?? 0).toLocaleString()}` },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label} className="p-5">
            <div className="text-sm text-slate-500">{c.label}</div>
            <div className="mt-2 text-3xl font-semibold text-slate-900">{c.value}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
