-- باتش 50: امتحان فوري من أي درس · امتحان الأخطاء · شهادات تلقائية · واجب يُفتح مرة واحدة · نافذة الامتحان
-- كل الدوال idempotent وقابلة لإعادة التشغيل.

-- ═════════ ١) بنك الامتحانات: ربط بالدرس/الكورس/السنة + فهرس صعوبة ═════════
alter table public.academy_exam_bank add column if not exists lesson_id uuid references public.lessons(id) on delete set null;
alter table public.academy_exam_bank add column if not exists course_id uuid references public.courses(id) on delete set null;
alter table public.academy_exam_bank add column if not exists grade_level text;
create index if not exists academy_exam_bank_lesson_idx on public.academy_exam_bank(lesson_id);
create index if not exists academy_exam_bank_course_idx on public.academy_exam_bank(course_id);
create index if not exists academy_exam_bank_difficulty_idx on public.academy_exam_bank(difficulty);

-- ═════════ ٢) امتحان فوري لمدرس اختار اسم الدرس ═════════
create or replace function public.academy_lesson_exam(
  p_lesson_id uuid default null,
  p_lesson_title text default null,
  p_limit integer default 15,
  p_max_difficulty integer default null
)
returns table(id uuid, prompt text, options jsonb, skill text, difficulty smallint, explanation text, matched_lesson uuid)
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  v_lesson uuid := p_lesson_id;
  v_course uuid;
  v_limit integer := greatest(3, least(coalesce(p_limit, 15), 30));
begin
  if v_lesson is null and coalesce(btrim(p_lesson_title), '') <> '' then
    select l.id into v_lesson
    from public.lessons l
    where l.published and l.title ilike '%' || btrim(p_lesson_title) || '%'
    order by length(l.title), l.created_at
    limit 1;
  end if;
  if v_lesson is null then
    raise exception 'اكتب اسم درس موجود عشان نطلعلك الامتحان' using errcode = '22023';
  end if;

  select cu.course_id into v_course
  from public.lessons l join public.course_units cu on cu.id = l.unit_id
  where l.id = v_lesson;

  return query
  select b.id, b.prompt, b.options, b.skill, b.difficulty, b.explanation, coalesce(b.lesson_id, v_lesson)
  from public.academy_exam_bank b
  where b.published
    and (p_max_difficulty is null or coalesce(b.difficulty, 2) <= p_max_difficulty)
    and (
      b.lesson_id = v_lesson
      or (v_course is not null and b.course_id = v_course)
      or (b.lesson_id is null and b.course_id is null)
    )
  order by (b.lesson_id = v_lesson) desc, coalesce(b.difficulty, 2) asc, random()
  limit v_limit;
end;
$$;
revoke all on function public.academy_lesson_exam(uuid, text, integer, integer) from public, anon;
grant execute on function public.academy_lesson_exam(uuid, text, integer, integer) to authenticated;

-- ═════════ ٣) تصحيح أسئلة question_bank (لأخطاء الطالب) ═════════
create or replace function public.academy_question_grade(p_answers jsonb)
returns table(question_id uuid, correct boolean, answer_index integer, explanation text)
language sql
stable
security definer
set search_path = public
as $$
  select q.id,
         lower(btrim(coalesce(q.options ->> nullif((p_answers ->> q.id::text), '')::int, ''))) =
           lower(btrim(coalesce(q.answer_key ->> 'answer', ''))),
         coalesce(
           (select (o.ord - 1)::int
            from jsonb_array_elements_text(q.options) with ordinality as o(val, ord)
            where lower(btrim(o.val)) = lower(btrim(coalesce(q.answer_key ->> 'answer', '')))
            limit 1),
           -1),
         q.explanation
  from public.question_bank q
  where p_answers ? q.id::text;
$$;
revoke all on function public.academy_question_grade(jsonb) from public, anon;
grant execute on function public.academy_question_grade(jsonb) to authenticated;

