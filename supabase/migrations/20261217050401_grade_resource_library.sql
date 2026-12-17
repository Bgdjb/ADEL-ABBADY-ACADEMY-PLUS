-- Students can read published resources, units and lesson files for their own academic year.
create or replace function private.student_can_read_grade_course(p_course_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = public, private, pg_temp
as $$
  select exists (
    select 1
    from public.academy_profiles p
    join public.courses c on c.id = p_course_id
    where p.id = (select auth.uid())
      and p.academy_role = 'student'
      and p.account_status = 'active'
      and c.published = true
      and (
        (p.grade_level = 'الصف الأول الإعدادي' and (c.school_year = 'first_prep' or c.grade_level = 'الأول الإعدادي'))
        or (p.grade_level = 'الصف الثاني الإعدادي' and (c.school_year = 'second_prep' or c.grade_level = 'الثاني الإعدادي'))
        or (p.grade_level = 'الصف الثالث الإعدادي' and (c.school_year = 'third_prep' or c.grade_level = 'الثالث الإعدادي'))
        or (p.grade_level = 'الصف الأول الثانوي العام' and (c.school_year = 'first_secondary' or c.grade_level = 'الأول الثانوي'))
        or (p.grade_level = 'الصف الثاني الثانوي العام' and (c.school_year = 'second_secondary' or c.grade_level = 'الثاني الثانوي'))
        or (p.grade_level = 'الصف الثالث الثانوي العام' and (c.school_year = 'third_secondary' or c.grade_level = 'الثالث الثانوي'))
        or (p.grade_level = 'الأول الثانوي بكالوريا' and (c.school_year = 'first_baccalaureate' or c.grade_level = 'البكالوريا - السنة الأولى'))
        or (p.grade_level = 'الثاني الثانوي بكالوريا' and (c.school_year = 'second_baccalaureate' or c.grade_level = 'البكالوريا - السنة الثانية'))
      )
  );
$$;

revoke all on function private.student_can_read_grade_course(uuid) from public, anon;
grant execute on function private.student_can_read_grade_course(uuid) to authenticated;

create policy resources_student_grade_read
on public.course_resources
for select
to authenticated
using (private.student_can_read_grade_course(course_id));

create policy units_student_grade_read
on public.course_units
for select
to authenticated
using (private.student_can_read_grade_course(course_id));

create policy lessons_student_grade_read
on public.lessons
for select
to authenticated
using (
  lessons.published = true
  and exists (
    select 1
    from public.course_units u
    where u.id = lessons.unit_id
      and private.student_can_read_grade_course(u.course_id)
  )
);
