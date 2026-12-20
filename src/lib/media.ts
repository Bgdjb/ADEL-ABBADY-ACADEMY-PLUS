/**
 * media.ts — قراءة أي رابط فيديو/ملف المستر بيلزقه في الكورس.
 *
 * المشكلة اللي بيحلها: قبل كده كان النظام بيعرف يوتيوب بس، فأي رابط تاني
 * (Google Drive، فيميو، MP4 مباشر، فيسبوك) كان بيتحفظ بيت الدرس من غير ما
 * يظهر للطالب. هنا بنحوّل أي رابط لشكل نقدر نشغّله جوه المنصة على طول.
 */

export type MediaKind = 'youtube' | 'vimeo' | 'drive' | 'docs' | 'facebook' | 'file' | 'embed' | 'page' | 'storage' | 'invalid';

export type MediaInfo = {
  kind: MediaKind;
  /** الرابط بعد التنضيف (بيتخزن زي ما هو) */
  url: string;
  /** رابط جاهز للـiframe أو للمشغل */
  embedUrl: string;
  id: string | null;
  /** اسم مختصر بالعربي يظهر للمدرس والطالب */
  label: string;
  /** صورة غلاف جاهزة (يوتيوب) */
  poster: string | null;
  /** يقدر يتشغّل جوه المنصة مباشرة؟ */
  inline: boolean;
  /** رسالة مساعدة قصيرة */
  hint: string;
};

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

function clean(raw: string): string {
  return String(raw || '').replace(/[\u200e\u200f\u202a-\u202e]/g, '').trim();
}

