import { createServerFn } from "@tanstack/react-start";
import { generateText } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";
import { findProspects, type Prospect } from "@/lib/mock-prospects";
import { OCTAPUS_SERVICES } from "@/lib/constants";

const DiscoverInput = z.object({
  industry: z.string().default("Any"),
  city: z.string().default("Any"),
  count: z.number().int().min(1).max(12).default(6),
});

const ProspectSchema = z.object({
  company_name: z.string().min(1),
  industry: z.string().min(1),
  city: z.string().min(1),
  contact_name: z.string().default(""),
  contact_phone: z.string().default(""),
  website: z.string().default("—"),
  estimated_value: z.number().nonnegative().default(0),
  fit_score: z.number().min(0).max(100).default(70),
  reason: z.string().default(""),
  recommended_service: z.string().default(""),
  opening_line: z.string().default(""),
});

/** Strip ```json fences / prose and pull the first JSON array out of the model output. */
function extractJsonArray(text: string): unknown {
  const fenced = text.replace(/```(?:json)?/gi, "").trim();
  const start = fenced.indexOf("[");
  const end = fenced.lastIndexOf("]");
  if (start === -1 || end === -1 || end < start) throw new Error("no JSON array found");
  return JSON.parse(fenced.slice(start, end + 1));
}

function buildPrompt(industry: string, city: string, count: number): string {
  const ind = industry === "Any" ? "any high-potential industry" : industry;
  const loc = city === "Any" ? "across the UAE (Dubai, Abu Dhabi, Sharjah)" : `in ${city}, UAE`;
  return [
    "You are a B2B lead-research assistant for Octapus.ae, a premium UAE digital agency",
    "offering: " + OCTAPUS_SERVICES.join(", ") + ".",
    "",
    `Generate ${count} realistic prospective client businesses ${loc} in ${ind}.`,
    "Favor businesses with a weak digital presence (no website, dated site, manual booking,",
    "Instagram-only) — these are the best fits for Octapus.",
    "",
    "Return ONLY a JSON array, no prose, no code fences. Each element:",
    "{",
    '  "company_name": string,',
    '  "industry": string,',
    '  "city": "Dubai" | "Abu Dhabi" | "Sharjah",',
    '  "contact_name": string (plausible owner/manager name),',
    '  "contact_phone": string (UAE format, e.g. +971 50 123 4567),',
    '  "website": string (domain or "—" if none),',
    '  "estimated_value": number (AED deal size, realistic 8000-80000),',
    '  "fit_score": number (60-99, how well they fit Octapus),',
    '  "reason": string (1 sentence: why they are a strong prospect),',
    `  "recommended_service": one of [${OCTAPUS_SERVICES.map((s) => `"${s}"`).join(", ")}],`,
    '  "opening_line": string (1 friendly, personalized outreach opener)',
    "}",
    "Make each company distinct and believable. Sort by fit_score descending.",
  ].join("\n");
}

/**
 * AI lead discovery. The model generates structured prospect data.
 * Falls back to the local mock pool when the API key is absent or the
 * model output can't be parsed, so the feature always returns something.
 *
 * Swap-in point for real data: replace the AI block with a Google Places
 * call, then run the same enrichment prompt over the real results.
 */
export const discoverLeads = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => DiscoverInput.parse(i))
  .handler(async ({ data }): Promise<{ prospects: Prospect[]; source: "ai" | "mock" }> => {
    const key = process.env.LOVABLE_API_KEY;

    if (key) {
      try {
        const gateway = createLovableAiGatewayProvider(key);
        const { text } = await generateText({
          model: gateway("google/gemini-3-flash-preview"),
          prompt: buildPrompt(data.industry, data.city, data.count),
        });
        const parsed = z.array(ProspectSchema).parse(extractJsonArray(text));
        const prospects = parsed
          .sort((a, b) => b.fit_score - a.fit_score)
          .slice(0, data.count);
        if (prospects.length > 0) return { prospects, source: "ai" };
      } catch {
        // fall through to mock
      }
    }

    const mock = findProspects({ industry: data.industry, city: data.city }).slice(0, data.count);
    return { prospects: mock, source: "mock" };
  });
