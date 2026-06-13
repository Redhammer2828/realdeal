# Octapus.ae Lead CRM Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an internal web app for Octapus.ae to track leads on a kanban pipeline and generate personalized AI outreach messages (LinkedIn / Email / WhatsApp) for manual sending.

**Architecture:** Standalone TanStack Start app (React 19 SSR) mirroring the octapus.ae stack. Supabase for data, AI SDK via the Lovable AI Gateway for pitch generation, TanStack Query for client data fetching, server functions (`createServerFn`) for all data + AI calls. Light theme (slate-50 bg, indigo accent).

**Tech Stack:** TanStack Start, React 19, TypeScript, Supabase, Tailwind 4 + shadcn/ui, AI SDK (`ai` + `@ai-sdk/openai-compatible`), Zod, Vitest, @tanstack/react-query.

---

## File Structure

```
lead-crm/
  package.json
  vite.config.ts
  tsconfig.json
  vitest.config.ts
  .env.example
  src/
    router.tsx
    routes/
      __root.tsx              # Layout + sidebar nav
      index.tsx               # Dashboard (redirect target)
      dashboard.tsx           # Dashboard page
      leads/
        index.tsx             # Kanban board
        $id.tsx               # Lead profile
        $id.pitch.tsx         # AI pitch generator
      follow-ups.tsx          # Follow-ups list
    integrations/
      supabase/
        client.ts             # Browser client
        types.ts              # Generated DB types
    lib/
      ai-gateway.server.ts    # Copied gateway provider
      constants.ts            # Services, stages, channels (pure)
      stats.ts                # Pure dashboard stat calculations
      pitch-prompt.ts         # Pure prompt builder per channel
      leads.functions.ts      # Server fns: CRUD leads
      outreach.functions.ts   # Server fns: pitch gen + history
      follow-ups.functions.ts # Server fns: follow-up CRUD
      dashboard.functions.ts  # Server fn: dashboard stats
    components/
      ui/                     # shadcn primitives (button, card, dialog, select, etc.)
      app-sidebar.tsx
      leads/
        kanban-board.tsx
        lead-card.tsx
        add-lead-dialog.tsx
        lead-form.tsx
      pitch/
        pitch-generator.tsx
      follow-ups/
        follow-up-list.tsx
  supabase/
    migrations/
      0001_init.sql           # leads, outreach, follow_ups tables
  tests/
    constants.test.ts
    stats.test.ts
    pitch-prompt.test.ts
```

**Decision:** Pure logic (`constants.ts`, `stats.ts`, `pitch-prompt.ts`) is extracted into separate files so it can be unit-tested without a browser or DB. Server functions and UI consume these. Tests target the pure logic and prompt construction; UI is verified manually via the dev server.

---

### Task 1: Scaffold project

**Files:**
- Create: `lead-crm/package.json`
- Create: `lead-crm/tsconfig.json`
- Create: `lead-crm/vite.config.ts`
- Create: `lead-crm/.env.example`

- [ ] **Step 1: Create package.json**

```json
{
  "name": "octapus-lead-crm",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite dev",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@ai-sdk/openai-compatible": "^2.0.48",
    "@radix-ui/react-dialog": "^1.1.15",
    "@radix-ui/react-label": "^2.1.8",
    "@radix-ui/react-select": "^2.2.6",
    "@radix-ui/react-slot": "^1.2.4",
    "@supabase/supabase-js": "^2.107.0",
    "@tailwindcss/vite": "^4.2.1",
    "@tanstack/react-query": "^5.83.0",
    "@tanstack/react-router": "^1.168.25",
    "@tanstack/react-start": "^1.167.50",
    "@tanstack/router-plugin": "^1.167.28",
    "ai": "^6.0.197",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "date-fns": "^4.1.0",
    "lucide-react": "^0.460.0",
    "react": "^19.2.0",
    "react-dom": "^19.2.0",
    "sonner": "^2.0.7",
    "tailwind-merge": "^3.5.0",
    "tailwindcss": "^4.2.1",
    "vite-tsconfig-paths": "^6.0.2",
    "zod": "^3.24.2"
  },
  "devDependencies": {
    "@types/node": "^22.16.5",
    "@types/react": "^19.2.0",
    "@types/react-dom": "^19.2.0",
    "@vitejs/plugin-react": "^5.0.4",
    "typescript": "^5.8.3",
    "vite": "^7.3.1",
    "vitest": "^2.1.8"
  }
}
```

- [ ] **Step 2: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "verbatimModuleSyntax": true,
    "noEmit": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "types": ["vite/client", "node"],
    "paths": {
      "@/*": ["./src/*"]
    },
    "baseUrl": "."
  },
  "include": ["src", "tests", "vite.config.ts", "vitest.config.ts"]
}
```

- [ ] **Step 3: Create vite.config.ts**

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsConfigPaths from "vite-tsconfig-paths";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";

export default defineConfig({
  plugins: [
    tsConfigPaths(),
    tailwindcss(),
    tanstackStart({ customViteReactPlugin: true }),
    react(),
  ],
});
```

- [ ] **Step 4: Create .env.example**

```
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
LOVABLE_API_KEY=
```

- [ ] **Step 5: Install dependencies**

Run: `cd lead-crm && npm install`
Expected: dependencies install, no peer-dep errors that block.

- [ ] **Step 6: Commit**

```bash
git add lead-crm/package.json lead-crm/tsconfig.json lead-crm/vite.config.ts lead-crm/.env.example
git commit -m "chore: scaffold lead-crm project"
```

---

### Task 2: Vitest config + first pure module (constants)

**Files:**
- Create: `lead-crm/vitest.config.ts`
- Create: `lead-crm/src/lib/constants.ts`
- Test: `lead-crm/tests/constants.test.ts`

- [ ] **Step 1: Create vitest.config.ts**

```ts
import { defineConfig } from "vitest/config";
import tsConfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsConfigPaths()],
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
```

- [ ] **Step 2: Write the failing test**

`tests/constants.test.ts`:

```ts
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
```

- [ ] **Step 3: Run test to verify it fails**

Run: `cd lead-crm && npx vitest run tests/constants.test.ts`
Expected: FAIL — cannot find module `@/lib/constants`.

- [ ] **Step 4: Write minimal implementation**

