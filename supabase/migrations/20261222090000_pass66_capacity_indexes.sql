-- Pass 66: فهارس السعة والأداء — تسريع استعلامات المنصة الأكثر استخداماً مع نمو البيانات
-- (الرئيسية، الكورسات، الملف الشخصي، الواجبات، مهام الذكاء الاصطناعي، تقدم الدروس)
-- كل الفهارس IF NOT EXISTS عشان الترحيل آمن لو اتشغّل مرتين.

create index if not exists courses_published_created_idx on public.courses (published, created_at desc);
create index if not exists courses_school_year_idx on public.courses (school_year);
create index if not exists courses_grade_level_idx on public.courses (grade_level);
create index if not exists academy_profiles_role_idx on public.academy_profiles (academy_role);
create index if not exists academy_profiles_grade_idx on public.academy_profiles (grade_level);
create index if not exists course_units_course_sort_idx on public.course_units (course_id, sort_order);
create index if not exists lessons_unit_sort_idx on public.lessons (unit_id, sort_order);
create index if not exists lessons_published_idx on public.lessons (published);
create index if not exists enrollments_student_idx on public.enrollments (student_id);
create index if not exists enrollments_course_idx on public.enrollments (course_id);
create index if not exists assignments_course_idx on public.assignments (course_id);
create index if not exists submissions_assignment_student_idx on public.submissions (assignment_id, student_id);
create index if not exists academy_ai_tasks_creator_created_idx on public.academy_ai_tasks (created_by, created_at desc);
create index if not exists academy_lesson_progress_student_lesson_idx on public.academy_lesson_progress (student_id, lesson_id);
create index if not exists quiz_attempts_student_submitted_idx on public.quiz_attempts (student_id, submitted_at desc);
create index if not exists skill_progress_student_idx on public.skill_progress (student_id);
