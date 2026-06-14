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
import { ApproachStrategy } from "@/components/approach/approach-strategy";
import { EmailAutomation } from "@/components/approach/email-automation";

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

      <ApproachStrategy leadId={id} leadEmail={lead.contact_email} />

      <EmailAutomation leadId={id} />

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
