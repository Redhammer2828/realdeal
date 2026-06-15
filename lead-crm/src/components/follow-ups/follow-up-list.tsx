import { Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { completeFollowUp } from "@/lib/follow-ups.functions";

interface Row {
  id: string;
  lead_id: string;
  due_date: string;
  note: string | null;
  leads: { company_name: string } | null;
}

export function FollowUpList({ rows, todayIso }: { rows: Row[]; todayIso: string }) {
  const qc = useQueryClient();
  const complete = useMutation({
    mutationFn: (id: string) => completeFollowUp({ data: { id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["followups-all"] }),
  });

  const overdue = rows.filter((r) => r.due_date < todayIso);
  const upcoming = rows.filter((r) => r.due_date >= todayIso);

  const Item = ({ r, overdue }: { r: Row; overdue?: boolean }) => (
    <li
      className={`flex items-center justify-between rounded-xl border bg-white px-4 py-3 shadow-[var(--shadow-card)] ${
        overdue ? "border-l-4 border-l-red-400" : ""
      }`}
    >
      <div>
        <Link to="/leads/$id" params={{ id: r.lead_id }} className="font-medium text-slate-900 hover:underline">
          {r.leads?.company_name ?? "Lead"}
        </Link>
        <div className="text-xs text-slate-500">{r.due_date}{r.note ? ` — ${r.note}` : ""}</div>
      </div>
      <button className="text-xs text-[var(--color-primary)]" onClick={() => complete.mutate(r.id)}>
        Mark done
      </button>
    </li>
  );

  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-2 text-sm font-medium text-red-600">Overdue ({overdue.length})</h2>
        <ul className="space-y-2">{overdue.map((r) => <Item key={r.id} r={r} overdue />)}</ul>
        {overdue.length === 0 && <p className="text-sm text-slate-400">Nothing overdue.</p>}
      </section>
      <section>
        <h2 className="mb-2 text-sm font-medium text-slate-700">Upcoming ({upcoming.length})</h2>
        <ul className="space-y-2">{upcoming.map((r) => <Item key={r.id} r={r} />)}</ul>
        {upcoming.length === 0 && <p className="text-sm text-slate-400">Nothing scheduled.</p>}
      </section>
    </div>
  );
}
