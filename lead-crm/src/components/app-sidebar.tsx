import { Link } from "@tanstack/react-router";
import { LayoutDashboard, KanbanSquare, CalendarClock, Sparkles, LogOut } from "lucide-react";
import { Wordmark } from "@/components/brand/logo";
import { supabase } from "@/integrations/supabase/client";

const items = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/find-leads", label: "Find Leads", icon: Sparkles },
  { to: "/leads", label: "Leads", icon: KanbanSquare },
  { to: "/follow-ups", label: "Follow-ups", icon: CalendarClock },
];

export function AppSidebar() {
  return (
    <aside className="flex w-64 flex-col border-r border-[var(--color-border)] bg-white/80 px-4 py-6 backdrop-blur">
      <div className="mb-8 px-1">
        <Wordmark />
      </div>

      <p className="mb-2 px-3 text-[0.7rem] font-semibold uppercase tracking-wider text-[var(--color-muted-foreground)]">
        Menu
      </p>
      <nav className="flex flex-col gap-1">
        {items.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--color-muted-foreground)] transition-colors hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)]"
            activeProps={{
              className:
                "bg-[var(--color-primary-soft)] font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)]",
            }}
          >
            <Icon className="h-[1.1rem] w-[1.1rem]" strokeWidth={2} />
            {label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto space-y-3">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-muted)]/60 p-3.5">
          <p className="text-xs font-semibold text-[var(--color-foreground)]">AI that writes your way in.</p>
          <p className="mt-1 text-[0.7rem] leading-relaxed text-[var(--color-muted-foreground)]">
            Find, score, and reach UAE leads across every channel.
          </p>
        </div>
        <button
          onClick={() => supabase.auth.signOut()}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--color-muted-foreground)] transition-colors hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)]"
        >
          <LogOut className="h-[1.1rem] w-[1.1rem]" strokeWidth={2} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