`src/lib/constants.ts`:

```ts
export const PIPELINE_STAGES = [
  "new",
  "contacted",
  "replied",
  "proposal_sent",
  "won",
  "lost",
] as const;

export type PipelineStage = (typeof PIPELINE_STAGES)[number];

export const CHANNELS = ["linkedin", "email", "whatsapp"] as const;
export type Channel = (typeof CHANNELS)[number];

export const OCTAPUS_SERVICES = [
  "SaaS Solutions",
  "Custom Software",
  "Website Development",
  "Branding",
  "Marketing Solutions",
  "Content Creation",
  "Automation",
  "Digital Business Growth",
] as const;
export type OctapusService = (typeof OCTAPUS_SERVICES)[number];

const STAGE_LABELS: Record<PipelineStage, string> = {
  new: "New",
  contacted: "Contacted",
  replied: "Replied",
  proposal_sent: "Proposal Sent",
  won: "Won",
  lost: "Lost",
};

export function stageLabel(stage: PipelineStage): string {
  return STAGE_LABELS[stage];
}

const CHANNEL_LABELS: Record<Channel, string> = {
  linkedin: "LinkedIn DM",
  email: "Cold Email",
  whatsapp: "WhatsApp",
};

export function channelLabel(channel: Channel): string {
  return CHANNEL_LABELS[channel];
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `cd lead-crm && npx vitest run tests/constants.test.ts`
Expected: PASS — 4 tests.

- [ ] **Step 6: Commit**

```bash
git add lead-crm/vitest.config.ts lead-crm/src/lib/constants.ts lead-crm/tests/constants.test.ts
git commit -m "feat: add constants module with pipeline stages, channels, services"
```

---

### Task 3: Supabase schema migration

**Files:**
- Create: `lead-crm/supabase/migrations/0001_init.sql`

- [ ] **Step 1: Write the migration**

`supabase/migrations/0001_init.sql`:

```sql
-- Pipeline stage and channel enums
create type pipeline_stage as enum ('new', 'contacted', 'replied', 'proposal_sent', 'won', 'lost');
create type outreach_channel as enum ('linkedin', 'email', 'whatsapp');

-- Leads
create table leads (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  industry text,
  website text,
  contact_name text,
  contact_email text,
  contact_phone text,
  linkedin_url text,
  pipeline_stage pipeline_stage not null default 'new',
  estimated_value numeric default 0,
  source text,
  notes text,
  created_at timestamptz not null default now(),
  last_contacted_at timestamptz
);

-- Outreach history
create table outreach (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  channel outreach_channel not null,
  service_pitched text,
  message_body text not null,
  generated_at timestamptz not null default now(),
  sent_at timestamptz,
  response_notes text
);

-- Follow-ups
create table follow_ups (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  due_date date not null,
  note text,
  completed boolean not null default false
);

create index idx_outreach_lead on outreach(lead_id);
create index idx_follow_ups_lead on follow_ups(lead_id);
create index idx_follow_ups_due on follow_ups(due_date) where completed = false;

-- Single-user internal tool: enable RLS, allow authenticated full access
alter table leads enable row level security;
alter table outreach enable row level security;
alter table follow_ups enable row level security;

create policy "authenticated full access" on leads for all to authenticated using (true) with check (true);
create policy "authenticated full access" on outreach for all to authenticated using (true) with check (true);
create policy "authenticated full access" on follow_ups for all to authenticated using (true) with check (true);
```

- [ ] **Step 2: Apply the migration**

Run it against your Supabase project (SQL editor or `supabase db push`).
Expected: 3 tables + 2 enums created, no errors.

- [ ] **Step 3: Commit**

```bash
git add lead-crm/supabase/migrations/0001_init.sql
git commit -m "feat: add Supabase schema for leads, outreach, follow_ups"
```

---

### Task 4: Supabase client + DB types

**Files:**
- Create: `lead-crm/src/integrations/supabase/types.ts`
- Create: `lead-crm/src/integrations/supabase/client.ts`

- [ ] **Step 1: Create DB types**

`src/integrations/supabase/types.ts`:

```ts
export type PipelineStage =
  | "new" | "contacted" | "replied" | "proposal_sent" | "won" | "lost";
export type OutreachChannel = "linkedin" | "email" | "whatsapp";

export interface Lead {
  id: string;
  company_name: string;
  industry: string | null;
  website: string | null;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  linkedin_url: string | null;
  pipeline_stage: PipelineStage;
  estimated_value: number | null;
  source: string | null;
  notes: string | null;
  created_at: string;
  last_contacted_at: string | null;
}

export interface Outreach {
  id: string;
  lead_id: string;
  channel: OutreachChannel;
  service_pitched: string | null;
  message_body: string;
  generated_at: string;
  sent_at: string | null;
  response_notes: string | null;
}

export interface FollowUp {
  id: string;
  lead_id: string;
  due_date: string;
  note: string | null;
  completed: boolean;
}

export interface Database {
  public: {
    Tables: {
      leads: { Row: Lead; Insert: Partial<Lead>; Update: Partial<Lead> };
      outreach: { Row: Outreach; Insert: Partial<Outreach>; Update: Partial<Outreach> };
      follow_ups: { Row: FollowUp; Insert: Partial<FollowUp>; Update: Partial<FollowUp> };
    };
  };
}
```

- [ ] **Step 2: Create the client**

`src/integrations/supabase/client.ts`:

```ts
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

function createSupabaseClient() {
  const url = import.meta.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const key =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error("Missing Supabase env vars: SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY");
  }

  return createClient<Database>(url, key, {
    auth: {
      storage: typeof window !== "undefined" ? localStorage : undefined,
      persistSession: true,
      autoRefreshToken: true,
    },
  });
}

let _supabase: ReturnType<typeof createSupabaseClient> | undefined;

