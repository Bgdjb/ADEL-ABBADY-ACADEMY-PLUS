-- Pass 69: تصنيف مقترحات مجلس التطوير — تلقائي / يحتاج تأكيد المدير.
-- قرار المدير: التطوير والإضافات وتدريب أدوات الذكاء الاصطناعي وتقوية البيانات
-- بتتنفذ تلقائياً أسبوعياً من غير انتظار، والحذف/الإزالة وتعديل شكل المنصة بس
-- اللي بيستنى تأكيد المدير على المنصة (status = 'pending').
-- الافتراضي 'confirm' أماناً: أي مقترح غير مصنّف يستنى التأكيد.

alter table public.academy_dev_proposals
  add column if not exists action_level text not null default 'confirm';

create index if not exists academy_dev_proposals_action_level_idx
  on public.academy_dev_proposals (action_level);

-- توسيع أنواع صفوف المعرفة: مكتبة المنصة (قواعد/قراءة/كتابة/مفردات) +
-- ماتيريال الوزارة الأسبوعي + صفوف بيانات المجلس التي يقرأها مشغّل السيرفر.
alter table public.academy_knowledge drop constraint if exists academy_knowledge_kind_check;
alter table public.academy_knowledge add constraint academy_knowledge_kind_check
  check (kind in ('text', 'image', 'pdf', 'video', 'note', 'grammar', 'reading', 'writing', 'vocabulary', 'ministry-vocab', 'ministry-grammar', 'ministry-exam', 'ministry-plan', 'council-data'));
