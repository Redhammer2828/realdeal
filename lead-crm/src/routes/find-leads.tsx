import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Sparkles, Plus, Check, Phone, Globe, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PROSPECT_INDUSTRIES, PROSPECT_CITIES, type Prospect } from "@/lib/mock-prospects";
import { discoverLeads } from "@/lib/discovery.functions";
import { createLead } from "@/lib/leads.functions";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";

export const Route = createFileRoute("/find-leads")({ component: FindLeadsPage });

function FindLeadsPage() {
  const qc = useQueryClient();
  const [industry, setIndustry] = useState("Any");
  const [city, setCity] = useState("Any");
  const [count, setCount] = useState("6");
  const [mode, setMode] = useState<"ai" | "real">("ai");
  const [source, setSource] = useState<"ai" | "apify" | "mock" | null>(null);
  const [results, setResults] = useState<Prospect[] | null>(null);
  const [added, setAdded] = useState<Set<string>>(new Set());

  const discover = useMutation({
    mutationFn: () =>
      discoverLeads({ data: { industry, city, count: Number(count), mode } }),
    onSuccess: (r) => {
      setResults(r.prospects);
      setSource(r.source);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const addMut = useMutation({
    mutationFn: (p: Prospect) =>
      createLead({
        data: {
          company_name: p.company_name,
          industry: p.industry,
          website: p.website === "—" ? undefined : p.website,
          contact_name: p.contact_name || undefined,
          contact_phone: p.contact_phone || undefined,
          estimated_value: p.estimated_value || undefined,
          source: `AI Find Leads · ${p.city}`,
          notes: p.opening_line ? `AI opener: ${p.opening_line}` : undefined,
        },
      }),
    onSuccess: (_d, p) => {
      setAdded((prev) => new Set(prev).add(p.company_name));
      qc.invalidateQueries({ queryKey: ["leads"] });
      toast.success(`${p.company_name} added to pipeline`);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="max-w-5xl">
      <PageHeader
        icon={Sparkles}
        title="Find Leads"
        subtitle="AI scans the UAE market and surfaces prospects that fit Octapus services."
      />

      <div className="mb-4 inline-flex rounded-xl border border-[var(--color-border)] bg-white p-1">
        <ModeTab active={mode === "ai"} onClick={() => setMode("ai")} label="AI generated" />
        <ModeTab active={mode === "real"} onClick={() => setMode("real")} label="Real businesses (Apify)" />
      </div>

      <Card className="mb-6 flex flex-wrap items-end gap-3 p-4">
        <Field label="Industry">
          <Select value={industry} onValueChange={setIndustry}>
            <SelectTrigger className="w-52"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Any">Any industry</SelectItem>
              {PROSPECT_INDUSTRIES.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="City">
          <Select value={city} onValueChange={setCity}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Any">All cities</SelectItem>
              {PROSPECT_CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="How many">
          <Select value={count} onValueChange={setCount}>
            <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
            <SelectContent>
              {["4", "6", "8", "10"].map((n) => <SelectItem key={n} value={n}>{n} leads</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Button onClick={() => discover.mutate()} disabled={discover.isPending}>
          <Wand2 className="mr-2 h-4 w-4" />
          {discover.isPending
            ? mode === "real" ? "Scraping…" : "AI scanning…"
            : mode === "real" ? "Find Real Leads" : "Generate Leads with AI"}
        </Button>
      </Card>

      {!results && !discover.isPending && (
        <EmptyState
          title="Let AI find your next clients"
          hint="Choose a niche and city, then generate a ranked list of UAE prospects — each scored, explained, and ready to pitch."
        />
      )}

      {discover.isPending && (
        <p className="text-sm text-[var(--color-muted-foreground)]">AI is researching the market…</p>
      )}

      {results && results.length === 0 && (
        <p className="text-sm text-[var(--color-muted-foreground)]">No prospects returned. Try different filters.</p>
      )}

      {results && results.length > 0 && (
        <>
          <div className="mb-3 flex items-center gap-2 text-sm text-[var(--color-muted-foreground)]">
            <span>
              Found <span className="font-semibold text-[var(--color-foreground)]">{results.length}</span> prospects, ranked by fit.
            </span>
            <SourceBadge source={source} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {results.map((p) => (
              <ProspectCard
                key={p.company_name}
                prospect={p}
                added={added.has(p.company_name)}
                pending={addMut.isPending}
                onAdd={() => addMut.mutate(p)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function SourceBadge({ source }: { source: "ai" | "apify" | "mock" | null }) {
  if (source === "ai")
    return <span className="rounded-full bg-[var(--color-primary-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--color-primary)]">AI generated</span>;
  if (source === "apify")
    return <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">Real · scraped + AI scored</span>;
  if (source === "mock")
    return <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">Sample data (set API keys for live)</span>;
  return null;
}

function ModeTab({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
        active
          ? "bg-[var(--color-primary)] text-white"
          : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
      }`}
    >
      {label}
    </button>
  );
}

function ProspectCard({
  prospect: p,
  added,
  pending,
  onAdd,
}: {
  prospect: Prospect;
  added: boolean;
  pending: boolean;
  onAdd: () => void;
}) {
  return (
    <Card className="animate-rise flex flex-col p-5 transition-shadow hover:shadow-[var(--shadow-soft)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-semibold text-[var(--color-foreground)]">{p.company_name}</div>
          <div className="text-xs text-[var(--color-muted-foreground)]">{p.industry} · {p.city}</div>
        </div>
        <FitBadge score={p.fit_score} />
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted-foreground)]">{p.reason}</p>

      {p.recommended_service && (
        <div className="mt-3">
          <span className="rounded-md bg-[var(--color-muted)] px-2 py-1 text-xs font-medium text-[var(--color-foreground)]">
            Pitch: {p.recommended_service}
          </span>
        </div>
      )}

      {p.opening_line && (
        <p className="mt-3 rounded-lg border border-dashed border-[var(--color-border)] bg-[var(--color-muted)]/40 p-2.5 text-xs italic text-[var(--color-muted-foreground)]">
          “{p.opening_line}”
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--color-muted-foreground)]">
        {p.contact_phone && <span className="inline-flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{p.contact_phone}</span>}
        <span className="inline-flex items-center gap-1"><Globe className="h-3.5 w-3.5" />{p.website}</span>
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-[var(--color-border)] pt-4">
        <span className="text-sm font-semibold text-[var(--color-primary)]">
          AED {p.estimated_value.toLocaleString()}
          <span className="ml-1 text-xs font-normal text-[var(--color-muted-foreground)]">est. deal</span>
        </span>
        {added ? (
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600">
            <Check className="h-4 w-4" /> Added
          </span>
        ) : (
          <Button onClick={onAdd} disabled={pending} className="h-9">
            <Plus className="mr-1.5 h-4 w-4" /> Add to Pipeline
          </Button>
        )}
      </div>
    </Card>
  );
}

function FitBadge({ score }: { score: number }) {
  const color = score >= 85 ? "#10b981" : score >= 75 ? "#4f46e5" : "#f59e0b";
  const r = 18;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <div className="relative shrink-0" title={`${score}% fit`}>
      <svg width="48" height="48" viewBox="0 0 48 48" className="-rotate-90">
        <circle cx="24" cy="24" r={r} fill="none" stroke="#eef0ff" strokeWidth="5" />
        <circle
          cx="24" cy="24" r={r} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[0.7rem] font-bold" style={{ color }}>
        {score}
      </span>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1">
      <label className="text-xs font-medium text-[var(--color-muted-foreground)]">{label}</label>
      {children}
    </div>
  );
}
