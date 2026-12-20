-- باتش 65: الامتحانات بقت بتصحح الأسئلة المقالية بتشابه الكلمات
-- (قبل كده كانت مقارنة نصية صارمة فالطالب كان بياخد صفر على أي إجابة مكتوبة)

create or replace function private.submit_academy_quiz(p_course_id uuid, p_title text, p_answers jsonb)
returns table(attempt_id uuid, score numeric, max_score numeric, submitted_at timestamp with time zone)
language plpgsql security definer set search_path = public, private, pg_temp as $$
declare
  v_user uuid := (select auth.uid());
  v_total integer;
  v_valid integer;
  v_score numeric := 0;
  v_id uuid;
  v_submitted timestamptz := now();
  r record;
  v_answer text;
  v_model text;
begin
  if v_user is null or private.current_academy_role() is distinct from 'student' then
    raise exception 'Student authentication required' using errcode = '42501';
  end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'object' then
    raise exception 'Answers must be a JSON object' using errcode = '22023';
  end if;
  if length(btrim(coalesce(p_title, ''))) < 2 or length(p_title) > 180 then
    raise exception 'Invalid quiz title' using errcode = '22023';
  end if;

  select count(*) into v_total from jsonb_each(p_answers);
  if v_total < 1 or v_total > 50 then
    raise exception 'Quiz must contain between 1 and 50 answers' using errcode = '22023';
  end if;

  if not exists (
    select 1 from public.enrollments e
    join public.courses c on c.id = e.course_id
    where e.course_id = p_course_id and e.student_id = v_user
      and e.status = 'active' and c.published = true
  ) then
    raise exception 'Active enrollment required' using errcode = '42501';
  end if;

  select count(*) into v_valid
  from jsonb_each(p_answers) a
  join public.question_bank q on q.id = (a.key)::uuid and q.course_id = p_course_id;
  if v_valid <> v_total then
    raise exception 'One or more questions are invalid for this course' using errcode = '22023';
  end if;

  for r in
    select q.id, q.question_type, q.answer_key
    from jsonb_each(p_answers) a
    join public.question_bank q on q.id = (a.key)::uuid and q.course_id = p_course_id
  loop
    v_answer := btrim(coalesce(p_answers ->> (r.id::text), ''));
    v_model := btrim(coalesce(r.answer_key ->> 'answer', ''));
    if coalesce(r.question_type, 'mcq') = 'essay' then
      if v_model <> '' then
        v_score := v_score + private.text_match_ratio(v_answer, v_model);
      end if;
    elsif v_answer <> '' and lower(v_answer) = lower(v_model) then
      v_score := v_score + 1;
    end if;
  end loop;

  v_score := round(v_score);

  insert into public.quiz_attempts(student_id, course_id, title, answers, score, max_score, submitted_at)
  values (v_user, p_course_id, btrim(p_title), p_answers, v_score, v_total, v_submitted)
  returning id into v_id;

  return query select v_id, v_score, v_total::numeric, v_submitted;
end;
$$;
