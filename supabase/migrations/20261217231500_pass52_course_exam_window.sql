-- باتش ٥٢: ميعاد محدد لامتحان الكورس كمان — ويتعدّل في أي وقت من محرر الكورس.
alter table public.courses
  add column if not exists exam_opens_at timestamptz,
  add column if not exists exam_closes_at timestamptz;

comment on column public.courses.exam_opens_at is 'باتش 52: وقت فتح امتحان الكورس — يعدّله المدرس/المدير في أي وقت.';
comment on column public.courses.exam_closes_at is 'باتش 52: آخر ميعاد لامتحان الكورس — يعدّله المدرس/المدير في أي وقت.';
