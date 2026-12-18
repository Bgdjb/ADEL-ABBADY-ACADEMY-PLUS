-- باتش 51: تحدي الدقيقة + تقوية الحماية (دالة تسجيل نتيجة آمنة + سياسات صارمة)

create table if not exists public.academy_minute_scores (
  student_id uuid primary key references auth.users(id) on delete cascade,
  best_score integer not null default 0 check (best_score between 0 and 500),
  best_streak integer not null default 0 check (best_streak between 0 and 500),
  plays integer not null default 0 check (plays >= 0),
  updated_at timestamptz not null default now()
);
alter table public.academy_minute_scores enable row level security;

drop policy if exists minute_scores_read_own on public.academy_minute_scores;
create policy minute_scores_read_own on public.academy_minute_scores for select to authenticated
using (student_id = (select auth.uid()) or private.current_academy_role() in ('admin', 'teacher', 'parent'));

drop policy if exists minute_scores_write_own on public.academy_minute_scores;
create policy minute_scores_write_own on public.academy_minute_scores for insert to authenticated
with check (student_id = (select auth.uid()));

drop policy if exists minute_scores_update_own on public.academy_minute_scores;
create policy minute_scores_update_own on public.academy_minute_scores for update to authenticated
using (student_id = (select auth.uid()))
with check (student_id = (select auth.uid()) and best_score between 0 and 500 and best_streak between 0 and 500);

-- النتيجة لا تنقص أبدًا: أي تحديث بياخد الأكبر من المسجل والجديد
create or replace function private.keep_minute_best()
returns trigger
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
begin
  new.best_score := greatest(coalesce(old.best_score, 0), coalesce(new.best_score, 0));
  new.best_streak := greatest(coalesce(old.best_streak, 0), coalesce(new.best_streak, 0));
  new.plays := coalesce(old.plays, 0) + 1;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists academy_minute_best_guard on public.academy_minute_scores;
create trigger academy_minute_best_guard before update on public.academy_minute_scores
for each row execute function private.keep_minute_best();

-- حماية إضافية: منع تعديل أدوار/حالات الحساب من العميل (كل حاجة عن طريق دوال الإدارة)
revoke update (academy_role, requested_role, account_status) on public.academy_profiles from authenticated;

grant update (full_name, phone, parent_phone, grade_level) on public.academy_profiles to authenticated;