export const supabase = new Proxy({} as ReturnType<typeof createSupabaseClient>, {
  get(_, prop, receiver) {
    if (!_supabase) _supabase = createSupabaseClient();
    return Reflect.get(_supabase, prop, receiver);
  },
});
```

- [ ] **Step 3: Type-check**

Run: `cd lead-crm && npx tsc --noEmit`
Expected: no errors in these files.

- [ ] **Step 4: Commit**

```bash
git add lead-crm/src/integrations/supabase/
git commit -m "feat: add Supabase client and DB types"
```

---

### Task 5: Pitch prompt builder (pure, TDD)

**Files:**
- Create: `lead-crm/src/lib/pitch-prompt.ts`
- Test: `lead-crm/tests/pitch-prompt.test.ts`

- [ ] **Step 1: Write the failing test**

`tests/pitch-prompt.test.ts`:

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd lead-crm && npx vitest run tests/pitch-prompt.test.ts`
Expected: FAIL — cannot find module `@/lib/pitch-prompt`.

- [ ] **Step 3: Write minimal implementation**

`src/lib/pitch-prompt.ts`:

```ts
import type { Channel } from "@/lib/constants";

export interface PitchLead {
  company_name: string;
  industry: string | null;
  website: string | null;
  contact_name: string | null;
}

export interface BuildPitchArgs {
  lead: PitchLead;
  channel: Channel;
  service: string;
}

const OCTAPUS_CONTEXT =
  "You are writing on behalf of Octapus.ae, a premium UAE-based digital agency offering SaaS development, custom software, websites, branding, marketing, content creation, automation, and digital business growth.";

const CHANNEL_RULES: Record<Channel, string> = {
  linkedin:
    "Channel: LinkedIn DM. Professional but warm tone. 150-200 words. No subject line. Do not be salesy or use buzzwords.",
  email:
    "Channel: Cold email. Structured and professional. Start with a subject line on its own line prefixed 'Subject:'. Body 200-250 words. Clear call to action.",
  whatsapp:
    "Channel: WhatsApp. Informal, brief, friendly. 80-100 words. No subject line. End with an open question to invite a reply.",
};

export function buildPitchPrompt({ lead, channel, service }: BuildPitchArgs): string {
  const lines = [
    OCTAPUS_CONTEXT,
    "",
    "Write a personalized outreach message to this prospect:",
    `- Company: ${lead.company_name}`,
  ];
  if (lead.industry) lines.push(`- Industry: ${lead.industry}`);
  if (lead.website) lines.push(`- Website: ${lead.website}`);
  if (lead.contact_name) lines.push(`- Contact name: ${lead.contact_name}`);
  lines.push(
    "",
    `Pitch this Octapus.ae service specifically: ${service}.`,
    "",
    CHANNEL_RULES[channel],
    "",
    "Output only the message text, ready to copy and send. No preamble, no notes.",
  );
  return lines.join("\n");
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd lead-crm && npx vitest run tests/pitch-prompt.test.ts`
Expected: PASS — 5 tests.

- [ ] **Step 5: Commit**

```bash
git add lead-crm/src/lib/pitch-prompt.ts lead-crm/tests/pitch-prompt.test.ts
git commit -m "feat: add channel-aware pitch prompt builder"
```

---

### Task 6: Dashboard stats calculator (pure, TDD)

**Files:**
- Create: `lead-crm/src/lib/stats.ts`
- Test: `lead-crm/tests/stats.test.ts`

- [ ] **Step 1: Write the failing test**

`tests/stats.test.ts`:

```ts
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
        lead({ last_contacted_at: "2026-06-10T00:00:00Z" }), // within 7d
        lead({ last_contacted_at: "2026-06-01T00:00:00Z" }), // older
        lead({ last_contacted_at: null }),                   // never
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd lead-crm && npx vitest run tests/stats.test.ts`
Expected: FAIL — cannot find module `@/lib/stats`.

- [ ] **Step 3: Write minimal implementation**

`src/lib/stats.ts`:

```ts
import type { Lead } from "@/integrations/supabase/types";

export interface DashboardStats {
  totalLeads: number;
  contactedThisWeek: number;
  winRate: number;      // percentage 0-100
  pipelineValue: number; // AED, open leads only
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd lead-crm && npx vitest run tests/stats.test.ts`
Expected: PASS — 5 tests.

- [ ] **Step 5: Run full test suite**

Run: `cd lead-crm && npm test`
Expected: PASS — all 3 test files green.

- [ ] **Step 6: Commit**

```bash
git add lead-crm/src/lib/stats.ts lead-crm/tests/stats.test.ts
git commit -m "feat: add dashboard stats calculator"
```

---

### Task 7: AI gateway provider + outreach server functions

**Files:**
- Create: `lead-crm/src/lib/ai-gateway.server.ts`
- Create: `lead-crm/src/lib/outreach.functions.ts`

- [ ] **Step 1: Copy the gateway provider**

`src/lib/ai-gateway.server.ts` — copy verbatim from
`C:\Users\Jishad\Documents\octapus_premium_git\octapus_premium\src\lib\ai-gateway.server.ts`
(the `createLovableAiGatewayProvider` function and helpers). It has no octapus-specific imports.

- [ ] **Step 2: Write outreach server functions**

`src/lib/outreach.functions.ts`:

```ts
import { createServerFn } from "@tanstack/react-start";
import { generateText } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";
import { buildPitchPrompt } from "@/lib/pitch-prompt";
import { supabase } from "@/integrations/supabase/client";
import { CHANNELS } from "@/lib/constants";

const GeneratePitchInput = z.object({
  leadId: z.string().uuid(),
  channel: z.enum(CHANNELS),
  service: z.string().min(1),
});

export const generatePitch = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => GeneratePitchInput.parse(i))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");

    const { data: lead, error } = await supabase
      .from("leads")
      .select("company_name, industry, website, contact_name")
      .eq("id", data.leadId)
      .single();
    if (error || !lead) throw new Error("Lead not found");

    const prompt = buildPitchPrompt({ lead, channel: data.channel, service: data.service });

    const gateway = createLovableAiGatewayProvider(key);
    const { text } = await generateText({
      model: gateway("google/gemini-3-flash-preview"),
      prompt,
    });

    return { message: text };
  });

const SaveOutreachInput = z.object({
  leadId: z.string().uuid(),
  channel: z.enum(CHANNELS),
  service: z.string().min(1),
  message: z.string().min(1),
});

export const saveOutreach = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => SaveOutreachInput.parse(i))
  .handler(async ({ data }) => {
    const nowIso = new Date().toISOString();

    const { error: insErr } = await supabase.from("outreach").insert({
      lead_id: data.leadId,
      channel: data.channel,
      service_pitched: data.service,
      message_body: data.message,
      sent_at: nowIso,
    });
    if (insErr) throw new Error(insErr.message);

    // Mark contacted + advance stage from 'new' to 'contacted'
    const { error: updErr } = await supabase
      .from("leads")
      .update({ last_contacted_at: nowIso, pipeline_stage: "contacted" })
      .eq("id", data.leadId)
      .eq("pipeline_stage", "new");
    if (updErr) throw new Error(updErr.message);

    return { ok: true };
  });

const ListOutreachInput = z.object({ leadId: z.string().uuid() });

export const listOutreach = createServerFn({ method: "GET" })
  .inputValidator((i: unknown) => ListOutreachInput.parse(i))
  .handler(async ({ data }) => {
    const { data: rows, error } = await supabase
      .from("outreach")
      .select("*")
      .eq("lead_id", data.leadId)
      .order("generated_at", { ascending: false });
    if (error) throw new Error(error.message);
    return rows;
  });
```

