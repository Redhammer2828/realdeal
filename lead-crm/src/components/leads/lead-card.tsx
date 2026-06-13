import { Link } from "@tanstack/react-router";
import type { Lead } from "@/integrations/supabase/types";

export function LeadCard({ lead }: { lead: Lead }) {
  return (
    <Link
      to="/leads/$id"
      params={{ id: lead.id }}
      className="block rounded-lg border bg-white p-3 shadow-sm hover:shadow-md"
    >
      <div className="font-medium text-slate-900">{lead.company_name}</div>
      {lead.industry && <div className="text-xs text-slate-500">{lead.industry}</div>}
      {lead.estimated_value ? (
        <div className="mt-2 text-xs font-medium text-[var(--color-primary)]">
          AED {lead.estimated_value.toLocaleString()}
        </div>
      ) : null}
    </Link>
  );
}
