-- Automated email outreach queue
create type email_status as enum ('pending', 'sent', 'failed');

create table email_queue (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  to_email text not null,
  subject text not null,
  body text not null,
  send_at timestamptz not null default now(),
  status email_status not null default 'pending',
  error text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create index idx_email_queue_due on email_queue(send_at) where status = 'pending';
create index idx_email_queue_lead on email_queue(lead_id);

alter table email_queue enable row level security;
create policy "authenticated full access" on email_queue for all to authenticated using (true) with check (true);
