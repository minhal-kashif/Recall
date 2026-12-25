-- AI-drafted WhatsApp replies, inserted by the n8n workflow (secret key) and
-- read by the owning agent. Already applied to the live database through the
-- SQL editor, so every statement here is safe to run again.
create table if not exists public.recall_replies (
  id bigint generated always as identity primary key,
  agent_id uuid not null references auth.users(id) on delete cascade,
  customer_phone text not null,
  customer_name text,
  customer_message text not null,
  reply text not null,
  created_at timestamptz not null default now()
);

alter table public.recall_replies enable row level security;

drop policy if exists "Agents read only their own replies" on public.recall_replies;
create policy "Agents read only their own replies"
  on public.recall_replies for select to authenticated
  using (agent_id = (select auth.uid()));

grant select on public.recall_replies to authenticated;
grant select, insert on public.recall_replies to service_role;
