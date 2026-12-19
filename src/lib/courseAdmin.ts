import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * حذف الكورس — نسخة واحدة موثوقة بتستخدمها كل الشاشات.
 *
 * المشكلة اللي بيحلها: الحذف القديم كان `from('courses').delete()` عادي، وسياسة
 * قاعدة البيانات كانت بتشترط صلاحية في الـJWT مش موجودة، فالطلب بيرجع «نجاح»
 * من غير ما يمسح أي صف — يعني الكورس بيفضل موجود ويرجع تاني بعد التحديث.
 *
 * هنا بننادي دالة السيرفر `academy_delete_course` اللي بتتحقق من الدور وتمسح
 * فعلًا، وبعدها بنتأكد إن الصف راح، وبعدها بنشيل ملفات الكورس من المخزن.
 */

const ERRORS: Record<string, string> = {
  authentication_required: 'سجّل الدخول تاني وبعدين جرّب تحذف.',
  staff_only: 'الحذف متاح للمدرس والمدير بس.',
  course_not_found: 'الكورس ده مش موجود أصلًا — ممكن يكون اتحذف قبل كده.',
  delete_failed: 'قاعدة البيانات رفضت الحذف. جرّب تاني أو كلّم الدعم.',
};

export function friendlyDeleteError(message: string): string {
  const text = String(message || '');
  const code = Object.keys(ERRORS).find((key) => text.includes(key));
  if (code) return ERRORS[code];
  if (/permission|denied|policy|row-level/i.test(text)) {
    return 'مالكش صلاحية تحذف الكورس ده — الحذف للمدرس والمدير بس.';
  }
  if (/foreign key|violates/i.test(text)) {
    return 'فيه بيانات مرتبطة بالكورس بتمنع الحذف — كلّم الدعم يشيلها.';
  }
  return text || 'حصل خطأ غير متوقع وأنا بحذف الكورس.';
}

export type DeleteCourseResult = { ok: boolean; title?: string; message?: string; filesRemoved?: number };

export async function deleteCourseCompletely(
  supabase: SupabaseClient | null,
  courseId: string,
): Promise<DeleteCourseResult> {
  if (!supabase) return { ok: false, message: 'الاتصال بالسيرفر مش متاح دلوقتي.' };
  const id = String(courseId || '').trim();
  if (!id) return { ok: false, message: 'الكورس مش محدد.' };

  // بنجمع مسارات الملفات الأول (المرفقات + الغلاف) قبل ما الصفوف تتمسح
  let paths: string[] = [];
  try {
    const [resources, course] = await Promise.all([
      supabase.from('course_resources').select('storage_path').eq('course_id', id),
      supabase.from('courses').select('cover_path').eq('id', id).maybeSingle(),
    ]);
    const fromResources = ((resources.data || []) as { storage_path?: string | null }[])
      .map((row) => row.storage_path)
      .filter((path): path is string => Boolean(path));
    const cover = (course.data as { cover_path?: string | null } | null)?.cover_path;
    paths = cover ? [...fromResources, cover] : fromResources;
  } catch {
    paths = [];
  }

  const { data, error } = await supabase.rpc('academy_delete_course', { p_course_id: id });
  if (error) return { ok: false, message: friendlyDeleteError(error.message) };

  // تأكيد فعلي: لو الصف لسه موجود يبقى الحذف مانفعش
  const check = await supabase.from('courses').select('id').eq('id', id).maybeSingle();
  if (!check.error && check.data) {
    return { ok: false, message: 'قاعدة البيانات مكتبتش الحذف. جرّب تاني بعد تحديث الصفحة.' };
  }

  const payload = (data || {}) as { storage_paths?: string[]; title?: string };
  const allPaths = [...new Set([...paths, ...(payload.storage_paths || [])])].filter(Boolean);
  let filesRemoved = 0;
  if (allPaths.length) {
    try {
      const removed = await supabase.storage.from('academy-assets').remove(allPaths);
      filesRemoved = removed.error ? 0 : allPaths.length;
    } catch {
      filesRemoved = 0;
    }
  }

  return { ok: true, title: payload.title, filesRemoved };
}