/** بيضيف https:// لو المستر كتب الرابط من غير بروتوكول */
function withScheme(value: string): string {
  if (!value) return '';
  if (/^[a-z]+:\/\//i.test(value)) return value;
  if (/^\/\//.test(value)) return 'https:' + value;
  if (/^[\w-]+(\.[\w-]+)+(\/|$|\?)/.test(value) && !/\s/.test(value)) return 'https://' + value;
  return value;
}

function youtubeId(parsed: URL): string | null {
  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  if (host === 'youtu.be') {
    const id = parsed.pathname.split('/').filter(Boolean)[0] || '';
    return YOUTUBE_ID.test(id) ? id : null;
  }
  if (!/(^|\.)youtube(-nocookie)?\.com$/.test(host)) return null;
  const parts = parsed.pathname.split('/').filter(Boolean);
  const candidate = parsed.searchParams.get('v')
    || (['embed', 'shorts', 'live', 'v'].includes(parts[0]) ? parts[1] : '');
  return candidate && YOUTUBE_ID.test(candidate) ? candidate : null;
}

function driveId(parsed: URL): string | null {
  const byPath = parsed.pathname.match(/\/file\/d\/([\w-]{10,})/);
  if (byPath) return byPath[1];
  const fromQuery = parsed.searchParams.get('id');
  if (fromQuery && /^[\w-]{10,}$/.test(fromQuery)) return fromQuery;
  return null;
}

const FILE_EXT: Record<string, MediaKind> = {
  mp4: 'file', m4v: 'file', webm: 'file', ogv: 'file', ogg: 'file', mov: 'file', mp3: 'file',
  m4a: 'file', wav: 'file', aac: 'file', png: 'file', jpg: 'file', jpeg: 'file', webp: 'file', gif: 'file',
};

export function extensionOf(value: string): string {
  const path = String(value || '').split(/[?#]/)[0];
  const match = path.match(/\.([a-z0-9]{2,5})$/i);
  return match ? match[1].toLowerCase() : '';
}

/**
 * بيحوّل أي رابط فيديو لوصف كامل. بيرجّع kind='invalid' لو الرابط مش رابط خالص.
 */
export function parseMediaUrl(raw: string): MediaInfo {
  const value = withScheme(clean(raw));
  const empty: MediaInfo = { kind: 'invalid', url: value, embedUrl: '', id: null, label: 'رابط غير صالح', poster: null, inline: false, hint: 'الصق رابط الفيديو (يوتيوب أو Google Drive أو رابط MP4 مباشر).' };
  if (!value) return empty;

  // ملف مرفوع على مخزن الأكاديمية (مسار داخلي زي <user-id>/<course-id>/video.mp4)
  if (!/^[a-z]+:\/\//i.test(value)) {
    if (/\.(mp4|m4v|webm|ogv|ogg|mov|mp3|m4a|wav|aac)$/i.test(value)) {
      return { kind: 'storage', url: value, embedUrl: '', id: null, label: 'ملف مرفوع', poster: null, inline: true, hint: 'الملف مرفوع على الأكاديمية وهيتشغّل جوه المنصة.' };
    }
    return { ...empty, hint: 'لو الرابط من غير https:// اكتبه كامل، مثال: https://youtu.be/…' };
  }

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return empty;
  }
  if (!/^https?:$/.test(parsed.protocol)) return empty;

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

  const ytId = youtubeId(parsed);
  if (ytId) {
    return {
      kind: 'youtube',
      url: 'https://www.youtube.com/watch?v=' + ytId,
      embedUrl: 'https://www.youtube-nocookie.com/embed/' + ytId,
      id: ytId,
      label: 'يوتيوب',
      poster: 'https://i.ytimg.com/vi/' + ytId + '/hqdefault.jpg',
      inline: true,
      hint: 'هيتشغّل بمشغل الأكاديمية بالفصول والسرعة والترجمة.',
    };
  }

  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const id = (parsed.pathname.match(/(\d{5,})/) || [])[1] || null;
    if (id) {
      return { kind: 'vimeo', url: 'https://vimeo.com/' + id, embedUrl: 'https://player.vimeo.com/video/' + id, id, label: 'فيميو', poster: null, inline: true, hint: 'هيتشغّل جوه المنصة من فيميو.' };
    }
  }

  if (host === 'drive.google.com') {
    const id = driveId(parsed);
    if (id) {
      return { kind: 'drive', url: value, embedUrl: 'https://drive.google.com/file/d/' + id + '/preview', id, label: 'Google Drive', poster: null, inline: true, hint: 'اتأكد إن صلاحية الملف «أي حد معاه الرابط» عشان الطلاب يشوفوه.' };
    }
  }

  if (host === 'docs.google.com') {
    const preview = value.replace(/\/(edit|view)(\?.*)?$/i, '/preview');
    return { kind: 'docs', url: value, embedUrl: preview, id: null, label: 'Google Docs', poster: null, inline: true, hint: 'هيتعرض جوه المنصة — خلي الصلاحية «معاه الرابط».' };
  }

  if (/(^|\.)facebook\.com$/.test(host) || host === 'fb.watch') {
    return { kind: 'facebook', url: value, embedUrl: 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(value), id: null, label: 'فيسبوك', poster: null, inline: true, hint: 'لازم الفيديو يكون عام (Public) عشان يظهر.' };
  }

  const ext = extensionOf(value);
  if (FILE_EXT[ext]) {
    const audio = ['mp3', 'm4a', 'wav', 'aac', 'ogg'].includes(ext);
    const image = ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext);
    return {
      kind: 'file',
      url: value,
      embedUrl: value,
      id: null,
      label: image ? 'صورة' : audio ? 'ملف صوتي' : 'فيديو مباشر',
      poster: null,
      inline: true,
      hint: 'الملف هيتشغّل بمشغل المنصة. لو مش بيشتغل يبقى الرابط مش مباشر — ارفع الملف من التليفون أحسن.',
    };
  }

  // استضافة رخيصة/مجانية (Cloudflare R2 · Backblaze B2) — روابط عامة بتتفتح جوه المشغل
  // حتى لو ملهاش امتداد (زي .../lessons/unit-1/video). ده بيخلي «الخطة المجانية» شغالة فعلاً.
  const budgetHost = /(^|\.)r2\.dev$|cloudflarestorage\.com$|(^|\.)backblazeb2\.com$/i.test(host);
  if (budgetHost) {
    return {
      kind: 'file',
      url: value,
      embedUrl: value,
      id: null,
      label: /backblazeb2\.com$/i.test(host) ? 'ملف على Backblaze B2' : 'ملف على Cloudflare R2',
      poster: null,
      inline: true,
      hint: 'الملف مستضاف بره المنصة — لازم يكون عام (Public) عشان الطالب يشغّله من غير تسجيل دخول.',
    };
  }

  if (/\/embed\//.test(parsed.pathname) || /player\./.test(host)) {
    return { kind: 'embed', url: value, embedUrl: value, id: null, label: 'مشغل خارجي', poster: null, inline: true, hint: 'هيتعرض جوه المنصة.' };
  }

  return { kind: 'page', url: value, embedUrl: '', id: null, label: 'صفحة', poster: null, inline: false, hint: 'الرابط ده صفحة مش فيديو مباشر — الطالب هيفتحه في تاب جديد. لو عندك ملف ارفعه من التليفون.' };
}

/** هل الرابط ده فيديو نقدر نشغّله جوه المنصة؟ */
export function isPlayableMedia(raw: string): boolean {
  const info = parseMediaUrl(raw);
  return info.kind !== 'invalid' && (info.inline || info.kind === 'storage');
}

/** نوع ملف المرفقات حسب امتداده — بيستخدم في تصنيف PDF/صورة/فيديو */
export function resourceKindOf(fileName: string, mime?: string): 'pdf' | 'image' | 'audio' | 'video' | 'document' {
  const ext = extensionOf(fileName);
  const type = String(mime || '').toLowerCase();
  if (ext === 'pdf' || type === 'application/pdf') return 'pdf';
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'avif', 'heic'].includes(ext) || type.startsWith('image/')) return 'image';
  if (['mp3', 'm4a', 'wav', 'aac', 'ogg'].includes(ext) || type.startsWith('audio/')) return 'audio';
  if (['mp4', 'mov', 'webm', 'm4v'].includes(ext) || type.startsWith('video/')) return 'video';
  return 'document';
}

