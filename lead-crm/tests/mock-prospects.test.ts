import { describe, it, expect } from "vitest";
import { findProspects } from "@/lib/mock-prospects";

describe("findProspects", () => {
  it("returns all prospects when no filter / 'Any'", () => {
    const all = findProspects({});
    expect(all.length).toBeGreaterThan(10);
    const anyAny = findProspects({ industry: "Any", city: "Any" });
    expect(anyAny.length).toBe(all.length);
  });

  it("filters by industry", () => {
    const res = findProspects({ industry: "Restaurant" });
    expect(res.length).toBeGreaterThan(0);
    expect(res.every((p) => p.industry === "Restaurant")).toBe(true);
  });

  it("filters by city", () => {
    const res = findProspects({ city: "Dubai" });
    expect(res.every((p) => p.city === "Dubai")).toBe(true);
  });

  it("filters by industry AND city together", () => {
    const res = findProspects({ industry: "Real Estate", city: "Dubai" });
    expect(res.every((p) => p.industry === "Real Estate" && p.city === "Dubai")).toBe(true);
  });

  it("sorts by fit_score descending", () => {
    const res = findProspects({});
    for (let i = 1; i < res.length; i++) {
      expect(res[i - 1].fit_score).toBeGreaterThanOrEqual(res[i].fit_score);
    }
  });
});
