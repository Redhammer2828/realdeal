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
