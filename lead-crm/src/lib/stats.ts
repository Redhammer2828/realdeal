import type { Lead } from "@/integrations/supabase/types";

export interface DashboardStats {
  totalLeads: number;
  contactedThisWeek: number;
  winRate: number;
  pipelineValue: number;
}

const OPEN_STAGES = new Set(["new", "contacted", "replied", "proposal_sent"]);
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function calcDashboardStats(leads: Lead[], now: Date): DashboardStats {
  const totalLeads = leads.length;

  const contactedThisWeek = leads.filter((l) => {
    if (!l.last_contacted_at) return false;
    return now.getTime() - new Date(l.last_contacted_at).getTime() <= WEEK_MS;
  }).length;

  const won = leads.filter((l) => l.pipeline_stage === "won").length;
  const lost = leads.filter((l) => l.pipeline_stage === "lost").length;
  const closed = won + lost;
  const winRate = closed === 0 ? 0 : Math.round((won / closed) * 1000) / 10;

  const pipelineValue = leads
    .filter((l) => OPEN_STAGES.has(l.pipeline_stage))
    .reduce((sum, l) => sum + (l.estimated_value ?? 0), 0);

  return { totalLeads, contactedThisWeek, winRate, pipelineValue };
}
