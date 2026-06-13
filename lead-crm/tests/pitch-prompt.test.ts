import { describe, it, expect } from "vitest";
import { buildPitchPrompt } from "@/lib/pitch-prompt";

const lead = {
  company_name: "Bayt Restaurant",
  industry: "Restaurant",
  website: "bayt.ae",
  contact_name: "Ahmed",
};

describe("buildPitchPrompt", () => {
  it("includes company context and service in the prompt", () => {
    const prompt = buildPitchPrompt({ lead, channel: "email", service: "Website Development" });
    expect(prompt).toContain("Octapus.ae");
    expect(prompt).toContain("Bayt Restaurant");
    expect(prompt).toContain("Website Development");
    expect(prompt).toContain("Ahmed");
  });

  it("requests a subject line for email channel", () => {
    const prompt = buildPitchPrompt({ lead, channel: "email", service: "Branding" });
    expect(prompt.toLowerCase()).toContain("subject line");
    expect(prompt).toContain("200");
  });

  it("requests no subject line and ~150-200 words for linkedin", () => {
    const prompt = buildPitchPrompt({ lead, channel: "linkedin", service: "Branding" });
    expect(prompt.toLowerCase()).toContain("no subject line");
    expect(prompt).toContain("150");
  });

  it("requests short informal message ending in a question for whatsapp", () => {
    const prompt = buildPitchPrompt({ lead, channel: "whatsapp", service: "Automation" });
    expect(prompt.toLowerCase()).toContain("informal");
    expect(prompt.toLowerCase()).toContain("question");
    expect(prompt).toContain("80");
  });

  it("handles missing optional fields gracefully", () => {
    const prompt = buildPitchPrompt({
      lead: { company_name: "Acme", industry: null, website: null, contact_name: null },
      channel: "email",
      service: "Marketing Solutions",
    });
    expect(prompt).toContain("Acme");
    expect(prompt).not.toContain("null");
  });
});