/** اسم نضيف للملف يظهر في القائمة */
export function friendlyFileName(name: string): string {
  const base = String(name || '').split('/').pop() || '';
  return decodeURIComponent(base).replace(/^\d{10,}[-_]/, '').replace(/[_-]+/g, ' ').trim() || 'ملف';
}

export function isPdfLike(file: File): boolean {
  return file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
}

export function isImageLike(file: File): boolean {
  return file.type.startsWith('image/') || /\.(png|jpe?g|webp|gif|heic|avif)$/i.test(file.name);
}

/** حالة نافذة الواجب/الامتحان حسب الوقت الحالي */
export type WindowState = 'before' | 'open' | 'closed' | 'always';

export function windowStateFor(opensAt?: string | null, closesAt?: string | null, now = Date.now()): WindowState {
  const open = opensAt ? new Date(opensAt).getTime() : null;
  const close = closesAt ? new Date(closesAt).getTime() : null;
  if (open && Number.isFinite(open) && now < open) return 'before';
  if (close && Number.isFinite(close) && now > close) return 'closed';
  if (!open && !close) return 'always';
  return 'open';
}

/** تحويل ISO لصيغة input datetime-local */
export function toLocalInput(iso?: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return '';
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** من input datetime-local لـ ISO (أو null) */
export function fromLocalInput(value: string): string | null {
  const text = String(value || '').trim();
  if (!text) return null;
  const date = new Date(text);
  return Number.isFinite(date.getTime()) ? date.toISOString() : null;
}

export function formatArabicDate(iso?: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return '';
  try {
    return date.toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return date.toLocaleString();
  }
}
