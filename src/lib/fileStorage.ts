import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * 🗄️ طبقة تخزين موحدة للملفات — بتختار تلقائياً بين:
 *  1) Cloudflare R2 (مخزن خارجي إضافي: 10GB مجاناً + نقل بلا حدود) عبر دالة academy-storage
 *  2) Supabase Storage (الافتراضي الحالي) لو R2 مش مفعّل
 *
 * المسار المخزن في قاعدة البيانات بيبدأ بـ `r2:` لو الملف على R2،
 * والباقي مسارات Supabase زي ما هي — من غير أي تغيير في الجداول.
 */

export const R2_PREFIX = 'r2:';
export const ASSETS_BUCKET = 'academy-assets';
export const SUPABASE_MAX_BYTES = 50 * 1024 * 1024;

export function isR2StoredPath(storedPath: string | null | undefined): boolean {
  return Boolean(storedPath && storedPath.startsWith(R2_PREFIX));
}

export function r2KeyOf(storedPath: string): string {
  return storedPath.startsWith(R2_PREFIX) ? storedPath.slice(R2_PREFIX.length) : storedPath;
}

export type UploadResult = { storedPath: string; provider: 'r2' | 'supabase' };

async function invokeStorage(supabase: SupabaseClient, payload: Record<string, unknown>): Promise<any> {
  try {
    const { data, error } = await supabase.functions.invoke('academy-storage', { body: payload });
    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

/**
 * بيرفع ملف كورس (PDF/صورة) على أفضل مخزن متاح ويرجع المسار اللي يتحفظ في قاعدة البيانات.
 * بيحاول R2 الأول (رابط مباشر من المتصفح للملف كله)، ولو مش مفعّل أو فشل بيرجع لـSupabase.
 * ملفات أكبر من 50MB محتاجة R2 — من غيره الخطأ بيشرح السبب بالعربي.
 */
export async function uploadCourseAsset(
  supabase: SupabaseClient,
  file: File,
  key: string,
): Promise<UploadResult> {
  const contentType = file.type || 'application/pdf';

  const presign = await invokeStorage(supabase, { action: 'presign-put', key, contentType, size: file.size });
  if (presign?.configured && presign?.url) {
    try {
      const response = await fetch(presign.url, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': presign.contentType || contentType },
      });
      if (response.ok) return { storedPath: R2_PREFIX + key, provider: 'r2' };
    } catch {
      /* بنكمّل للبديل تحت */
    }
  }

  if (file.size > SUPABASE_MAX_BYTES) {
    throw new Error('الملف أكبر من ٥٠ ميجا والمخزن الخارجي (R2) مش مفعّل بعد — فعّل مخزن الملفات الإضافي من لوحة Supabase (الخطوات في docs/STORAGE-EXPANSION_AR.md) أو صغّر حجم الملف.');
  }

  const upload = await supabase.storage.from(ASSETS_BUCKET).upload(key, file, { contentType, upsert: false });
  if (upload.error) throw new Error(upload.error.message);
  return { storedPath: key, provider: 'supabase' };
}

/** بيرجع رابط فتح/تنزيل جاهز لأي مسار مخزن (R2 أو Supabase) — أو null لو فشل. */
export async function resolveAssetUrl(
  supabase: SupabaseClient,
  storedPath: string | null | undefined,
  bucket: string = ASSETS_BUCKET,
): Promise<string | null> {
  if (!storedPath) return null;
  if (isR2StoredPath(storedPath)) {
    const presign = await invokeStorage(supabase, { action: 'presign-get', key: r2KeyOf(storedPath) });
    return presign?.url || null;
  }
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(storedPath, 3600);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

/** بيحذف الملف من المخزن اللي اتخزن فيه فعلياً. */
export async function removeCourseAsset(
  supabase: SupabaseClient,
  storedPath: string | null | undefined,
  bucket: string = ASSETS_BUCKET,
): Promise<void> {
  if (!storedPath) return;
  if (isR2StoredPath(storedPath)) {
    await invokeStorage(supabase, { action: 'delete', key: r2KeyOf(storedPath) });
    return;
  }
  await supabase.storage.from(bucket).remove([storedPath]);
}
