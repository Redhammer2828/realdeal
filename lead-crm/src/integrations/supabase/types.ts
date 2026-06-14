export type PipelineStage =
  | "new" | "contacted" | "replied" | "proposal_sent" | "won" | "lost";
export type OutreachChannel = "linkedin" | "email" | "whatsapp";

export type Lead = {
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
};

export type Outreach = {
  id: string;
  lead_id: string;
  channel: OutreachChannel;
  service_pitched: string | null;
  message_body: string;
  generated_at: string;
  sent_at: string | null;
  response_notes: string | null;
};

export type FollowUp = {
  id: string;
  lead_id: string;
  due_date: string;
  note: string | null;
  completed: boolean;
};

export type EmailStatus = "pending" | "sent" | "failed";

export type EmailQueueItem = {
  id: string;
  lead_id: string;
  to_email: string;
  subject: string;
  body: string;
  send_at: string;
  status: EmailStatus;
  error: string | null;
  created_at: string;
  sent_at: string | null;
};

export type Database = {
  public: {
    Tables: {
      leads: {
        Row: Lead;
        Insert: {
          id?: string;
          company_name: string;
          industry?: string | null;
          website?: string | null;
          contact_name?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          linkedin_url?: string | null;
          pipeline_stage?: PipelineStage;
          estimated_value?: number | null;
          source?: string | null;
          notes?: string | null;
          created_at?: string;
          last_contacted_at?: string | null;
        };
        Update: {
          id?: string;
          company_name?: string;
          industry?: string | null;
          website?: string | null;
          contact_name?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          linkedin_url?: string | null;
          pipeline_stage?: PipelineStage;
          estimated_value?: number | null;
          source?: string | null;
          notes?: string | null;
          created_at?: string;
          last_contacted_at?: string | null;
        };
        Relationships: [];
      };
      outreach: {
        Row: Outreach;
        Insert: {
          id?: string;
          lead_id: string;
          channel: OutreachChannel;
          service_pitched?: string | null;
          message_body: string;
          generated_at?: string;
          sent_at?: string | null;
          response_notes?: string | null;
        };
        Update: {
          id?: string;
          lead_id?: string;
          channel?: OutreachChannel;
          service_pitched?: string | null;
          message_body?: string;
          generated_at?: string;
          sent_at?: string | null;
          response_notes?: string | null;
        };
        Relationships: [];
      };
      follow_ups: {
        Row: FollowUp;
        Insert: {
          id?: string;
          lead_id: string;
          due_date: string;
          note?: string | null;
          completed?: boolean;
        };
        Update: {
          id?: string;
          lead_id?: string;
          due_date?: string;
          note?: string | null;
          completed?: boolean;
        };
        Relationships: [];
      };
      email_queue: {
        Row: EmailQueueItem;
        Insert: {
          id?: string;
          lead_id: string;
          to_email: string;
          subject: string;
          body: string;
          send_at?: string;
          status?: EmailStatus;
          error?: string | null;
          created_at?: string;
          sent_at?: string | null;
        };
        Update: {
          id?: string;
          lead_id?: string;
          to_email?: string;
          subject?: string;
          body?: string;
          send_at?: string;
          status?: EmailStatus;
          error?: string | null;
          created_at?: string;
          sent_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
};