- [ ] **Step 3: Type-check**

Run: `cd lead-crm && npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add lead-crm/src/lib/ai-gateway.server.ts lead-crm/src/lib/outreach.functions.ts
git commit -m "feat: add AI gateway + outreach server functions"
```

---

### Task 8: Leads server functions

**Files:**
- Create: `lead-crm/src/lib/leads.functions.ts`

- [ ] **Step 1: Write the server functions**

`src/lib/leads.functions.ts`:

```ts
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { PIPELINE_STAGES } from "@/lib/constants";

export const listLeads = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data;
});

const GetLeadInput = z.object({ id: z.string().uuid() });

export const getLead = createServerFn({ method: "GET" })
  .inputValidator((i: unknown) => GetLeadInput.parse(i))
  .handler(async ({ data }) => {
    const { data: row, error } = await supabase
      .from("leads")
      .select("*")
      .eq("id", data.id)
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

const CreateLeadInput = z.object({
  company_name: z.string().min(1),
  industry: z.string().optional(),
  website: z.string().optional(),
  contact_name: z.string().optional(),
  contact_email: z.string().optional(),
  contact_phone: z.string().optional(),
  linkedin_url: z.string().optional(),
  estimated_value: z.number().optional(),
  source: z.string().optional(),
  notes: z.string().optional(),
});

export const createLead = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => CreateLeadInput.parse(i))
  .handler(async ({ data }) => {
    const { data: row, error } = await supabase
      .from("leads")
      .insert(data)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

const UpdateLeadInput = z.object({
  id: z.string().uuid(),
  patch: z.object({
    company_name: z.string().min(1).optional(),
    industry: z.string().nullable().optional(),
    website: z.string().nullable().optional(),
    contact_name: z.string().nullable().optional(),
    contact_email: z.string().nullable().optional(),
    contact_phone: z.string().nullable().optional(),
    linkedin_url: z.string().nullable().optional(),
    pipeline_stage: z.enum(PIPELINE_STAGES).optional(),
    estimated_value: z.number().nullable().optional(),
    source: z.string().nullable().optional(),
    notes: z.string().nullable().optional(),
  }),
});

export const updateLead = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => UpdateLeadInput.parse(i))
  .handler(async ({ data }) => {
    const { data: row, error } = await supabase
      .from("leads")
      .update(data.patch)
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

const DeleteLeadInput = z.object({ id: z.string().uuid() });

export const deleteLead = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => DeleteLeadInput.parse(i))
  .handler(async ({ data }) => {
    const { error } = await supabase.from("leads").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
```

- [ ] **Step 2: Type-check**

Run: `cd lead-crm && npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add lead-crm/src/lib/leads.functions.ts
git commit -m "feat: add leads CRUD server functions"
```

---

### Task 9: Follow-ups + dashboard server functions

**Files:**
- Create: `lead-crm/src/lib/follow-ups.functions.ts`
- Create: `lead-crm/src/lib/dashboard.functions.ts`

- [ ] **Step 1: Write follow-ups functions**

`src/lib/follow-ups.functions.ts`:

```ts
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const listFollowUps = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await supabase
    .from("follow_ups")
    .select("*, leads(company_name)")
    .eq("completed", false)
    .order("due_date", { ascending: true });
  if (error) throw new Error(error.message);
  return data;
});

const ListForLeadInput = z.object({ leadId: z.string().uuid() });

export const listFollowUpsForLead = createServerFn({ method: "GET" })
  .inputValidator((i: unknown) => ListForLeadInput.parse(i))
  .handler(async ({ data }) => {
    const { data: rows, error } = await supabase
      .from("follow_ups")
      .select("*")
      .eq("lead_id", data.leadId)
      .order("due_date", { ascending: true });
    if (error) throw new Error(error.message);
    return rows;
  });

const CreateFollowUpInput = z.object({
  leadId: z.string().uuid(),
  dueDate: z.string(), // YYYY-MM-DD
  note: z.string().optional(),
});

export const createFollowUp = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => CreateFollowUpInput.parse(i))
  .handler(async ({ data }) => {
    const { data: row, error } = await supabase
      .from("follow_ups")
      .insert({ lead_id: data.leadId, due_date: data.dueDate, note: data.note })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

const CompleteFollowUpInput = z.object({ id: z.string().uuid() });

export const completeFollowUp = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => CompleteFollowUpInput.parse(i))
  .handler(async ({ data }) => {
    const { error } = await supabase
      .from("follow_ups")
      .update({ completed: true })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
```

- [ ] **Step 2: Write dashboard function**

`src/lib/dashboard.functions.ts`:

```ts
import { createServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { calcDashboardStats } from "@/lib/stats";

export const getDashboardStats = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await supabase.from("leads").select("*");
  if (error) throw new Error(error.message);
  return calcDashboardStats(data, new Date());
});
```

- [ ] **Step 3: Type-check**

Run: `cd lead-crm && npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add lead-crm/src/lib/follow-ups.functions.ts lead-crm/src/lib/dashboard.functions.ts
git commit -m "feat: add follow-ups and dashboard server functions"
```

---

### Task 10: shadcn UI primitives + utils + global CSS (light theme)

