import { describe, it, expect } from "vitest";
import {
  PIPELINE_STAGES,
  CHANNELS,
  OCTAPUS_SERVICES,
  stageLabel,
} from "@/lib/constants";

describe("constants", () => {
  it("has six pipeline stages in order", () => {
    expect(PIPELINE_STAGES).toEqual([
      "new",
      "contacted",
      "replied",
      "proposal_sent",
      "won",
      "lost",
    ]);
  });

  it("has three outreach channels", () => {
    expect(CHANNELS).toEqual(["linkedin", "email", "whatsapp"]);
  });

  it("has eight Octapus services", () => {
    expect(OCTAPUS_SERVICES).toHaveLength(8);
    expect(OCTAPUS_SERVICES).toContain("SaaS Solutions");
  });

  it("formats stage labels for display", () => {
    expect(stageLabel("proposal_sent")).toBe("Proposal Sent");
    expect(stageLabel("new")).toBe("New");
  });
});
