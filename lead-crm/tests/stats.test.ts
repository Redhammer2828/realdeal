import { describe, it, expect } from "vitest";
import { calcDashboardStats } from "@/lib/stats";
import type { Lead } from "@/integrations/supabase/types";

function lead(partial: Partial<Lead>): Lead {
  return {
    id: crypto.randomUUID(),
    company_name: "X",
    industry: null, website: null, contact_name: null,
    contact_email: null, contact_phone: null, linkedin_url: null,
    pipeline_stage: "new", estimated_value: 0, source: null, notes: null,
    created_at: new Date().toISOString(), last_contacted_at: null,
    ...partial,
  };
}

describe("calcDashboardStats", () => {
  it("counts total leads", () => {
    const stats = calcDashboardStats([lead({}), lead({})], new Date("2026-06-13"));
    expect(stats.totalLeads).toBe(2);
  });

  it("counts leads contacted in the last 7 days", () => {
    const now = new Date("2026-06-13T12:00:00Z");
    const stats = calcDashboardStats(
      [
        lead({ last_contacted_at: "2026-06-10T00:00:00Z" }),
        lead({ last_contacted_at: "2026-06-01T00:00:00Z" }),
        lead({ last_contacted_at: null }),
      ],
      now,
    );
    expect(stats.contactedThisWeek).toBe(1);
  });

  it("computes win rate from won vs closed (won+lost)", () => {
    const stats = calcDashboardStats(
      [
        lead({ pipeline_stage: "won" }),
        lead({ pipeline_stage: "won" }),
        lead({ pipeline_stage: "lost" }),
        lead({ pipeline_stage: "new" }),
      ],
      new Date(),
    );
    expect(stats.winRate).toBeCloseTo(66.7, 1);
  });

  it("win rate is 0 when nothing is closed", () => {
    const stats = calcDashboardStats([lead({ pipeline_stage: "new" })], new Date());
    expect(stats.winRate).toBe(0);
  });

  it("sums pipeline value of open leads only (excludes won/lost)", () => {
    const stats = calcDashboardStats(
      [
        lead({ pipeline_stage: "new", estimated_value: 1000 }),
        lead({ pipeline_stage: "proposal_sent", estimated_value: 5000 }),
        lead({ pipeline_stage: "won", estimated_value: 9999 }),
        lead({ pipeline_stage: "lost", estimated_value: 9999 }),
      ],
      new Date(),
    );
    expect(stats.pipelineValue).toBe(6000);
  });
});