**Files:**
- Create: `lead-crm/src/lib/utils.ts`
- Create: `lead-crm/src/styles.css`
- Create: `lead-crm/src/components/ui/button.tsx`
- Create: `lead-crm/src/components/ui/card.tsx`
- Create: `lead-crm/src/components/ui/input.tsx`
- Create: `lead-crm/src/components/ui/dialog.tsx`
- Create: `lead-crm/src/components/ui/select.tsx`
- Create: `lead-crm/src/components/ui/label.tsx`

- [ ] **Step 1: Copy utils + UI primitives from octapus.ae**

Copy these files verbatim from
`C:\Users\Jishad\Documents\octapus_premium_git\octapus_premium\src\`:
- `lib/utils.ts` → `src/lib/utils.ts`
- `components/ui/button.tsx`, `card.tsx`, `input.tsx`, `dialog.tsx`, `select.tsx`, `label.tsx`

These depend only on `@/lib/utils`, `class-variance-authority`, `clsx`, `tailwind-merge`, and Radix packages already in package.json.

- [ ] **Step 2: Create global CSS with light theme tokens**

`src/styles.css`:

```css
@import "tailwindcss";

@theme {
  --color-background: #f8fafc;     /* slate-50 */
  --color-foreground: #0f172a;     /* slate-900 */
  --color-card: #ffffff;
  --color-border: #e2e8f0;         /* slate-200 */
  --color-primary: #4f46e5;        /* indigo-600 */
  --color-primary-foreground: #ffffff;
  --color-muted: #f1f5f9;          /* slate-100 */
  --color-muted-foreground: #64748b; /* slate-500 */
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
}

* { border-color: var(--color-border); }

body {
  background: var(--color-background);
  color: var(--color-foreground);
  font-family: var(--font-sans);
}
```

- [ ] **Step 3: Adjust copied UI primitives if they reference dark tokens**

Open each copied UI file. If any hardcodes dark colors or references CSS vars not defined in `styles.css`, replace with the light tokens above (e.g. `bg-card`, `text-foreground`, `border-border`, `bg-primary`). Buttons: primary = `bg-[var(--color-primary)] text-white`.

- [ ] **Step 4: Type-check**

Run: `cd lead-crm && npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add lead-crm/src/lib/utils.ts lead-crm/src/styles.css lead-crm/src/components/ui/
git commit -m "feat: add UI primitives and light theme"
```

---

### Task 11: Router + root layout + sidebar

**Files:**
- Create: `lead-crm/src/router.tsx`
- Create: `lead-crm/src/routes/__root.tsx`
- Create: `lead-crm/src/components/app-sidebar.tsx`
- Create: `lead-crm/src/routes/index.tsx`

- [ ] **Step 1: Create the router**

`src/router.tsx`:

```tsx
import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { routeTree } from "./routeTree.gen";

export function createRouter() {
  const queryClient = new QueryClient();
  return createTanStackRouter({
    routeTree,
    context: { queryClient },
    defaultPreload: "intent",
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createRouter>;
  }
}
```

> Note: `routeTree.gen.ts` is auto-generated by the TanStack router plugin on first `vite dev`.

- [ ] **Step 2: Create the sidebar**

`src/components/app-sidebar.tsx`:

```tsx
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
```

- [ ] **Step 3: Create the root route**

`src/routes/__root.tsx`:

```tsx
import { createRootRoute, Outlet, HeadContent, Scripts } from "@tanstack/react-router";
import { Toaster } from "sonner";
import { AppSidebar } from "@/components/app-sidebar";
import appCss from "@/styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [{ charSet: "utf-8" }, { name: "viewport", content: "width=device-width, initial-scale=1" }, { title: "Octapus Lead CRM" }],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body>
        <div className="flex min-h-screen">
          <AppSidebar />
          <main className="flex-1 overflow-auto p-8"><Outlet /></main>
        </div>
        <Toaster position="top-right" />
        <Scripts />
      </body>
    </html>
  );
}
```

- [ ] **Step 4: Create index redirect**

`src/routes/index.tsx`:

```tsx
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => { throw redirect({ to: "/dashboard" }); },
});
```

- [ ] **Step 5: Run dev server to generate route tree + verify boot**

Run: `cd lead-crm && npm run dev`
Expected: server starts, `routeTree.gen.ts` generated, no compile errors. Visiting `/` redirects to `/dashboard` (will 404 on the component until Task 15 — that's fine; check the sidebar renders).

- [ ] **Step 6: Commit**

```bash
git add lead-crm/src/router.tsx lead-crm/src/routes/__root.tsx lead-crm/src/routes/index.tsx lead-crm/src/components/app-sidebar.tsx
git commit -m "feat: add router, root layout, sidebar navigation"
```

---

### Task 12: Leads kanban board + add-lead dialog

**Files:**
- Create: `lead-crm/src/components/leads/lead-card.tsx`
- Create: `lead-crm/src/components/leads/lead-form.tsx`
- Create: `lead-crm/src/components/leads/add-lead-dialog.tsx`
- Create: `lead-crm/src/components/leads/kanban-board.tsx`
- Create: `lead-crm/src/routes/leads/index.tsx`

- [ ] **Step 1: Create lead card**

`src/components/leads/lead-card.tsx`:

```tsx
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
```

- [ ] **Step 2: Create reusable lead form**

`src/components/leads/lead-form.tsx`:

```tsx
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export interface LeadFormValues {
  company_name: string;
  industry: string;
  website: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  linkedin_url: string;
  estimated_value: string;
  source: string;
  notes: string;
}

const EMPTY: LeadFormValues = {
  company_name: "", industry: "", website: "", contact_name: "",
  contact_email: "", contact_phone: "", linkedin_url: "",
  estimated_value: "", source: "", notes: "",
};

