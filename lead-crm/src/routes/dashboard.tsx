import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Users, Send, Trophy, Wallet, Linkedin, Mail, MessageCircle, ArrowUpRight } from "lucide-react";
import { getDashboardStats } from "@/lib/dashboard.functions";
import { Card } from "@/components/ui/card";
import { OctopusHero } from "@/components/brand/octopus-hero";

export const Route = createFileRoute("/dashboard")({ component: Dashboard });

function Dashboard() {
  const { data: stats } = useQuery({ queryKey: ["dashboard"], queryFn: () => getDashboardStats() });

  const cards = [
    { label: "Total leads", value: stats?.totalLeads ?? 0, icon: Users, tint: "#eef0ff", fg: "#4f46e5" },
    { label: "Contacted this week", value: stats?.contactedThisWeek ?? 0, icon: Send, tint: "#ecfdf5", fg: "#059669" },
    { label: "Win rate", value: `${stats?.winRate ?? 0}%`, icon: Trophy, tint: "#fef3c7", fg: "#d97706" },
    { label: "Pipeline value", value: `AED ${(stats?.pipelineValue ?? 0).toLocaleString()}`, icon: Wallet, tint: "#f5f3ff", fg: "#7c3aed" },
  ];

  return (
    <div>
      {/* Hero */}
      <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-ink p-8 text-white shadow-[0_20px_60px_-15px_rgba(79,70,229,0.5)]">
        {/* decorative pattern + blobs */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{ backgroundImage: "radial-gradient(#fff 1.2px, transparent 1.2px)", backgroundSize: "22px 22px" }}
        />
        <div className="animate-blob pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
        <div className="animate-blob pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-violet-300/20 blur-3xl" style={{ animationDelay: "-6s" }} />

        <div className="relative z-10 flex items-center justify-between gap-6">
          <div className="max-w-lg">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> Inkwell · live workspace
            </span>
            <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight text-white">
              Reach every lead,<br />on every channel.
            </h1>
            <p className="mt-3 text-sm text-white/85">
              AI finds prospects, scores them, writes the approach, and sends it for you — across LinkedIn, email, and WhatsApp.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <ChannelChip icon={Linkedin} label="LinkedIn" />
              <ChannelChip icon={Mail} label="Email" />
              <ChannelChip icon={MessageCircle} label="WhatsApp" />
            </div>
          </div>

          <div className="relative hidden shrink-0 md:block">
            <OctopusHero className="animate-float h-56 w-64 drop-shadow-2xl" />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, tint, fg }) => (
          <Card key={label} className="group relative overflow-hidden p-5">
            <div
              className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-50 blur-2xl transition-opacity group-hover:opacity-90"
              style={{ background: tint }}
            />
            <div className="relative flex items-center justify-between">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-2xl"
                style={{ background: tint, color: fg }}
              >
                <Icon className="h-5 w-5" strokeWidth={2} />
              </div>
              <ArrowUpRight className="h-4 w-4 text-[var(--color-muted-foreground)] opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
            <div className="relative mt-4 text-sm text-[var(--color-muted-foreground)]">{label}</div>
            <div className="relative mt-1 text-3xl font-bold tracking-tight">{value}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function ChannelChip({ icon: Icon, label }: { icon: typeof Mail; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
      <Icon className="h-3.5 w-3.5" /> {label}
    </span>
  );
}
