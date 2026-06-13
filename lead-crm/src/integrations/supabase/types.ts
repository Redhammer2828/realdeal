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
