-- باتش 64: تصحيح الواجب/الامتحان تلقائيًا على السيرفر
-- (١) الطالب بياخد الأسئلة من غير مفتاح الإجابة
-- (٢) التصحيح والحفظ بيحصلوا في الداتابيز — الطالب مش بيكتب درجته بنفسه
--     (سياسة submissions_student_insert_own_enrolled بتشترط score IS NULL)

create or replace function private.text_tokens(p_text text)
returns text[] language sql immutable as $$
  select coalesce(array_agg(distinct w order by w), '{}'::text[])
  from regexp_split_to_table(lower(coalesce(p_text, '')), '[^a-z0-9\u0621-\u064A]+') as w
  where length(w) > 1
    and w <> all (array['the','a','an','is','are','was','were','to','of','in','on','and','or','it','this','that']);
$$;

create or replace function private.text_match_ratio(p_answer text, p_model text)
returns numeric language plpgsql immutable as $$
declare
  a text[] := private.text_tokens(p_answer);
  m text[] := private.text_tokens(p_model);
  hit int := 0;
begin
  if coalesce(cardinality(m), 0) = 0 then
    return 0::numeric;
  end if;
  select count(*) into hit from unnest(m) as w where w = any(a);
  return hit::numeric / cardinality(m);
end;
$$;

create or replace function public.homework_questions(p_assignment uuid)
returns table(id uuid, prompt text, options jsonb, question_type text)
language plpgsql security definer set search_path = public, private as $$
begin
  if not (
    exists (
      select 1 from assignments a
      join enrollments e on e.course_id = a.course_id
      where a.id = p_assignment and a.published = true
        and e.student_id = auth.uid() and e.status = 'active'
    )
    or exists (select 1 from assignments a where a.id = p_assignment and private.can_manage_academy_course(a.course_id))
  ) then
    raise exception 'مش مسموح تشوف أسئلة الواجب ده';
  end if;

  return query
    select q.id, q.prompt, coalesce(q.options, '[]'::jsonb), coalesce(q.question_type, 'mcq')
    from question_bank q
    where q.assignment_id = p_assignment
    order by q.created_at;
end;
$$;

create or replace function public.submit_homework(p_assignment uuid, p_answers jsonb)
returns jsonb
language plpgsql security definer set search_path = public, private as $$
declare
  v_total int := 0;
  v_correct int := 0;
  v_points numeric := 0;
  v_needs boolean := false;
  v_rows jsonb := '[]'::jsonb;
  v_ratio numeric;
  v_chosen text;
  v_model text;
  v_ok boolean;
  v_max numeric := 100;
  v_score numeric;
  r record;
begin
  if auth.uid() is null then
    raise exception 'لازم تسجل دخول الأول';
  end if;

  if not exists (
    select 1 from assignments a
    join enrollments e on e.course_id = a.course_id
    where a.id = p_assignment and a.published = true
      and e.student_id = auth.uid() and e.status = 'active'
  ) then
    raise exception 'مش مسجل في الكورس بتاع الواجب ده';
  end if;

  select coalesce(max_score, 100) into v_max from assignments where id = p_assignment;
  select count(*) into v_total from question_bank where assignment_id = p_assignment;
  if v_total = 0 then
    raise exception 'الواجب ده لسه من غير أسئلة';
  end if;

  for r in
    select q.id, q.question_type, q.answer_key
    from question_bank q
    where q.assignment_id = p_assignment
    order by q.created_at
  loop
    v_chosen := coalesce(p_answers ->> (r.id::text), '');
    v_model := coalesce(r.answer_key ->> 'answer', '');

    if coalesce(r.question_type, 'mcq') = 'essay' then
      if btrim(v_model) = '' then
        v_needs := true;
        v_ratio := 0;
      else
        v_ratio := private.text_match_ratio(v_chosen, v_model);
      end if;
    else
      v_ok := btrim(v_chosen) <> '' and lower(btrim(v_chosen)) = lower(btrim(v_model));
      v_ratio := case when v_ok then 1::numeric else 0::numeric end;
    end if;

    v_ok := coalesce(v_ratio, 0) >= 0.5;
    if v_ok then v_correct := v_correct + 1; end if;
    v_points := v_points + coalesce(v_ratio, 0);
    v_rows := v_rows || jsonb_build_object(
      'id', r.id,
      'chosen', v_chosen,
      'model', v_model,
      'ratio', round(coalesce(v_ratio, 0), 3),
      'ok', v_ok
    );
  end loop;

  v_score := case when v_needs then null else round(v_max * v_points / v_total) end;

  delete from submissions where assignment_id = p_assignment and student_id = auth.uid();
  insert into submissions (assignment_id, student_id, answer_text, score, graded_at)
  values (
    p_assignment,
    auth.uid(),
    'تصحيح تلقائي: ' || v_correct || ' من ' || v_total || ' · ' || round(100 * v_points / v_total) || '%',
    v_score,
    case when v_needs then null else now() end
  );

  return jsonb_build_object(
    'total', v_total,
    'correct', v_correct,
    'percent', round(100 * v_points / v_total),
    'score', v_score,
    'max_score', v_max,
    'needs_teacher', v_needs,
    'rows', v_rows
  );
end;
$$;

revoke all on function public.homework_questions(uuid) from public;
revoke all on function public.submit_homework(uuid, jsonb) from public;
grant execute on function public.homework_questions(uuid) to authenticated;
grant execute on function public.submit_homework(uuid, jsonb) to authenticated;
