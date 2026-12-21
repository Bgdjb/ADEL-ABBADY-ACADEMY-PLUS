-- Pass 67: مجلس تطوير الذكاء الاصطناعي — مقترحات تطوير أسبوعية بانتظار موافقة المدرس/الإدارة
-- القاعدة الذهبية: الذكاء الاصطناعي لا يغيّر أي حاجة بنفسه؛ كل مقترح بيتنفذ بعد موافقة بشرية صريحة.

create table if not exists public.academy_dev_proposals (
  id uuid primary key default gen_random_uuid(),
  week_key text not null,
  agent_id text not null,
  agent_name text not null,
  title text not null,
  detail text not null default '',
  area text not null default '',
  priority text not null default 'متوسطة' check (priority in ('عالية', 'متوسطة', 'منخفضة')),
  effort text not null default '',
  impact text not null default '',
  evidence text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'applied')),
  created_by uuid,
  decided_by uuid,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists academy_dev_proposals_week_status_idx on public.academy_dev_proposals (week_key, status);
create index if not exists academy_dev_proposals_created_idx on public.academy_dev_proposals (created_at desc);

alter table public.academy_dev_proposals enable row level security;

create policy academy_dev_proposals_staff_read on public.academy_dev_proposals
  for select to authenticated
  using (private.current_academy_role() in ('admin', 'teacher'));

create policy academy_dev_proposals_staff_insert on public.academy_dev_proposals
  for insert to authenticated
  with check (private.current_academy_role() in ('admin', 'teacher'));

create policy academy_dev_proposals_staff_update on public.academy_dev_proposals
  for update to authenticated
  using (private.current_academy_role() in ('admin', 'teacher'))
  with check (private.current_academy_role() in ('admin', 'teacher'));
