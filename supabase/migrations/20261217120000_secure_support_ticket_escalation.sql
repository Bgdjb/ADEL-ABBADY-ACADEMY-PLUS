alter table public.academy_support_tickets
  add column if not exists source text not null default 'manual',
  add column if not exists priority text not null default 'normal',
  add column if not exists conversation jsonb not null default '[]'::jsonb,
  add column if not exists assigned_to uuid references auth.users(id) on delete set null,
  add column if not exists resolved_at timestamptz;

alter table public.academy_support_tickets drop constraint if exists academy_support_tickets_source_check;
alter table public.academy_support_tickets add constraint academy_support_tickets_source_check
  check (source in ('manual','bot_fallback','bot_requested','bot_unanswered'));
alter table public.academy_support_tickets drop constraint if exists academy_support_tickets_priority_check;
alter table public.academy_support_tickets add constraint academy_support_tickets_priority_check
  check (priority in ('normal','high','urgent'));

create index if not exists academy_support_tickets_status_created_idx
  on public.academy_support_tickets(status, created_at desc);
create index if not exists academy_support_tickets_student_open_idx
  on public.academy_support_tickets(student_id, status, created_at desc);
create index if not exists academy_support_tickets_assigned_idx
  on public.academy_support_tickets(assigned_to, status) where assigned_to is not null;

create or replace function public.create_academy_support_ticket(
  p_category text,
  p_title text,
  p_description text,
  p_page_key text default null,
  p_error_code text default null,
  p_browser_info jsonb default '{}'::jsonb,
  p_source text default 'manual',
  p_conversation jsonb default '[]'::jsonb
)
returns table(id uuid, status text, created_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user uuid := (select auth.uid());
  v_title text := btrim(coalesce(p_title, ''));
  v_description text := btrim(coalesce(p_description, ''));
  v_source text := coalesce(p_source, 'manual');
  v_priority text := 'normal';
  v_open_count integer;
  v_recent_count integer;
  v_id uuid;
  v_created_at timestamptz;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.academy_profiles p
    where p.id = v_user and p.account_status = 'active'
  ) then
    raise exception 'An active academy account is required' using errcode = '42501';
  end if;
  if coalesce(p_category, '') not in ('technical','account','course','assignment','exam','other') then
    raise exception 'Invalid support category' using errcode = '22023';
  end if;
  if v_source not in ('manual','bot_fallback','bot_requested','bot_unanswered') then
    raise exception 'Invalid support source' using errcode = '22023';
  end if;
  if char_length(v_title) not between 3 and 160 then
    raise exception 'Support title must contain between 3 and 160 characters' using errcode = '22023';
  end if;
  if char_length(v_description) not between 5 and 4000 then
    raise exception 'Support description must contain between 5 and 4000 characters' using errcode = '22023';
  end if;
  if p_page_key is not null and char_length(p_page_key) > 120 then
    raise exception 'Page key is too long' using errcode = '22023';
  end if;
  if p_error_code is not null and char_length(p_error_code) > 500 then
    raise exception 'Error code is too long' using errcode = '22023';
  end if;
  if jsonb_typeof(coalesce(p_browser_info, '{}'::jsonb)) <> 'object' then
    raise exception 'Browser info must be a JSON object' using errcode = '22023';
  end if;
  if jsonb_typeof(coalesce(p_conversation, '[]'::jsonb)) <> 'array' then
    raise exception 'Conversation must be a JSON array' using errcode = '22023';
  end if;
  if jsonb_array_length(coalesce(p_conversation, '[]'::jsonb)) > 30
      or char_length(coalesce(p_conversation, '[]'::jsonb)::text) > 20000 then
    raise exception 'Conversation is too large' using errcode = '22023';
  end if;

  -- Serialize attempts per account so concurrent bot failures cannot bypass the limits.
  perform pg_advisory_xact_lock(hashtext(v_user::text));
  select count(*) into v_open_count
  from public.academy_support_tickets t
  where t.student_id = v_user and t.status in ('open','in_progress');
  select count(*) into v_recent_count
  from public.academy_support_tickets t
  where t.student_id = v_user and t.created_at >= now() - interval '1 hour';
  if v_open_count >= 10 or v_recent_count >= 5 then
    raise exception 'Support ticket limit reached; please wait for review or try again later'
      using errcode = 'P0001';
  end if;

  if p_category = 'account'
      or v_description ~* '(كلمة المرور|دفع|فلوس|بيانات|حذف|اختفى|password|payment|data loss)' then
    v_priority := 'high';
  end if;

  insert into public.academy_support_tickets (
    student_id, category, title, description, page_key, error_code,
    browser_info, source, priority, conversation, status
  ) values (
    v_user, p_category, v_title, v_description,
    nullif(btrim(coalesce(p_page_key, '')), ''),
    nullif(btrim(coalesce(p_error_code, '')), ''),
    coalesce(p_browser_info, '{}'::jsonb), v_source, v_priority,
    coalesce(p_conversation, '[]'::jsonb), 'open'
  )
  returning academy_support_tickets.id, academy_support_tickets.created_at
  into v_id, v_created_at;

  insert into public.academy_notifications (user_id, title, body, notification_type)
  select p.id,
    'بلاغ دعم فني جديد',
    'بلاغ جديد: ' || v_title || ' · رقم ' || left(v_id::text, 8),
    'support_ticket'
  from public.academy_profiles p
  where p.account_status = 'active' and (
    p.academy_role = 'admin' or (
      p.academy_role = 'teacher' and exists (
        select 1 from public.academy_group_members gm
        join public.academy_groups g on g.id = gm.group_id
        where gm.student_id = v_user and g.teacher_id = p.id
      )
    )
  );

  return query select v_id, 'open'::text, v_created_at;
