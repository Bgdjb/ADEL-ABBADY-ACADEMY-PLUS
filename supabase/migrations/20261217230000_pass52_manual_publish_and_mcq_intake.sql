-- pass 52: النشر والإغلاق يدوي + فتح الكورس لطالب + مرفقات PDF + واجب وامتحان
--          اختيار من متعدد بتفريغ صورة/PDF + مواعيد قابلة للتعديل + المدرس = المدير.

-- ─────────────────────────────────────────────────────────────
-- ١) المدرس له نفس صلاحيات المدير بالكامل (كورسات، وحدات، دروس، واجبات، بنك أسئلة)
-- ─────────────────────────────────────────────────────────────
create or replace function private.can_manage_academy_course(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'private', 'pg_temp'
as $$
  select (select auth.uid()) is not null
     and (select private.current_academy_role()) in ('admin', 'teacher');
$$;

comment on function private.can_manage_academy_course(uuid) is
  'باتش 52: المدرس بقى بيدير أي كورس زي المدير بالكامل — النشر/الإغلاق بيتم يدوي.';

-- ─────────────────────────────────────────────────────────────
-- ٢) فتح الكورس لطالب معيّن (يدوي) — حتى لو الكورس لسه مسودة
-- ─────────────────────────────────────────────────────────────
create table if not exists public.academy_course_grants (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  student_id uuid not null references public.academy_profiles(id) on delete cascade,
  granted_by uuid references public.academy_profiles(id) on delete set null,
  note text,
  created_at timestamptz not null default now(),
  unique (course_id, student_id)
);

alter table public.academy_course_grants enable row level security;

drop policy if exists course_grants_staff_all on public.academy_course_grants;
create policy course_grants_staff_all on public.academy_course_grants
  for all using (private.can_manage_academy_course(course_id))
  with check (private.can_manage_academy_course(course_id));

drop policy if exists course_grants_student_read on public.academy_course_grants;
create policy course_grants_student_read on public.academy_course_grants
  for select using (student_id = (select auth.uid()));

grant select, insert, update, delete on public.academy_course_grants to authenticated;

-- الكورس المفتوح لطالب يظهر له حتى لو مسودة
drop policy if exists courses_read_published_or_staff on public.courses;
create policy courses_read_published_or_staff on public.courses for select using (
  private.current_academy_role() in ('admin', 'teacher')
  or exists (
    select 1 from public.academy_course_grants g
    where g.course_id = courses.id and g.student_id = (select auth.uid())
  )
  or (
    published
    and (
      (select auth.uid()) is null
      or private.current_academy_role() is distinct from 'student'
      or private.student_can_read_grade_course(id)
      or exists (
        select 1 from public.enrollments e
        where e.course_id = courses.id and e.student_id = (select auth.uid()) and e.status = 'active'
      )
    )
  )
);

-- محتوى الكورس المفتوح يتقرأ بمجرد التسجيل النشط (مش لازم الكورس منشور للكل)
drop policy if exists units_read_published_or_staff on public.course_units;
create policy units_read_published_or_staff on public.course_units for select using (
  private.can_manage_academy_course(course_id)
  or exists (
    select 1 from public.enrollments e
    where e.course_id = course_units.course_id and e.student_id = (select auth.uid()) and e.status = 'active'
  )
);

drop policy if exists lessons_read_published_or_staff on public.lessons;
create policy lessons_read_published_or_staff on public.lessons for select using (
  exists (
    select 1 from public.course_units u
    where u.id = lessons.unit_id and private.can_manage_academy_course(u.course_id)
  )
  or (
    published
    and exists (
      select 1 from public.course_units u
      join public.enrollments e on e.course_id = u.course_id
      where u.id = lessons.unit_id and e.student_id = (select auth.uid()) and e.status = 'active'
    )
  )
);

drop policy if exists resources_read_published on public.course_resources;
create policy resources_read_published on public.course_resources for select using (
  private.can_manage_academy_course(course_id)
  or exists (
    select 1 from public.enrollments e
    where e.course_id = course_resources.course_id and e.student_id = (select auth.uid()) and e.status = 'active'
  )
);

drop policy if exists assignments_read_enrolled_or_staff on public.assignments;
create policy assignments_read_enrolled_or_staff on public.assignments for select using (
  private.can_manage_academy_course(course_id)
  or (
    published
    and exists (
      select 1 from public.enrollments e
      where e.course_id = assignments.course_id and e.student_id = (select auth.uid()) and e.status = 'active'
    )
  )
);

-- بنك الأسئلة: الطالب المسجّل يقرأ الأسئلة (بدون الإجابة الصحيحة — العرض من view)
drop policy if exists question_bank_student_read_enrolled on public.question_bank;
create policy question_bank_student_read_enrolled on public.question_bank for select using (
  (course_id is not null)
  and exists (
    select 1 from public.enrollments e
    where e.course_id = question_bank.course_id and e.student_id = (select auth.uid()) and e.status = 'active'
  )
);

-- ─────────────────────────────────────────────────────────────
-- ٣) مواعيد الواجب/الامتحان + وضع «اختيار من متعدد»
-- ─────────────────────────────────────────────────────────────
alter table public.assignments
  add column if not exists opens_at timestamptz,
  add column if not exists closes_at timestamptz,
  add column if not exists mode text not null default 'text',
  add column if not exists source_path text;

