-- Pass 39: كورسات كل سنة دراسية لوحدها.
-- الطالب يشوف كورسات سنته + الكورسات العامة (بدون سنة/صف) + أي كورس ملتحق بيه،
-- والزائر (anon) لسه يقدر يتفرج على الكورسات المنشورة، والمدرس/المدير يشوفوا كل حاجة.
alter policy courses_read_published_or_staff on public.courses using (
  (
    published = true
    and (
      auth.uid() is null
      or private.current_academy_role() is distinct from 'student'
      or private.student_can_read_grade_course(id)
      or exists (
        select 1 from public.enrollments e
        where e.course_id = courses.id
          and e.student_id = (select auth.uid())
          and e.status = 'active'
      )
    )
  )
  or (
    ((select auth.uid()) is not null)
    and (
      private.current_academy_role() = 'admin'
      or (
        private.current_academy_role() = 'teacher'
        and (
          created_by = (select auth.uid())
          or exists (
            select 1 from public.academy_groups g
            where g.course_id = courses.id and g.teacher_id = (select auth.uid())
          )
        )
      )
    )
  )
);
