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
