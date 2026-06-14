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
