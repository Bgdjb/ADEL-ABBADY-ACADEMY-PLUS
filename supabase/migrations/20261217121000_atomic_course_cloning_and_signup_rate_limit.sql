create or replace function public.clone_academy_course(p_course_id uuid)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_user uuid := (select auth.uid());
  v_course_id uuid;
  v_new_id uuid;
  r record;
begin
  if v_user is null or not private.can_manage_academy_course(p_course_id) then
    raise exception 'Course management permission required' using errcode = '42501';
  end if;

  create temporary table if not exists pg_temp.academy_clone_unit_map(
    old_id uuid primary key,
    new_id uuid not null
  ) on commit drop;
  create temporary table if not exists pg_temp.academy_clone_lesson_map(
    old_id uuid primary key,
    new_id uuid not null
  ) on commit drop;
  create temporary table if not exists pg_temp.academy_clone_assignment_map(
    old_id uuid primary key,
    new_id uuid not null
  ) on commit drop;
  truncate table pg_temp.academy_clone_unit_map, pg_temp.academy_clone_lesson_map, pg_temp.academy_clone_assignment_map;

  insert into public.courses (
    title, description, grade_level, cefr_level, cover_path, published, created_by,
    price_egp, sale_price_egp, sale_starts_at, sale_ends_at,
    education_stage, school_year, subject, academic_term, target_group
  )
  select
    c.title || ' — نسخة جديدة', c.description, c.grade_level, c.cefr_level, c.cover_path,
    false, v_user, c.price_egp, c.sale_price_egp, c.sale_starts_at, c.sale_ends_at,
    c.education_stage, c.school_year, c.subject, c.academic_term, c.target_group
  from public.courses c
  where c.id = p_course_id
  returning id into v_course_id;

  if v_course_id is null then
    raise exception 'Course not found' using errcode = 'P0002';
  end if;

  for r in
    select * from public.course_units where course_id = p_course_id order by sort_order, created_at
  loop
    insert into public.course_units (course_id, title, description, sort_order)
    values (v_course_id, r.title, r.description, r.sort_order)
    returning id into v_new_id;
    insert into pg_temp.academy_clone_unit_map values (r.id, v_new_id);
  end loop;

  for r in
    select l.*, um.new_id as new_unit_id
    from public.lessons l
    join public.course_units u on u.id = l.unit_id
    join pg_temp.academy_clone_unit_map um on um.old_id = u.id
    where u.course_id = p_course_id
    order by u.sort_order, l.sort_order, l.created_at
  loop
    insert into public.lessons (
      unit_id, title, lesson_type, content, media_path, duration_seconds,
      sort_order, published, quality_sources, subtitle_ar_path, subtitle_en_path
    ) values (
      r.new_unit_id, r.title, r.lesson_type, r.content, r.media_path, r.duration_seconds,
      r.sort_order, false, r.quality_sources, r.subtitle_ar_path, r.subtitle_en_path
    ) returning id into v_new_id;
    insert into pg_temp.academy_clone_lesson_map values (r.id, v_new_id);
  end loop;

  insert into public.course_resources (
    course_id, lesson_id, title, resource_type, storage_path, external_url, created_by
  )
  select
    v_course_id, lm.new_id, cr.title, cr.resource_type, cr.storage_path, cr.external_url, v_user
  from public.course_resources cr
  left join pg_temp.academy_clone_lesson_map lm on lm.old_id = cr.lesson_id
  where cr.course_id = p_course_id;

  for r in
    select a.*, lm.new_id as new_lesson_id
    from public.assignments a
    left join pg_temp.academy_clone_lesson_map lm on lm.old_id = a.lesson_id
    where a.course_id = p_course_id
    order by a.created_at
  loop
    insert into public.assignments (
      course_id, lesson_id, title, instructions, due_at, max_score, published, created_by
    ) values (
      v_course_id, r.new_lesson_id, r.title, r.instructions, r.due_at,
      r.max_score, false, v_user
    ) returning id into v_new_id;
    insert into pg_temp.academy_clone_assignment_map values (r.id, v_new_id);
  end loop;

  insert into public.assignment_answer_keys (
    assignment_id, answer_key, explanation, rubric, updated_by
  )
  select am.new_id, k.answer_key, k.explanation, k.rubric, v_user
  from public.assignment_answer_keys k
  join public.assignments a on a.id = k.assignment_id
  join pg_temp.academy_clone_assignment_map am on am.old_id = a.id
  where a.course_id = p_course_id;

  insert into public.question_bank (
    course_id, lesson_id, skill, question_type, prompt, options,
    answer_key, explanation, difficulty, created_by
  )
  select
    v_course_id, lm.new_id, q.skill, q.question_type, q.prompt, q.options,
    q.answer_key, q.explanation, q.difficulty, v_user
  from public.question_bank q
  left join pg_temp.academy_clone_lesson_map lm on lm.old_id = q.lesson_id
  where q.course_id = p_course_id;

  return v_course_id;
end;
$function$;
revoke all on function public.clone_academy_course(uuid) from public, anon, authenticated;
grant execute on function public.clone_academy_course(uuid) to authenticated;

create or replace function public.record_academy_signup_attempt(
  p_phone_hash text,
  p_ip_hash text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_since timestamptz := now() - interval '20 minutes';
  v_phone_attempts integer;
  v_ip_attempts integer;
begin
  if coalesce(p_phone_hash, '') !~ '^[0-9a-f]{64}$'
      or coalesce(p_ip_hash, '') !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid signup attempt fingerprint' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_phone_hash), hashtext(p_ip_hash));
  select count(*) into v_phone_attempts
  from public.academy_signup_attempts
  where phone_hash = p_phone_hash and created_at >= v_since;
  select count(*) into v_ip_attempts
  from public.academy_signup_attempts
  where ip_hash = p_ip_hash and created_at >= v_since;

  if v_phone_attempts >= 3 or v_ip_attempts >= 10 then
    return false;
  end if;
  insert into public.academy_signup_attempts (phone_hash, ip_hash)
  values (p_phone_hash, p_ip_hash);
  return true;
end;
$function$;
revoke all on function public.record_academy_signup_attempt(text,text) from public, anon, authenticated;
grant execute on function public.record_academy_signup_attempt(text,text) to service_role;
