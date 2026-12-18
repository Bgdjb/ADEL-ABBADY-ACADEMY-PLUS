-- باتش 49: المدرس بصلاحيات المدير بالكامل (مع سيب تغيير الأدوار للمدير فقط للأمان)
-- ملاحظة: تغيير دور أي حساب (academy_role) بيفضل للمدير فقط لأنه تصعيد صلاحيات.

-- ١) حذف الكورسات
drop policy if exists "courses_admin_delete" on public.courses;
drop policy if exists "courses_staff_delete" on public.courses;
create policy "courses_staff_delete" on public.courses for delete to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin', 'teacher'));

-- ٢) حذف ملفات الأكاديمية من التخزين
drop policy if exists "academy_assets_admin_delete" on storage.objects;
drop policy if exists "academy_assets_staff_delete" on storage.objects;
create policy "academy_assets_staff_delete" on storage.objects for delete to authenticated
using (bucket_id = 'academy-assets' and (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin', 'teacher'));

-- ٣) المجموعات
drop policy if exists academy_groups_admin_delete on public.academy_groups;
drop policy if exists academy_groups_staff_delete on public.academy_groups;
create policy academy_groups_staff_delete on public.academy_groups
for delete to authenticated using (private.current_academy_role() in ('admin', 'teacher'));

-- ٤) المدفوعات
drop policy if exists academy_payments_admin_update on public.academy_payments;
create policy academy_payments_admin_update on public.academy_payments
for update to authenticated using (private.current_academy_role() in ('admin', 'teacher'))
with check (private.current_academy_role() in ('admin', 'teacher'));

drop policy if exists academy_payments_admin_delete on public.academy_payments;
create policy academy_payments_admin_delete on public.academy_payments
for delete to authenticated using (private.current_academy_role() in ('admin', 'teacher'));

-- ٥) الشهادات
drop policy if exists academy_certificates_admin_delete on public.academy_certificates;
create policy academy_certificates_admin_delete on public.academy_certificates
for delete to authenticated using (private.current_academy_role() in ('admin', 'teacher'));

-- ٦) روابط أولياء الأمور
drop policy if exists parent_links_admin_manage on public.parent_student_links;
create policy parent_links_admin_manage on public.parent_student_links
for all to authenticated using (private.current_academy_role() in ('admin', 'teacher'))
with check (private.current_academy_role() in ('admin', 'teacher'));

-- ٧) ملفات الطلاب (بيانات الملف فقط — الدور مستثنى لأن العمود مش ممنوح للتعديل)
drop policy if exists profiles_admin_update_all on public.academy_profiles;
create policy profiles_admin_update_all on public.academy_profiles for update to authenticated
using (private.current_academy_role() in ('admin', 'teacher'))
with check (private.current_academy_role() in ('admin', 'teacher'));
