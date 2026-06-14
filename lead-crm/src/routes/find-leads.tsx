import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Sparkles, Plus, Check, Phone, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  findProspects,
  PROSPECT_INDUSTRIES,
  PROSPECT_CITIES,
  type Prospect,
} from "@/lib/mock-prospects";
import { createLead } from "@/lib/leads.functions";

export const Route = createFileRoute("/find-leads")({ component: FindLeadsPage });

function FindLeadsPage() {
  const qc = useQueryClient();
  const [industry, setIndustry] = useState("Any");
  const [city, setCity] = useState("Any");
  const [results, setResults] = useState<Prospect[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [added, setAdded] = useState<Set<string>>(new Set());

  const search = () => {
    setSearching(true);
    setResults(null);
    // Simulate an AI discovery call.
    setTimeout(() => {
      setResults(findProspects({ industry, city }));
      setSearching(false);
    }, 700);
  };

  const addMut = useMutation({
    mutationFn: (p: Prospect) =>
      createLead({
        data: {
          company_name: p.company_name,
          industry: p.industry,
          website: p.website === "—" ? undefined : p.website,
          contact_name: p.contact_name,
          contact_phone: p.contact_phone,
          estimated_value: p.estimated_value,
          source: `AI Find Leads · ${p.city}`,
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
      <div className="mb-6 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Find Leads</h1>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            AI scans the UAE market and surfaces prospects that fit Octapus services.
          </p>
        </div>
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
        <Button onClick={search} disabled={searching}>
          <Sparkles className="mr-2 h-4 w-4" />
          {searching ? "Scanning…" : "Find Leads with AI"}
        </Button>
      </Card>

      {searching && (
        <p className="text-sm text-[var(--color-muted-foreground)]">Scanning the market…</p>
      )}

      {results && results.length === 0 && (
        <p className="text-sm text-[var(--color-muted-foreground)]">No prospects match those filters.</p>
      )}

      {results && results.length > 0 && (
        <>
          <p className="mb-3 text-sm text-[var(--color-muted-foreground)]">
            AI found <span className="font-semibold text-[var(--color-foreground)]">{results.length}</span> prospects, ranked by fit.
          </p>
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
    <Card className="flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-semibold text-[var(--color-foreground)]">{p.company_name}</div>
          <div className="text-xs text-[var(--color-muted-foreground)]">{p.industry} · {p.city}</div>
        </div>
        <FitBadge score={p.fit_score} />
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted-foreground)]">{p.reason}</p>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--color-muted-foreground)]">
        <span className="inline-flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{p.contact_phone}</span>
        <span className="inline-flex items-center gap-1"><Globe className="h-3.5 w-3.5" />{p.website}</span>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border)] pt-4">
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
  const tone =
    score >= 85 ? "bg-emerald-50 text-emerald-700"
    : score >= 75 ? "bg-blue-50 text-blue-700"
    : "bg-amber-50 text-amber-700";
  return (
    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>
      {score}% fit
    </span>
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
