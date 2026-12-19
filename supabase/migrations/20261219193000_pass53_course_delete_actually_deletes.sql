-- باتش 53: حذف الكورس بقى بيمسح فعلًا
-- السبب: سياسة الحذف كانت بتشترط app_metadata.academy_role في الـJWT (مش موجودة لأي حساب)،
-- وكمان كانت فيه مفاتيح أجنبية NO ACTION بتمنع الحذف.

drop policy if exists courses_staff_delete on public.courses;
create policy courses_staff_delete on public.courses
  for delete using (private.can_manage_academy_course(id));

-- المفاتيح اللي كانت بتمنع الحذف -> SET NULL (نسيب أثر الطالب: شهادات، محاولات…)
alter table public.academy_certificates drop constraint if exists academy_certificates_course_id_fkey;
alter table public.academy_certificates
  add constraint academy_certificates_course_id_fkey
  foreign key (course_id) references public.courses(id) on delete set null;

alter table public.academy_exam_bank drop constraint if exists academy_exam_bank_course_id_fkey;
alter table public.academy_exam_bank
  add constraint academy_exam_bank_course_id_fkey
  foreign key (course_id) references public.courses(id) on delete set null;

alter table public.academy_exam_bank drop constraint if exists academy_exam_bank_lesson_id_fkey;
alter table public.academy_exam_bank
  add constraint academy_exam_bank_lesson_id_fkey
  foreign key (lesson_id) references public.lessons(id) on delete set null;

alter table public.academy_groups drop constraint if exists academy_groups_course_id_fkey;
alter table public.academy_groups
  add constraint academy_groups_course_id_fkey
  foreign key (course_id) references public.courses(id) on delete set null;

alter table public.quiz_attempts drop constraint if exists quiz_attempts_course_id_fkey;
alter table public.quiz_attempts
  add constraint quiz_attempts_course_id_fkey
  foreign key (course_id) references public.courses(id) on delete set null;

alter table public.assignments drop constraint if exists assignments_lesson_id_fkey;
alter table public.assignments
  add constraint assignments_lesson_id_fkey
  foreign key (lesson_id) references public.lessons(id) on delete set null;

alter table public.question_bank drop constraint if exists question_bank_lesson_id_fkey;
alter table public.question_bank
  add constraint question_bank_lesson_id_fkey
  foreign key (lesson_id) references public.lessons(id) on delete set null;

alter table public.academy_knowledge drop constraint if exists academy_knowledge_course_id_fkey;
alter table public.academy_knowledge
  add constraint academy_knowledge_course_id_fkey
  foreign key (course_id) references public.courses(id) on delete set null;

alter table public.academy_knowledge drop constraint if exists academy_knowledge_lesson_id_fkey;
alter table public.academy_knowledge
  add constraint academy_knowledge_lesson_id_fkey
  foreign key (lesson_id) references public.lessons(id) on delete set null;

alter table public.academy_voice_submissions drop constraint if exists academy_voice_submissions_assignment_id_fkey;
alter table public.academy_voice_submissions
  add constraint academy_voice_submissions_assignment_id_fkey
  foreign key (assignment_id) references public.assignments(id) on delete set null;

-- حذف مضمون من السيرفر: بيتأكد من الدور، بيمسح الكورس، بيرجع مسارات الملفات
-- عشان الواجهة تشيلها من المخزن، وبيسجل العملية في سجل الأكاديمية.
create or replace function public.academy_delete_course(p_course_id uuid)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'private', 'pg_temp'
as $$
declare
  v_actor uuid := (select auth.uid());
  v_role text := private.current_academy_role();
  v_title text;
  v_paths text[];
  v_rows integer := 0;
begin
  if v_actor is null then raise exception 'authentication_required'; end if;
  if v_role not in ('admin', 'teacher') then raise exception 'staff_only'; end if;

  select c.title into v_title from public.courses c where c.id = p_course_id;
  if v_title is null then raise exception 'course_not_found'; end if;

  select coalesce(array_agg(r.storage_path) filter (where r.storage_path is not null), '{}')
    into v_paths
    from public.course_resources r
   where r.course_id = p_course_id;

  delete from public.courses where id = p_course_id;
  get diagnostics v_rows = row_count;
  if v_rows = 0 then raise exception 'delete_failed'; end if;

  insert into public.academy_audit_log(actor_id, action, entity_type, entity_id, details)
  values (v_actor, 'course_deleted', 'course', p_course_id::text,
          jsonb_build_object('title', v_title, 'files', coalesce(array_length(v_paths, 1), 0)));

  return jsonb_build_object('deleted', true, 'title', v_title, 'storage_paths', to_jsonb(v_paths));
end;
$$;

grant execute on function public.academy_delete_course(uuid) to authenticated;
