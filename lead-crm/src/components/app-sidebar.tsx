import { Link } from "@tanstack/react-router";
import { LayoutDashboard, KanbanSquare, CalendarClock } from "lucide-react";

const items = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/leads", label: "Leads", icon: KanbanSquare },
  { to: "/follow-ups", label: "Follow-ups", icon: CalendarClock },
];

export function AppSidebar() {
  return (
    <aside className="flex w-60 flex-col gap-1 border-r bg-white p-4">
      <div className="mb-6 px-2 text-lg font-semibold text-[var(--color-primary)]">
        Octapus Leads
      </div>
      {items.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
          activeProps={{ className: "bg-slate-100 font-medium text-slate-900" }}
        >
          <Icon className="h-4 w-4" />
          {label}
        </Link>
      ))}
    </aside>
  );
}
