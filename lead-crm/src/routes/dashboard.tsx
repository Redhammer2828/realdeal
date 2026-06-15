import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Users, Send, Trophy, Wallet } from "lucide-react";
import { getDashboardStats } from "@/lib/dashboard.functions";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/dashboard")({ component: Dashboard });

function Dashboard() {
  const { data: stats } = useQuery({ queryKey: ["dashboard"], queryFn: () => getDashboardStats() });

  const cards = [
    { label: "Total leads", value: stats?.totalLeads ?? 0, icon: Users, tint: "#eff4ff", fg: "#2563eb" },
    { label: "Contacted this week", value: stats?.contactedThisWeek ?? 0, icon: Send, tint: "#ecfdf5", fg: "#059669" },
    { label: "Win rate", value: `${stats?.winRate ?? 0}%`, icon: Trophy, tint: "#fef3c7", fg: "#d97706" },
    { label: "Pipeline value", value: `AED ${(stats?.pipelineValue ?? 0).toLocaleString()}`, icon: Wallet, tint: "#f5f3ff", fg: "#7c3aed" },
  ];

  return (
    <div>
      <div className="mb-8 overflow-hidden rounded-3xl bg-gradient-ink p-7 text-white shadow-[var(--shadow-soft)]">
        <div className="relative z-10">
          <p className="text-sm font-medium text-white/80">Welcome back</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">Here's your pipeline</h1>
          <p className="mt-2 max-w-md text-sm text-white/80">
            Find leads, let AI plan the approach, and reach every prospect across channels.
          </p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, tint, fg }) => (
          <Card key={label} className="p-5">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ background: tint, color: fg }}
            >
              <Icon className="h-5 w-5" strokeWidth={2} />
            </div>
            <div className="mt-4 text-sm text-[var(--color-muted-foreground)]">{label}</div>
            <div className="mt-1 text-3xl font-semibold tracking-tight">{value}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
