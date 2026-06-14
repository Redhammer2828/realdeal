import { Link } from "@tanstack/react-router";
import { LayoutDashboard, KanbanSquare, CalendarClock, Sparkles } from "lucide-react";

const items = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/find-leads", label: "Find Leads", icon: Sparkles },
  { to: "/leads", label: "Leads", icon: KanbanSquare },
  { to: "/follow-ups", label: "Follow-ups", icon: CalendarClock },
];

export function AppSidebar() {
  return (
    <aside className="flex w-64 flex-col gap-1 border-r bg-white px-4 py-6">
      <div className="mb-8 flex items-center gap-2.5 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary)] text-sm font-bold text-white shadow-[var(--shadow-soft)]">
          O
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold text-[var(--color-foreground)]">Octapus</div>
          <div className="text-xs text-[var(--color-muted-foreground)]">Lead CRM</div>
        </div>
      </div>

      <p className="mb-2 px-3 text-[0.7rem] font-semibold uppercase tracking-wider text-[var(--color-muted-foreground)]">
        Menu
      </p>
      {items.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--color-muted-foreground)] transition-colors hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)]"
          activeProps={{
            className:
              "bg-[var(--color-primary-soft)] font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)]",
          }}
        >
          <Icon className="h-[1.1rem] w-[1.1rem]" strokeWidth={2} />
          {label}
        </Link>
      ))}
    </aside>
  );
}
