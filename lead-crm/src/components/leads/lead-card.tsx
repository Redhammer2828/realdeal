import { Link } from "@tanstack/react-router";
import type { Lead } from "@/integrations/supabase/types";

export function LeadCard({ lead }: { lead: Lead }) {
  return (
    <Link
      to="/leads/$id"
      params={{ id: lead.id }}
      className="block rounded-xl border bg-white p-3.5 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)]"
    >
      <div className="font-medium text-[var(--color-foreground)]">{lead.company_name}</div>
      {lead.industry && (
        <div className="text-xs text-[var(--color-muted-foreground)]">{lead.industry}</div>
      )}
      {lead.estimated_value ? (
        <div className="mt-2.5 inline-flex rounded-md bg-[var(--color-primary-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--color-primary)]">
          AED {lead.estimated_value.toLocaleString()}
        </div>
      ) : null}
    </Link>
  );
}
