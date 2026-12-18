/**
 * 🛡️ أدوات الأمان المشتركة في كل المنصة.
 *
 * كل رابط أو نص جاي من الداتابيز أو من المستخدم بيمر من هنا قبل ما يتحط في
 * الصفحة، عشان نمنع `javascript:` و`data:text/html` وHTML المزروع،
 * وكمان بنحدّد عدد محاولات الدخول الغلط على نفس الجهاز.
 */

const SAFE_PROTOCOLS = ['https:', 'http:', 'mailto:', 'tel:'];

/** رابط آمن للاستخدام في href/src — أي حاجة مشروعة بترجع '' وبيتعرض النص بس. */
export function safeUrl(raw: unknown, options: { allowData?: boolean; allowRelative?: boolean } = {}): string {
  const { allowData = false, allowRelative = false } = options;
  const value = String(raw ?? '').trim();
  if (!value) return '';
  if (value.length > 2048) return '';
  // أي حاجة فيها أحرف تحكم أو مسافات مشفّرة غريبة بتترفض
  if (/[\u0000-\u001f\u007f]/.test(value)) return '';

  const lower = value.toLowerCase();
  if (lower.startsWith('data:')) {
    if (!allowData) return '';
    return /^data:image\/(png|jpe?g|gif|webp|avif|svg\+xml);base64,/i.test(value) ? value : '';
  }
  if (lower.startsWith('javascript:') || lower.startsWith('vbscript:')) return '';
  if (lower.startsWith('//')) return '';

  try {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://example.invalid';
    const parsed = new URL(value, base);
    if (!SAFE_PROTOCOLS.includes(parsed.protocol)) return '';
    const isRelative = /^[./#?]/.test(value) || !/^[a-z][a-z0-9+.-]*:/i.test(value);
    if (isRelative && !allowRelative) {
      // الروابط النسبية آمنة أصلاً (نفس الموقع) — بنسمح بها بدون شرط
      return parsed.origin === base ? parsed.pathname + parsed.search + parsed.hash : parsed.href;
    }
    return parsed.href;
  } catch {
    return '';
  }
}

/** ينضّف نص جاي من المستخدم: يشيل التحكم ويقصّ الطول. */
export function cleanText(raw: unknown, max = 500): string {
  return String(raw ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, max);
}

/** يمنع HTML من إنه يتفسر — بيستخدم مع dangerouslySetInnerHTML لو حصل. */
export function escapeHtml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** اسم ملف آمن للتحميل. */
export function safeFileName(raw: unknown, fallback = 'academy-file'): string {
  const name = String(raw ?? '')
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, 80);
  return name || fallback;
}

const THROTTLE_KEY = 'adel-login-throttle-v1';

type ThrottleRow = { fails: number; until: number; last: number };

function readThrottle(): Record<string, ThrottleRow> {
  try {
    const raw = localStorage.getItem(THROTTLE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeThrottle(data: Record<string, ThrottleRow>) {
  try {
    localStorage.setItem(THROTTLE_KEY, JSON.stringify(data));
  } catch {
    /* التخزين مقفول */
  }
}

/** كام ثانية فاضلة قبل ما يقدر يحاول يدخل تاني (0 = مسموح). */
export function loginCooldownSeconds(email: string): number {
  const key = String(email || '').trim().toLowerCase();
  if (!key) return 0;
  const row = readThrottle()[key];
  if (!row || !row.until) return 0;
  return Math.max(0, Math.ceil((row.until - Date.now()) / 1000));
}

/** تتسجل محاولة دخول فاشلة، وبعد ٥ محاولات بنقفل الجهاز دقيقة وبتزيد. */
export function registerLoginFailure(email: string): number {
  const key = String(email || '').trim().toLowerCase();
  if (!key) return 0;
  const data = readThrottle();
  const row = data[key] || { fails: 0, until: 0, last: 0 };
  const now = Date.now();
  const fails = row.fails + 1;
  let waitMs = 0;
  if (fails >= 5) waitMs = Math.min(15, 2 ** (fails - 5)) * 60_000;
  data[key] = { fails, until: now + waitMs, last: now };
  writeThrottle(data);
  return Math.ceil(waitMs / 1000);
}

export function clearLoginFailures(email: string) {
  const key = String(email || '').trim().toLowerCase();
  if (!key) return;
  const data = readThrottle();
  if (data[key]) {
    delete data[key];
    writeThrottle(data);
  }
}

/** رابط خروج آمن بعد تسجيل الدخول (منع open-redirect). */
export function safeNextPath(raw: unknown, fallback = '/'): string {
  const value = String(raw ?? '').trim();
  if (!value) return fallback;
  if (!value.startsWith('/') || value.startsWith('//')) return fallback;
  return value.slice(0, 300);
}
