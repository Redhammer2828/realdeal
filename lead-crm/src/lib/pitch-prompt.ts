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