alter table public.assignments drop constraint if exists assignments_mode_check;
alter table public.assignments
  add constraint assignments_mode_check check (mode in ('text', 'mcq'));

comment on column public.assignments.opens_at is 'باتش 52: وقت فتح الواجب/الامتحان — يعدّله المدرس/المدير في أي وقت.';
comment on column public.assignments.closes_at is 'باتش 52: آخر ميعاد للتسليم — يعدّله المدرس/المدير في أي وقت.';
comment on column public.assignments.mode is 'باتش 52: text = تسليم مكتوب، mcq = اختيار من متعدد للطلاب.';

-- ─────────────────────────────────────────────────────────────
-- ٤) ربط الأسئلة المفروزة بالواجب/الامتحان
-- ─────────────────────────────────────────────────────────────
alter table public.question_bank
  add column if not exists assignment_id uuid references public.assignments(id) on delete cascade,
  add column if not exists source text;

create index if not exists question_bank_assignment_idx on public.question_bank(assignment_id);
create index if not exists academy_course_grants_student_idx on public.academy_course_grants(student_id);
create index if not exists assignments_course_window_idx on public.assignments(course_id, opens_at, closes_at);

comment on column public.question_bank.assignment_id is 'باتش 52: السؤال داخل واجب/امتحان معيّن (مش بس في بنك الكورس).';
comment on column public.question_bank.source is 'مصدر السؤال: manual أو ocr (تفريغ صورة/PDF).';

-- عرض للطلاب بدون الإجابة الصحيحة
create or replace view public.academy_student_questions
with (security_invoker = true) as
  select q.id, q.course_id, q.assignment_id, q.lesson_id, q.skill, q.question_type,
         q.prompt, q.options, q.difficulty, q.created_at
  from public.question_bank q;

grant select on public.academy_student_questions to authenticated;

-- ─────────────────────────────────────────────────────────────
-- ٥) تصحيح واجب الاختيار من متعدد على السيرفر (الإجابة الصح مش بتوصل للطالب)
-- ─────────────────────────────────────────────────────────────
create or replace function public.academy_submit_assignment_quiz(p_assignment_id uuid, p_answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'private', 'pg_temp'
as $$
declare
  v_student uuid := (select auth.uid());
  v_assignment public.assignments%rowtype;
  v_total integer := 0;
  v_correct integer := 0;
  v_percent numeric := 0;
  v_enrolled boolean := false;
begin
  if v_student is null then raise exception 'authentication_required'; end if;
  select * into v_assignment from public.assignments where id = p_assignment_id;
  if not found then raise exception 'assignment_not_found'; end if;
  if v_assignment.mode <> 'mcq' then raise exception 'assignment_not_quiz'; end if;
  if v_assignment.opens_at is not null and now() < v_assignment.opens_at then raise exception 'assignment_not_open_yet'; end if;
  if v_assignment.closes_at is not null and now() > v_assignment.closes_at then raise exception 'assignment_expired'; end if;

  select exists (
    select 1 from public.enrollments e
    where e.course_id = v_assignment.course_id and e.student_id = v_student and e.status = 'active'
  ) into v_enrolled;
  if not v_enrolled then raise exception 'enrollment_required'; end if;

  select count(*), count(*) filter (where coalesce(p_answers ->> q.id::text, '') = coalesce(q.answer_key ->> 'answer', ''))
    into v_total, v_correct
  from public.question_bank q
  where q.assignment_id = p_assignment_id;

  if v_total = 0 then raise exception 'no_questions'; end if;
  v_percent := round(v_correct::numeric * 100 / v_total::numeric, 1);

  if exists (
    select 1 from public.submissions s
    where s.assignment_id = p_assignment_id and s.student_id = v_student
  ) then
    update public.submissions
       set answer_text = jsonb_build_object('mode', 'mcq', 'answers', p_answers)::text,
           score = v_percent,
           submitted_at = now()
     where assignment_id = p_assignment_id and student_id = v_student;
  else
    insert into public.submissions (assignment_id, student_id, answer_text, score, submitted_at)
    values (p_assignment_id, v_student, jsonb_build_object('mode', 'mcq', 'answers', p_answers)::text, v_percent, now());
  end if;

  return jsonb_build_object('total', v_total, 'correct', v_correct, 'percent', v_percent);
end;
$$;

grant execute on function public.academy_submit_assignment_quiz(uuid, jsonb) to authenticated;

comment on function public.academy_submit_assignment_quiz(uuid, jsonb) is
  'باتش 52: بيصحح واجب/امتحان الاختيار من متعدد على السيرفر ويرجّع الدرجة بدون كشف الإجابات.';

-- ─────────────────────────────────────────────────────────────
-- ٦) المخزن: PDF وصور بحد ٥٠ ميجا (رفع من التليفون)
-- ─────────────────────────────────────────────────────────────
update storage.buckets
   set file_size_limit = 52428800,
       allowed_mime_types = array[
         'application/pdf','image/jpeg','image/png','image/webp','image/heic','image/avif',
         'video/mp4','video/quicktime','video/webm','audio/mpeg','audio/mp4','audio/wav'
       ]
 where id = 'academy-assets';