-- ═════════ ٤) امتحان الأخطاء: أسئلة غلطStudent في كل الكورسات + دفتر الأخطاء ═════════
create or replace function public.academy_mistake_exam(p_limit integer default 15)
returns table(id uuid, prompt text, options jsonb, skill text, difficulty smallint, explanation text, kind text, answer text)
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  v_user uuid := (select auth.uid());
  v_limit integer := greatest(3, least(coalesce(p_limit, 15), 30));
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  return query
  with wrong as (
    select distinct on (q.id)
      q.id, q.prompt, q.options, q.skill, q.difficulty, q.explanation, qa.submitted_at
    from public.quiz_attempts qa
    cross join lateral jsonb_each(coalesce(qa.answers, '{}'::jsonb)) ans
    join public.question_bank q on q.id = (ans.key)::uuid
    where qa.student_id = v_user
      and qa.submitted_at is not null
      and q.question_type in ('mcq', 'true_false', 'fill_blank')
      and lower(btrim(coalesce(q.answer_key ->> 'answer', ''))) <>
          lower(btrim(coalesce(ans.value #>> '{}', '')))
    order by q.id, qa.submitted_at desc
  ),
  bank as (
    select b.id, b.prompt, b.options, b.skill, b.difficulty, b.explanation, b.created_at as seen_at
    from public.academy_exam_bank b
    where b.published
  ),
  vault as (
    select v.id, v.incorrect_text as prompt, null::jsonb as options, v.skill,
           3::smallint as difficulty, v.explanation, v.last_seen_at as seen_at, v.corrected_text
    from public.academy_mistake_vault v
    where v.student_id = v_user and v.mastery_status <> 'mastered'
  ),
  merged as (
    select w.id, w.prompt, w.options, w.skill, w.difficulty, w.explanation, 'mcq'::text as kind, null::text as answer, w.submitted_at as seen_at
    from wrong w
    union all
    select v.id, v.prompt, v.options, v.skill, v.difficulty, v.explanation, 'fix'::text, v.corrected_text, v.seen_at
    from vault v
  )
  select m.id, m.prompt, m.options, m.skill, m.difficulty, m.explanation, m.kind, m.answer
  from merged m
  order by m.seen_at desc nulls last
  limit v_limit;
end;
$$;
revoke all on function public.academy_mistake_exam(integer) from public, anon;
grant execute on function public.academy_mistake_exam(integer) to authenticated;

-- ═════════ ٥) شهادات تلقائية أول ما الطالب ينجح ═════════
create or replace function private.award_academy_certificate(
  p_student uuid,
  p_course uuid,
  p_title text,
  p_theme text default 'emerald-royal',
  p_attempt uuid default null,
  p_score numeric default null,
  p_max numeric default null
)
returns uuid
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  v_id uuid;
  v_code text;
begin
  if p_student is null or coalesce(btrim(p_title), '') = '' then return null; end if;
  if p_attempt is not null and exists (select 1 from public.academy_certificates c where c.exam_attempt_id = p_attempt) then
    return null;
  end if;
  if exists (
    select 1 from public.academy_certificates c
    where c.student_id = p_student and c.title = btrim(p_title) and c.revoked_at is null
      and c.issued_at > now() - interval '6 hours'
  ) then
    return null;
  end if;

  v_code := 'ADEL-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  insert into public.academy_certificates(student_id, course_id, title, certificate_code, issued_by, exam_attempt_id, score, max_score, design_theme)
  values (p_student, p_course, btrim(p_title), v_code, p_student, p_attempt, p_score, p_max, coalesce(p_theme, 'emerald-royal'))
  returning id into v_id;

  insert into public.academy_notifications(user_id, title, body, notification_type)
  values (p_student, 'شهادتك جاهزة 🎓', 'مبروك! شهادة «' || btrim(p_title) || '» اتضافت في حسابك تلقائيًا.', 'certificate_awarded');
  return v_id;
end;
$$;
revoke all on function private.award_academy_certificate(uuid, uuid, text, text, uuid, numeric, numeric) from public, anon;

-- شهادة تلقائية لاختبار منشور في الكورس
create or replace function private.auto_certificate_quiz()
returns trigger
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
begin
  if new.submitted_at is null or new.max_score is null or new.max_score <= 0 or new.score is null then
    return new;
  end if;
  if new.score < new.max_score * 0.6 then return new; end if;
  perform private.award_academy_certificate(
    new.student_id,
    new.course_id,
    'شهادة اجتياز · ' || coalesce(new.title, 'اختبار أكاديمي'),
    'emerald-royal',
    new.id,
    new.score,
    new.max_score
  );
  return new;
end;
$$;
drop trigger if exists academy_auto_certificate_quiz on public.quiz_attempts;
create trigger academy_auto_certificate_quiz
after insert or update of score, submitted_at on public.quiz_attempts
for each row execute function private.auto_certificate_quiz();

-- شهادة تلقائية للواجب بعد التصحيح
create or replace function private.auto_certificate_assignment()
returns trigger
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  v_max numeric;
  v_title text;
  v_course uuid;
begin
  if new.score is null then return new; end if;
  select a.max_score, a.title, a.course_id into v_max, v_title, v_course
  from public.assignments a where a.id = new.assignment_id;
  if v_max is null or v_max <= 0 then return new; end if;
  if new.score < v_max * 0.6 then return new; end if;
  perform private.award_academy_certificate(
    new.student_id,
    v_course,
    'شهادة إتمام واجب · ' || coalesce(v_title, 'واجب'),
    'royal-gold',
    null,
    new.score,
    v_max
  );
  return new;
end;
$$;
drop trigger if exists academy_auto_certificate_assignment on public.submissions;
create trigger academy_auto_certificate_assignment
after insert or update of score on public.submissions
for each row execute function private.auto_certificate_assignment();

-- الطالب/الامتحان يطلب شهادة من بنك الامتحانات (بعد التصحيح)
create or replace function public.academy_issue_exam_certificate(p_title text, p_score numeric, p_total numeric)
returns uuid
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  v_user uuid := (select auth.uid());
begin
  if v_user is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if p_total is null or p_total <= 0 or p_score is null then return null; end if;
  if p_score < p_total * 0.6 then return null; end if;
  return private.award_academy_certificate(
    v_user,
    null,
    coalesce(nullif(btrim(p_title), ''), 'امتحان الأكاديمية'),
    'teal-gold',
    null,
    p_score,
    p_total
  );
end;
$$;
revoke all on function public.academy_issue_exam_certificate(text, numeric, numeric) from public, anon;
grant execute on function public.academy_issue_exam_certificate(text, numeric, numeric) to authenticated;

-- ═════════ ٦) واجب يُفتح مرة واحدة + نافذة ١٠٠ ساعة + إعادة فتح بعد الدعم ═════════
alter table public.assignments add column if not exists single_attempt boolean not null default false;
alter table public.assignments add column if not exists open_window_hours integer not null default 100;
alter table public.assignments add column if not exists duration_minutes integer;
alter table public.assignments add column if not exists notice text;

create table if not exists public.academy_assignment_opens (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  opened_at timestamptz not null default now(),
  expires_at timestamptz not null,
  submitted_at timestamptz,
  reopen_requested_at timestamptz,
  reopen_count integer not null default 0 check (reopen_count >= 0),
  last_reopened_at timestamptz,
  unique (assignment_id, student_id)
);
alter table public.academy_assignment_opens enable row level security;

drop policy if exists assignment_opens_read_own on public.academy_assignment_opens;
create policy assignment_opens_read_own on public.academy_assignment_opens for select to authenticated
using (student_id = (select auth.uid()) or private.current_academy_role() in ('admin', 'teacher', 'parent'));

drop policy if exists assignment_opens_staff_write on public.academy_assignment_opens;
create policy assignment_opens_staff_write on public.academy_assignment_opens for update to authenticated
using (private.current_academy_role() in ('admin', 'teacher'))
with check (private.current_academy_role() in ('admin', 'teacher'));

-- فتح الواجب لأول مرة (وإعادة الفتح تلقائيًا بعد ساعة من طلب الدعم)
create or replace function public.academy_open_assignment(p_assignment_id uuid)
returns table(state text, opened_at timestamptz, expires_at timestamptz, window_hours integer, reopen_count integer, message text)
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  v_user uuid := (select auth.uid());
  v_row public.academy_assignment_opens;
  v_hours integer;
  v_submitted boolean;
begin
  if v_user is null then raise exception 'Authentication required' using errcode = '42501'; end if;

  select a.open_window_hours into v_hours from public.assignments a where a.id = p_assignment_id;
  if v_hours is null then raise exception 'الواجب غير موجود' using errcode = '22023'; end if;

  select exists (select 1 from public.submissions s where s.assignment_id = p_assignment_id and s.student_id = v_user) into v_submitted;

  select * into v_row from public.academy_assignment_opens o
  where o.assignment_id = p_assignment_id and o.student_id = v_user for update;

  if v_row.id is null then
    insert into public.academy_assignment_opens(assignment_id, student_id, expires_at)
    values (p_assignment_id, v_user, now() + make_interval(hours => v_hours))
    returning * into v_row;
    return query select 'opened'::text, v_row.opened_at, v_row.expires_at, v_hours, v_row.reopen_count,
      format('الواجب مفتوح لمدة %s ساعة من دلوقتي — وبعدها يقفل خالص.', v_hours);
    return;
  end if;

  if v_row.submitted_at is not null or v_submitted then
    update public.academy_assignment_opens set submitted_at = coalesce(submitted_at, now()) where id = v_row.id;
    return query select 'submitted'::text, v_row.opened_at, v_row.expires_at, v_hours, v_row.reopen_count,
      'إنت سلّمت الواجب خلاص ✅'::text;
    return;
  end if;

  if now() < v_row.expires_at then
    return query select 'active'::text, v_row.opened_at, v_row.expires_at, v_hours, v_row.reopen_count,
      'الواجب مفتوح — كمّل بسرعة.'::text;
    return;
  end if;

  if v_row.reopen_requested_at is not null and now() >= v_row.reopen_requested_at + interval '1 hour' then
    update public.academy_assignment_opens
    set expires_at = now() + make_interval(hours => v_hours),
        reopen_requested_at = null,
        reopen_count = v_row.reopen_count + 1,
        last_reopened_at = now()
    where id = v_row.id
    returning * into v_row;
    return query select 'reopened'::text, v_row.opened_at, v_row.expires_at, v_hours, v_row.reopen_count,
      'فتحناهولك تاني بعد مراجعة الدعم — خد بالك المرة دي آخر فرصة.'::text;
    return;
  end if;

  return query select 'locked'::text, v_row.opened_at, v_row.expires_at, v_hours, v_row.reopen_count,
    case when v_row.reopen_requested_at is null
      then 'الواجب قفل. كلم الدعم (العبادي بوت) وابعت المشكلة، وبعد ساعة هنفتحهولك تاني.'
      else 'طلبك وصل الدعم — استنى ساعة وهيفتح لوحده.' end;
end;
$$;
revoke all on function public.academy_open_assignment(uuid) from public, anon;
grant execute on function public.academy_open_assignment(uuid) to authenticated;

create or replace function public.academy_request_assignment_reopen(p_assignment_id uuid)
returns text
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  v_user uuid := (select auth.uid());
  v_row public.academy_assignment_opens;
begin
  if v_user is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  select * into v_row from public.academy_assignment_opens o
  where o.assignment_id = p_assignment_id and o.student_id = v_user for update;
  if v_row.id is null then
    raise exception 'افتح الواجب الأول قبل ما تطلب الدعم' using errcode = '22023';
  end if;
  if v_row.submitted_at is not null then return 'already-submitted'; end if;
  if v_row.reopen_requested_at is not null then return 'pending'; end if;
  update public.academy_assignment_opens set reopen_requested_at = now() where id = v_row.id;
  return 'requested';
end;
$$;
revoke all on function public.academy_request_assignment_reopen(uuid) from public, anon;
grant execute on function public.academy_request_assignment_reopen(uuid) to authenticated;

-- المدرس/المدير يفتح الواجب يدويًا لأي طالب
create or replace function public.academy_staff_unlock_assignment(p_assignment_id uuid, p_student_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  v_hours integer;
  v_expires timestamptz;
begin
  if private.current_academy_role() not in ('admin', 'teacher') then
    raise exception 'Staff only' using errcode = '42501';
  end if;
  select a.open_window_hours into v_hours from public.assignments a where a.id = p_assignment_id;
  if v_hours is null then raise exception 'الواجب غير موجود' using errcode = '22023'; end if;
  insert into public.academy_assignment_opens(assignment_id, student_id, expires_at)
  values (p_assignment_id, p_student_id, now() + make_interval(hours => v_hours))
  on conflict (assignment_id, student_id) do update
    set expires_at = now() + make_interval(hours => v_hours),
        submitted_at = null,
        reopen_requested_at = null,
        reopen_count = public.academy_assignment_opens.reopen_count + 1,
        last_reopened_at = now()
  returning expires_at into v_expires;
  return v_expires;
end;
$$;
revoke all on function public.academy_staff_unlock_assignment(uuid, uuid) from public, anon;
grant execute on function public.academy_staff_unlock_assignment(uuid, uuid) to authenticated;

-- تعليم الواجب كمُسلَّم تلقائيًا
create or replace function private.mark_assignment_open_submitted()
returns trigger
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
begin
  update public.academy_assignment_opens
  set submitted_at = coalesce(submitted_at, now())
  where assignment_id = new.assignment_id and student_id = new.student_id;
  return new;
end;
$$;
drop trigger if exists academy_mark_assignment_open_submitted on public.submissions;
create trigger academy_mark_assignment_open_submitted
after insert on public.submissions
for each row execute function private.mark_assignment_open_submitted();

comment on column public.assignments.single_attempt is 'الواجب يُفتح مرة واحدة وبعدها يحتاج تدخل الدعم';
comment on column public.assignments.open_window_hours is 'عدد ساعات نافذة الواجب من أول فتح (افتراضي 100)';
comment on column public.assignments.duration_minutes is 'مدة الامتحان بالدقايق (اختياري — للمدرس)';
