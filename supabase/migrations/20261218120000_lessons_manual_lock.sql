-- قفل المحاضرات اليدوي 🔒
-- المدرس بيقدر يحدد من معمل إنشاء الكورس أي محاضرة تفضل مقفولة للطالب
-- لحد ما يفتحها بنفسه. الافتراضي: مفتوحة.
alter table if exists public.lessons
  add column if not exists locked boolean not null default false;

comment on column public.lessons.locked is 'المحاضرة مقفولة للطالب لحد ما المدرس يفتحها';
