-- باتش 46: أغلفة كوميكس بالذكاء الاصطناعي + عقل الأكاديمية (تعلّم من شرح المستر)
-- ١) عمود مواصفات الغلاف الفنية لكل كورس (JSON) اللي بيتولّد من academy-cover
alter table if exists public.courses
  add column if not exists cover_spec jsonb,
  add column if not exists cover_style text;

-- ٢) مكتبة المعرفة: المستر يرفع صور/PDF/نص/ترانسكريبت فيديو، والذكاء الاصطناعي يتعلم منها
create table if not exists public.academy_knowledge (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references public.courses(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete set null,
  title text not null,
  kind text not null default 'text' check (kind in ('text', 'image', 'pdf', 'video', 'note')),
  content text not null,
  source_url text,
  published boolean not null default true,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create index if not exists academy_knowledge_course_idx on public.academy_knowledge(course_id);
create index if not exists academy_knowledge_created_by_idx on public.academy_knowledge(created_by);
create index if not exists academy_knowledge_created_at_idx on public.academy_knowledge(created_at desc);

alter table public.academy_knowledge enable row level security;
grant select, insert, update, delete on public.academy_knowledge to authenticated;

drop policy if exists "knowledge_read_published_or_staff" on public.academy_knowledge;
create policy "knowledge_read_published_or_staff" on public.academy_knowledge for select to authenticated
using (
  published = true
  or (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin', 'teacher')
);

drop policy if exists "knowledge_staff_insert" on public.academy_knowledge;
create policy "knowledge_staff_insert" on public.academy_knowledge for insert to authenticated
with check (
  (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin', 'teacher')
  and created_by = (select auth.uid())
);

drop policy if exists "knowledge_staff_update" on public.academy_knowledge;
create policy "knowledge_staff_update" on public.academy_knowledge for update to authenticated
using (
  (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin', 'teacher')
  and (created_by = (select auth.uid()) or (auth.jwt() -> 'app_metadata' ->> 'academy_role') = 'admin')
)
with check ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin', 'teacher'));

drop policy if exists "knowledge_staff_delete" on public.academy_knowledge;
create policy "knowledge_staff_delete" on public.academy_knowledge for delete to authenticated
using (
  (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin', 'teacher')
  and (created_by = (select auth.uid()) or (auth.jwt() -> 'app_metadata' ->> 'academy_role') = 'admin')
);