export function LeadForm({
  initial, onSubmit, submitLabel = "Save",
}: {
  initial?: Partial<LeadFormValues>;
  onSubmit: (v: LeadFormValues) => void;
  submitLabel?: string;
}) {
  const [v, setV] = useState<LeadFormValues>({ ...EMPTY, ...initial });
  const set = (k: keyof LeadFormValues) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setV((p) => ({ ...p, [k]: e.target.value }));

  const fields: [keyof LeadFormValues, string][] = [
    ["company_name", "Company name *"],
    ["industry", "Industry"],
    ["contact_name", "Contact name"],
    ["contact_email", "Email"],
    ["contact_phone", "WhatsApp / phone"],
    ["linkedin_url", "LinkedIn URL"],
    ["website", "Website"],
    ["estimated_value", "Estimated value (AED)"],
    ["source", "Source"],
  ];

  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => { e.preventDefault(); if (v.company_name.trim()) onSubmit(v); }}
    >
      {fields.map(([k, label]) => (
        <div key={k} className="grid gap-1">
          <Label htmlFor={k}>{label}</Label>
          <Input id={k} value={v[k]} onChange={set(k)} />
        </div>
      ))}
      <Button type="submit">{submitLabel}</Button>
    </form>
  );
}
```

- [ ] **Step 3: Create add-lead dialog**

`src/components/leads/add-lead-dialog.tsx`:

```tsx
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LeadForm, type LeadFormValues } from "./lead-form";
import { createLead } from "@/lib/leads.functions";