end;
$function$;
revoke all on function public.create_academy_support_ticket(text,text,text,text,text,jsonb,text,jsonb) from public, anon, authenticated;
grant execute on function public.create_academy_support_ticket(text,text,text,text,text,jsonb,text,jsonb) to authenticated;

-- Tickets are created only through the validated RPC, never with client-supplied status or resolution.
revoke insert on public.academy_support_tickets from authenticated;
drop policy if exists "students_create_own_support_tickets" on public.academy_support_tickets;

drop policy if exists "staff_read_support_tickets" on public.academy_support_tickets;
create policy "staff_read_support_tickets" on public.academy_support_tickets
for select to authenticated using (
  private.current_academy_role() = 'admin'
  or (private.current_academy_role() = 'teacher' and private.can_access_academy_student(student_id))
);
drop policy if exists "staff_update_support_tickets" on public.academy_support_tickets;
create policy "staff_update_support_tickets" on public.academy_support_tickets
for update to authenticated
using (
  private.current_academy_role() = 'admin'
  or (private.current_academy_role() = 'teacher' and private.can_access_academy_student(student_id))
)
with check (
  private.current_academy_role() = 'admin'
  or (private.current_academy_role() = 'teacher' and private.can_access_academy_student(student_id))
);

revoke update on public.academy_support_tickets from authenticated;
grant update(status, diagnosis, resolution, assigned_to, resolved_at, updated_at, priority)
  on public.academy_support_tickets to authenticated;

create or replace function private.academy_support_ticket_before_update()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  new.updated_at := now();
  if new.status in ('resolved','closed') and old.status not in ('resolved','closed') then
    new.resolved_at := coalesce(new.resolved_at, now());
  elsif new.status in ('open','in_progress') then
    new.resolved_at := null;
  end if;
  return new;
end;
$function$;

create or replace function private.academy_notify_support_ticket_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if new.status is distinct from old.status or new.resolution is distinct from old.resolution then
    insert into public.academy_notifications (user_id, title, body, notification_type)
    values (
      new.student_id,
      'تحديث بلاغ الدعم الفني',
      'تم تحديث بلاغ «' || new.title || '» إلى ' || new.status ||
        case when nullif(btrim(coalesce(new.resolution, '')), '') is not null
          then '، وتمت إضافة رد من الدعم.' else '.' end,
      'support_ticket'
    );
  end if;
  return new;
end;
$function$;
revoke all on function private.academy_notify_support_ticket_update() from public, anon, authenticated;

drop trigger if exists academy_support_ticket_before_update on public.academy_support_tickets;
create trigger academy_support_ticket_before_update
before update on public.academy_support_tickets
for each row execute function private.academy_support_ticket_before_update();
drop trigger if exists academy_notify_support_ticket_update on public.academy_support_tickets;
create trigger academy_notify_support_ticket_update
after update on public.academy_support_tickets
for each row execute function private.academy_notify_support_ticket_update();
