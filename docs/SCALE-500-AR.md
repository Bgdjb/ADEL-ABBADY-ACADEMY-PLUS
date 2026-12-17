# جاهزية المنصة لـ٥٠٠+ طالب (وأكثر)

## إيه اللي اتعمل فعلًا
1. **١٩ فهرس قاعدة بيانات** على الجداول الأكتر استخدامًا (في migration `scale_indexes_for_500_students`):
   - `academy_profiles` (الدور، حالة الحساب، تاريخ التسجيل)
   - `enrollments` · `submissions` · `attendance` · `quiz_attempts`
   - `academy_points_ledger` · `academy_notifications` (+ فهرس للحاجات غير المقروءة)
   - `academy_vocabulary_items` · `academy_spaced_reviews` · `academy_mistake_vault`
   - `academy_login_codes` (الكود + المستخدم) · `lessons` · `course_units` · `academy_dictionary_entries`
2. **مركز «جاهزية ٥٠٠+ طالب»** جوه المنصة (للمدير): بيقرأ أعداد حقيقية (حسابات/كورسات/واجبات/كلمات القاموس/سجل العمليات/أكواد الدخول)،
   بيقيس زمن الاستجابة، وبيعرض خطة الاستيعاب نصّية.
3. **الملفات الثابتة على شبكة توصيل**: الموقع Static على GitHub Pages، فمش فيه سيرفر واحد بيتعب مع كل الطلبة،
   والقاموس وصور الأبطال بيتحفظوا في كاش المتصفح (Service Worker) — ٥٠٠ جهاز مش بينزّلوا نفس الملف كل مرة.
4. **الخصوصية مع التوسّع**: كل استعلام محمي بـRLS — الطالب بيشوف بياناته بس، فزيادة الأعداد مش بتفتح ثغرات.

## خطة أرقام
| عدد الطلبة | الوضع |
| --- | --- |
| ٥٠ – ٥٠٠ | الخطة الحالية كفاية تمامًا (مجاني Supabase + Pages) |
| ٥٠٠ – ٢٠٠٠ | راجع تبويب Database في Supabase + خلي التقارير شهرية/على دفعات |
| ٢٠٠٠+ | فيديو على YouTube/Storage، تقارير مجمّعة (Materialized views)، وخطة Pro في Supabase |

## راقب إيه
- زمن استجابة أي استعلام > ٣٠٠ مللي ثانية → ضيف فهرس.
- حجم `academy_dictionary_entries` ثابت تقريبًا (٨٧ ألف صف) — مش بيتأثر بعدد الطلبة.
- `academy_notifications` و`academy_audit_log` بيكبروا بسرعة → تنضيف دوري كل ٦ شهور.