export function AddLeadDialog() {
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: (v: LeadFormValues) =>
      createLead({
        data: {
          company_name: v.company_name,
          industry: v.industry || undefined,
          website: v.website || undefined,
          contact_name: v.contact_name || undefined,
          contact_email: v.contact_email || undefined,
          contact_phone: v.contact_phone || undefined,
          linkedin_url: v.linkedin_url || undefined,
          source: v.source || undefined,
          estimated_value: v.estimated_value ? Number(v.estimated_value) : undefined,
        },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leads"] });
      toast.success("Lead added");
      setOpen(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button>Add Lead</Button></DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-auto">
        <DialogHeader><DialogTitle>New Lead</DialogTitle></DialogHeader>
        <LeadForm onSubmit={(v) => mutation.mutate(v)} submitLabel="Create lead" />
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 4: Create the kanban board**

`src/components/leads/kanban-board.tsx`:

```tsx
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Lead } from "@/integrations/supabase/types";
import { PIPELINE_STAGES, stageLabel, type PipelineStage } from "@/lib/constants";
import { updateLead } from "@/lib/leads.functions";
import { LeadCard } from "./lead-card";

export function KanbanBoard({ leads }: { leads: Lead[] }) {
  const qc = useQueryClient();
  const move = useMutation({
    mutationFn: (args: { id: string; stage: PipelineStage }) =>
      updateLead({ data: { id: args.id, patch: { pipeline_stage: args.stage } } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["leads"] }),
  });

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {PIPELINE_STAGES.map((stage) => {
        const inStage = leads.filter((l) => l.pipeline_stage === stage);
        return (
          <div
            key={stage}
            className="flex w-64 shrink-0 flex-col gap-2 rounded-xl bg-slate-100 p-3"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              const id = e.dataTransfer.getData("text/plain");
              if (id) move.mutate({ id, stage });
            }}
          >
            <div className="flex items-center justify-between px-1 text-sm font-medium text-slate-700">
              <span>{stageLabel(stage)}</span>
              <span className="text-slate-400">{inStage.length}</span>
            </div>
            {inStage.map((lead) => (
              <div
                key={lead.id}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("text/plain", lead.id)}
              >
                <LeadCard lead={lead} />
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 5: Create the leads route**

`src/routes/leads/index.tsx`:

```tsx
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { listLeads } from "@/lib/leads.functions";
import { KanbanBoard } from "@/components/leads/kanban-board";
import { AddLeadDialog } from "@/components/leads/add-lead-dialog";

export const Route = createFileRoute("/leads/")({ component: LeadsPage });

function LeadsPage() {
  const { data: leads, isLoading } = useQuery({
    queryKey: ["leads"],
    queryFn: () => listLeads(),
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Leads</h1>
        <AddLeadDialog />
      </div>
      {isLoading ? <p className="text-slate-500">Loading…</p> : <KanbanBoard leads={leads ?? []} />}
    </div>
  );
}
```

- [ ] **Step 6: Verify in browser**

Run: `cd lead-crm && npm run dev` (if not already running)
Open `/leads`. Add a lead via the dialog → it appears in the "New" column. Drag it to "Contacted" → it moves and persists on refresh.
Expected: add + drag-drop both work.

- [ ] **Step 7: Commit**

```bash
git add lead-crm/src/components/leads/ lead-crm/src/routes/leads/index.tsx
git commit -m "feat: add kanban board with add-lead and drag-drop stage moves"
```

---

### Task 13: Lead profile page

**Files:**
- Create: `lead-crm/src/routes/leads/$id.tsx`

- [ ] **Step 1: Create the lead profile route**

`src/routes/leads/$id.tsx`:

```tsx
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getLead, updateLead, deleteLead } from "@/lib/leads.functions";
import { listOutreach } from "@/lib/outreach.functions";
import { listFollowUpsForLead, createFollowUp, completeFollowUp } from "@/lib/follow-ups.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { PIPELINE_STAGES, stageLabel, channelLabel, type PipelineStage } from "@/lib/constants";

export const Route = createFileRoute("/leads/$id")({ component: LeadProfile });

function LeadProfile() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: lead } = useQuery({ queryKey: ["lead", id], queryFn: () => getLead({ data: { id } }) });
  const { data: outreach } = useQuery({ queryKey: ["outreach", id], queryFn: () => listOutreach({ data: { leadId: id } }) });
  const { data: followUps } = useQuery({ queryKey: ["followups", id], queryFn: () => listFollowUpsForLead({ data: { leadId: id } }) });

  const stageMut = useMutation({
    mutationFn: (stage: PipelineStage) => updateLead({ data: { id, patch: { pipeline_stage: stage } } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["lead", id] }); qc.invalidateQueries({ queryKey: ["leads"] }); },
  });

  const notesMut = useMutation({
    mutationFn: (notes: string) => updateLead({ data: { id, patch: { notes } } }),
    onSuccess: () => toast.success("Notes saved"),
  });

  const delMut = useMutation({
    mutationFn: () => deleteLead({ data: { id } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["leads"] }); navigate({ to: "/leads" }); },
  });

  const [dueDate, setDueDate] = useState("");
  const [fuNote, setFuNote] = useState("");
  const createFu = useMutation({
    mutationFn: () => createFollowUp({ data: { leadId: id, dueDate, note: fuNote || undefined } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["followups", id] }); setDueDate(""); setFuNote(""); toast.success("Follow-up added"); },
  });
  const completeFu = useMutation({
    mutationFn: (fuId: string) => completeFollowUp({ data: { id: fuId } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["followups", id] }),
  });

  const [notes, setNotes] = useState<string | null>(null);

  if (!lead) return <p className="text-slate-500">Loading…</p>;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{lead.company_name}</h1>
          {lead.industry && <p className="text-slate-500">{lead.industry}</p>}
        </div>
        <div className="flex gap-2">
          <Link to="/leads/$id/pitch" params={{ id }}>
            <Button>Generate Pitch</Button>
          </Link>
          <Button
            className="bg-red-50 text-red-600 hover:bg-red-100"
            onClick={() => { if (confirm("Delete this lead?")) delMut.mutate(); }}
          >
            Delete
          </Button>
        </div>
      </div>

      <Card className="p-4">
        <h2 className="mb-3 text-sm font-medium text-slate-700">Stage</h2>
        <div className="flex flex-wrap gap-2">
          {PIPELINE_STAGES.map((s) => (
            <button
              key={s}
              onClick={() => stageMut.mutate(s)}
              className={`rounded-full px-3 py-1 text-sm ${
                lead.pipeline_stage === s
                  ? "bg-[var(--color-primary)] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {stageLabel(s)}
            </button>
          ))}
        </div>
      </Card>

      <Card className="p-4">
        <h2 className="mb-3 text-sm font-medium text-slate-700">Contact</h2>
        <dl className="grid grid-cols-2 gap-2 text-sm">
          <Detail label="Email" value={lead.contact_email} />
          <Detail label="WhatsApp" value={lead.contact_phone} />
          <Detail label="LinkedIn" value={lead.linkedin_url} />
          <Detail label="Website" value={lead.website} />
          <Detail label="Contact" value={lead.contact_name} />
          <Detail label="Source" value={lead.source} />
        </dl>
      </Card>

      <Card className="p-4">
        <h2 className="mb-3 text-sm font-medium text-slate-700">Notes</h2>
        <textarea
          className="min-h-24 w-full rounded-lg border p-2 text-sm"
          defaultValue={lead.notes ?? ""}
          onChange={(e) => setNotes(e.target.value)}
        />
        <Button className="mt-2" onClick={() => notesMut.mutate(notes ?? lead.notes ?? "")}>
          Save notes
        </Button>
      </Card>

      <Card className="p-4">
        <h2 className="mb-3 text-sm font-medium text-slate-700">Follow-ups</h2>
        <div className="mb-3 flex gap-2">
          <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          <Input placeholder="Note" value={fuNote} onChange={(e) => setFuNote(e.target.value)} />
          <Button disabled={!dueDate} onClick={() => createFu.mutate()}>Add</Button>
        </div>
        <ul className="space-y-1 text-sm">
          {(followUps ?? []).map((fu) => (
            <li key={fu.id} className="flex items-center justify-between rounded border px-3 py-2">
              <span className={fu.completed ? "text-slate-400 line-through" : ""}>
                {fu.due_date} {fu.note ? `— ${fu.note}` : ""}
              </span>
              {!fu.completed && (
                <button className="text-xs text-[var(--color-primary)]" onClick={() => completeFu.mutate(fu.id)}>
                  Done
                </button>
              )}
            </li>
          ))}
        </ul>
      </Card>

      <Card className="p-4">
        <h2 className="mb-3 text-sm font-medium text-slate-700">Outreach history</h2>
        <ul className="space-y-2 text-sm">
          {(outreach ?? []).map((o) => (
            <li key={o.id} className="rounded border p-3">
              <div className="mb-1 text-xs text-slate-500">
                {channelLabel(o.channel)} · {o.service_pitched} · {new Date(o.generated_at).toLocaleDateString()}
              </div>
              <p className="whitespace-pre-wrap text-slate-700">{o.message_body}</p>
            </li>
          ))}
          {(outreach ?? []).length === 0 && <p className="text-slate-400">No outreach yet.</p>}
        </ul>
      </Card>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-xs text-slate-400">{label}</dt>
      <dd className="text-slate-700">{value || "—"}</dd>
    </div>
  );
}
```

- [ ] **Step 2: Verify in browser**

Open a lead from the kanban. Change stage via the pills, save notes, add a follow-up, mark it done.
Expected: all persist on refresh; outreach history shows "No outreach yet."

- [ ] **Step 3: Commit**

```bash
git add lead-crm/src/routes/leads/$id.tsx
git commit -m "feat: add lead profile page with stage, notes, follow-ups, history"
```

---

### Task 14: AI pitch generator page

**Files:**
- Create: `lead-crm/src/components/pitch/pitch-generator.tsx`
- Create: `lead-crm/src/routes/leads/$id.pitch.tsx`

- [ ] **Step 1: Create the pitch generator component**

`src/components/pitch/pitch-generator.tsx`:

```tsx
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CHANNELS, OCTAPUS_SERVICES, channelLabel, type Channel } from "@/lib/constants";
import { generatePitch, saveOutreach } from "@/lib/outreach.functions";

export function PitchGenerator({ leadId }: { leadId: string }) {
  const qc = useQueryClient();
  const [channel, setChannel] = useState<Channel>("email");
  const [service, setService] = useState<string>(OCTAPUS_SERVICES[0]);
  const [message, setMessage] = useState("");

  const gen = useMutation({
    mutationFn: () => generatePitch({ data: { leadId, channel, service } }),
    onSuccess: (r) => setMessage(r.message),
    onError: (e: Error) => toast.error(e.message),
  });

  const save = useMutation({
    mutationFn: () => saveOutreach({ data: { leadId, channel, service, message } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["outreach", leadId] });
      qc.invalidateQueries({ queryKey: ["lead", leadId] });
      qc.invalidateQueries({ queryKey: ["leads"] });
      toast.success("Marked as contacted");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const copy = async () => {
    await navigator.clipboard.writeText(message);
    toast.success("Copied to clipboard");
  };

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex gap-3">
        <Select value={channel} onValueChange={(v) => setChannel(v as Channel)}>
          <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            {CHANNELS.map((c) => <SelectItem key={c} value={c}>{channelLabel(c)}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={service} onValueChange={setService}>
          <SelectTrigger className="flex-1"><SelectValue /></SelectTrigger>
          <SelectContent>
            {OCTAPUS_SERVICES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button onClick={() => gen.mutate()} disabled={gen.isPending}>
          {gen.isPending ? "Generating…" : "Generate"}
        </Button>
      </div>

      <textarea
        className="min-h-64 w-full rounded-lg border bg-white p-3 text-sm"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Generated message appears here. Edit freely before copying."
      />

      <div className="flex gap-2">
        <Button onClick={copy} disabled={!message}>Copy</Button>
        <Button
          className="bg-emerald-600 hover:bg-emerald-700"
          onClick={() => save.mutate()}
          disabled={!message || save.isPending}
        >
          Copy &amp; Mark as Contacted
        </Button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create the pitch route**

`src/routes/leads/$id.pitch.tsx`:

```tsx
import { createFileRoute, Link } from "@tanstack/react-router";
import { PitchGenerator } from "@/components/pitch/pitch-generator";

export const Route = createFileRoute("/leads/$id/pitch")({ component: PitchPage });

function PitchPage() {
  const { id } = Route.useParams();
  return (
    <div>
      <div className="mb-6">
        <Link to="/leads/$id" params={{ id }} className="text-sm text-[var(--color-primary)]">
          ← Back to lead
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">Generate Outreach</h1>
      </div>
      <PitchGenerator leadId={id} />
    </div>
  );
}
```

- [ ] **Step 3: Verify in browser**

Ensure `LOVABLE_API_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` are set in `.env`. Open a lead → Generate Pitch → pick channel + service → Generate.
Expected: AI message appears. "Copy & Mark as Contacted" saves to outreach history, sets the lead to "Contacted", and it shows in the lead's history on the profile page.

- [ ] **Step 4: Commit**

```bash
git add lead-crm/src/components/pitch/ "lead-crm/src/routes/leads/$id.pitch.tsx"
git commit -m "feat: add AI pitch generator with copy and mark-contacted"
```

---

### Task 15: Dashboard + follow-ups pages

**Files:**
- Create: `lead-crm/src/routes/dashboard.tsx`
- Create: `lead-crm/src/components/follow-ups/follow-up-list.tsx`
- Create: `lead-crm/src/routes/follow-ups.tsx`

- [ ] **Step 1: Create the dashboard route**

`src/routes/dashboard.tsx`:

```tsx
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getDashboardStats } from "@/lib/dashboard.functions";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/dashboard")({ component: Dashboard });

function Dashboard() {
  const { data: stats } = useQuery({ queryKey: ["dashboard"], queryFn: () => getDashboardStats() });

  const cards = [
    { label: "Total leads", value: stats?.totalLeads ?? 0 },
    { label: "Contacted this week", value: stats?.contactedThisWeek ?? 0 },
    { label: "Win rate", value: `${stats?.winRate ?? 0}%` },
    { label: "Pipeline value", value: `AED ${(stats?.pipelineValue ?? 0).toLocaleString()}` },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label} className="p-5">
            <div className="text-sm text-slate-500">{c.label}</div>
            <div className="mt-2 text-3xl font-semibold text-slate-900">{c.value}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create the follow-up list component**

`src/components/follow-ups/follow-up-list.tsx`:

```tsx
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

  const Item = ({ r }: { r: Row }) => (
    <li className="flex items-center justify-between rounded-lg border bg-white px-4 py-3">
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
        <ul className="space-y-2">{overdue.map((r) => <Item key={r.id} r={r} />)}</ul>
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
```

- [ ] **Step 3: Create the follow-ups route**

`src/routes/follow-ups.tsx`:

```tsx
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { listFollowUps } from "@/lib/follow-ups.functions";
import { FollowUpList } from "@/components/follow-ups/follow-up-list";

export const Route = createFileRoute("/follow-ups")({ component: FollowUpsPage });

function FollowUpsPage() {
  const { data } = useQuery({ queryKey: ["followups-all"], queryFn: () => listFollowUps() });
  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Follow-ups</h1>
      <FollowUpList rows={(data as never) ?? []} todayIso={todayIso} />
    </div>
  );
}
```

- [ ] **Step 4: Verify in browser**

Open `/dashboard` — 4 stat cards show real numbers. Open `/follow-ups` — follow-ups created earlier appear in Overdue/Upcoming by date; "Mark done" removes them.
Expected: both pages render with live data.

- [ ] **Step 5: Commit**

```bash
git add lead-crm/src/routes/dashboard.tsx lead-crm/src/routes/follow-ups.tsx lead-crm/src/components/follow-ups/
git commit -m "feat: add dashboard and follow-ups pages"
```

---

### Task 16: Final verification pass

**Files:** none (verification only)

- [ ] **Step 1: Run the full test suite**

Run: `cd lead-crm && npm test`
Expected: PASS — constants, pitch-prompt, stats all green.

- [ ] **Step 2: Type-check the whole project**

Run: `cd lead-crm && npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Production build**

Run: `cd lead-crm && npm run build`
Expected: build succeeds.

- [ ] **Step 4: End-to-end smoke test**

With `npm run dev`:
1. Add a lead → appears in New
2. Drag to Replied → persists
3. Open lead → Generate Pitch (WhatsApp + Branding) → message generated
4. Copy & Mark as Contacted → history shows it, stage logic intact
5. Add a follow-up with yesterday's date → appears under Overdue on `/follow-ups`
6. Dashboard shows totalLeads ≥ 1
Expected: all six steps work.

- [ ] **Step 5: Commit any fixes**

```bash
git add -A
git commit -m "chore: final verification fixes for lead CRM"
```

---

## Self-Review Notes

- **Spec coverage:** Dashboard (T15), Kanban + add lead (T12), lead profile (T13), pitch generator (T14), follow-ups (T15), data model (T3/T4), AI pitch with channel tones (T5/T7/T14), light theme (T10) — all covered.
- **Type consistency:** `PipelineStage`, `Channel`, `OctapusService` defined once in `constants.ts`; DB row types in `types.ts`; server fns and UI import from these. `generatePitch`/`saveOutreach`/`listOutreach` signatures consistent between T7 and T14.
- **Out of scope (per spec):** No automated sending, no multi-user, no auth UI beyond Supabase RLS (single-user internal tool). Supabase auth login screen is intentionally omitted — add later if deployed publicly.
