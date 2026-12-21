/**
 * مزامنة تقدم الطالب بين الأجهزة ☁️
 *
 * كل تقدم الطالب (مشاهدات الدروس، مواضع الفيديو، نقاط XP، أقفال الكورسات، الشهادات)
 * كان محفوظ على الجهاز بس — أي مسح للبيانات أو تغيير موبايل كان بيضيّع كل حاجة.
 * المزامنة بتستخدم نفس جدول `academy_personal_workspaces` زي الملاحظات والمظهر
 * (مفتاح `progress` داخل الـ payload) — بدون أي تغيير في Schema أو RLS.
 *
 * القواعد:
 * - الدمج اتحادي: مشاهدات/أقفال/شهادات من الجهازين بتتجمع (التقدم مبيتراجعش).
 * - أرقام (XP، مواضع الفيديو، درجات الأقفال) = الأعلى يفوز.
 * - الكتابة read-merge-write على مفتاح `progress` بس — ملهاش علاقة ببيانات الأقسام التانية.
 * - الضيف (guest) مش بيزامن — التقدم بيفضل على الجهاز زي ما هو.
 */
import type { SupabaseClient } from '@supabase/supabase-js';

const TABLE = 'academy_personal_workspaces';
const PAYLOAD_KEY = 'progress';

/** نفس مفاتيح التخزين المحلي اللي بتستخدمها مخازن التقدم بالفعل. */
export const PROGRESS_STORE_KEYS = {
  watched: 'adel-course-watched-v1',
  videoMarks: 'adel-video-mark-v1',
  chapters: 'adel-chapter-done-v1',
  xp: 'adel-student-xp-v1',
  gates: 'adel-course-gate-v1',
  certificates: 'adel-my-certificates-v1',
} as const;

export type XpSnapshot = {
  xp: number;
  days: string[];
  badges: string[];
  lessons: number;
  exams: number;
  assignments: number;
};

export type GateSnapshot = Record<string, { exam?: number; assignment?: number; updatedAt?: string }>;

export type CertificateSnapshot = Array<{ code?: string; createdAt?: number; [key: string]: unknown }>;

export type ProgressSnapshot = {
  watched: Record<string, Record<string, boolean>>;
  videoMarks: Record<string, number>;
  chapters: Record<string, Record<string, boolean>>;
  xp: XpSnapshot;
  gates: GateSnapshot;
  certificates: CertificateSnapshot;
  syncedAt?: string;
};

const EMPTY_SNAPSHOT: ProgressSnapshot = {
  watched: {},
  videoMarks: {},
  chapters: {},
  xp: { xp: 0, days: [], badges: [], lessons: 0, exams: 0, assignments: 0 },
  gates: {},
  certificates: [],
};

// ————————————————————————————————————————————————
// دمج نقّي (قابل للاختبار بدون متصفح أو سحابة)
// ————————————————————————————————————————————————

export function mergeFlagMaps(
  local: Record<string, Record<string, boolean>> = {},
  remote: Record<string, Record<string, boolean>> = {},
): Record<string, Record<string, boolean>> {
  const out: Record<string, Record<string, boolean>> = {};
  for (const source of [remote, local]) {
    for (const [outer, inner] of Object.entries(source || {})) {
      const bucket = out[outer] || (out[outer] = {});
      for (const [innerKey, value] of Object.entries(inner || {})) {
        if (value || !(innerKey in bucket)) bucket[innerKey] = Boolean(value);
      }
    }
  }
  return out;
}

export function mergeMaxMaps(local: Record<string, number> = {}, remote: Record<string, number> = {}): Record<string, number> {
  const out: Record<string, number> = {};
  for (const source of [remote, local]) {
    for (const [key, value] of Object.entries(source || {})) {
      const safe = Number(value);
      if (!Number.isFinite(safe)) continue;
      out[key] = Math.max(Number(out[key] || 0), safe);
    }
  }
  return out;
}

export function mergeXp(local: XpSnapshot, remote: XpSnapshot): XpSnapshot {
  const pick = (a: unknown, b: unknown) => Math.max(Number(a) || 0, Number(b) || 0);
  return {
    xp: pick(local?.xp, remote?.xp),
    days: [...new Set([...(remote?.days || []), ...(local?.days || [])])].sort().slice(-90),
    badges: [...new Set([...(remote?.badges || []), ...(local?.badges || [])])],
    lessons: pick(local?.lessons, remote?.lessons),
    exams: pick(local?.exams, remote?.exams),
    assignments: pick(local?.assignments, remote?.assignments),
  };
}

export function mergeGates(local: GateSnapshot = {}, remote: GateSnapshot = {}): GateSnapshot {
  const out: GateSnapshot = {};
  for (const source of [remote, local]) {
    for (const [courseId, record] of Object.entries(source || {})) {
      const current = out[courseId] || {};
      out[courseId] = {
        exam: Math.max(Number(current.exam || 0), Number(record?.exam || 0)),
        assignment: Math.max(Number(current.assignment || 0), Number(record?.assignment || 0)),
        updatedAt: [current.updatedAt, record?.updatedAt].filter(Boolean).sort().pop() || new Date(0).toISOString(),
      };
    }
  }
  return out;
}

export function mergeCertificates(local: CertificateSnapshot = [], remote: CertificateSnapshot = []): CertificateSnapshot {
  const byCode = new Map<string, CertificateSnapshot[number]>();
  for (const row of [...remote, ...local]) {
    if (!row || typeof row !== 'object') continue;
    const code = String(row.code || `auto-${byCode.size}`);
    if (!byCode.has(code)) byCode.set(code, row);
  }
  return [...byCode.values()]
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0))
    .slice(0, 60);
}

export function mergeProgress(local: Partial<ProgressSnapshot>, remote: Partial<ProgressSnapshot>): ProgressSnapshot {
  return {
    watched: mergeFlagMaps(local?.watched, remote?.watched),
    videoMarks: mergeMaxMaps(local?.videoMarks, remote?.videoMarks),
    chapters: mergeFlagMaps(local?.chapters, remote?.chapters),
    xp: mergeXp(
      local?.xp || EMPTY_SNAPSHOT.xp,
      remote?.xp || EMPTY_SNAPSHOT.xp,
    ),
    gates: mergeGates(local?.gates, remote?.gates),
    certificates: mergeCertificates(local?.certificates, remote?.certificates),
    syncedAt: new Date().toISOString(),
  };
}

// ————————————————————————————————————————————————
// قراءة/كتابة التخزين المحلي
// ————————————————————————————————————————————————

function readJson(key: string, fallback: unknown): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* التخزين مقفول */
  }
}

export function readLocalSnapshot(): ProgressSnapshot {
  const xpRaw = readJson(PROGRESS_STORE_KEYS.xp, {}) as Partial<XpSnapshot>;
  return {
    watched: (readJson(PROGRESS_STORE_KEYS.watched, {}) as ProgressSnapshot['watched']) || {},
    videoMarks: (readJson(PROGRESS_STORE_KEYS.videoMarks, {}) as ProgressSnapshot['videoMarks']) || {},
    chapters: (readJson(PROGRESS_STORE_KEYS.chapters, {}) as ProgressSnapshot['chapters']) || {},
    xp: {
      xp: Number(xpRaw?.xp) || 0,
      days: Array.isArray(xpRaw?.days) ? xpRaw.days : [],
      badges: Array.isArray(xpRaw?.badges) ? xpRaw.badges : [],
      lessons: Number(xpRaw?.lessons) || 0,
      exams: Number(xpRaw?.exams) || 0,
      assignments: Number(xpRaw?.assignments) || 0,
    },
    gates: (readJson(PROGRESS_STORE_KEYS.gates, {}) as GateSnapshot) || {},
    certificates: (readJson(PROGRESS_STORE_KEYS.certificates, []) as CertificateSnapshot) || [],
  };
}

function writeSnapshot(snapshot: ProgressSnapshot) {
  writeJson(PROGRESS_STORE_KEYS.watched, snapshot.watched);
  writeJson(PROGRESS_STORE_KEYS.videoMarks, snapshot.videoMarks);
  writeJson(PROGRESS_STORE_KEYS.chapters, snapshot.chapters);
  writeJson(PROGRESS_STORE_KEYS.xp, snapshot.xp);
  writeJson(PROGRESS_STORE_KEYS.gates, snapshot.gates);
  writeJson(PROGRESS_STORE_KEYS.certificates, snapshot.certificates);
  if (typeof window !== 'undefined') {
    // الأقسام اللي بترسم من التخزين المحلي بتسمع الأحداث دي وتعيد الرسم.
    window.dispatchEvent(new CustomEvent('adel-progress-sync'));
    window.dispatchEvent(new CustomEvent('adel-course-progress', { detail: { courseId: '*' } }));
  }
}

// ————————————————————————————————————————————————
// الربط بالسحابة
// ————————————————————————————————————————————————

let client: SupabaseClient | null = null;
let userId = '';
let pushTimer: ReturnType<typeof setTimeout> | null = null;
let lastPullAt = 0;

const PUSH_DELAY_MS = 1500;
const PULL_MIN_INTERVAL_MS = 5000;

export function attachProgressSync(options: { supabase: SupabaseClient | null; userId?: string }): () => void {
  client = options.supabase;
  userId = options.userId || '';
  if (client && userId) void pullProgress();
  // مخازن التقدم (courseProgress/studentXp/courseGate/localCertificates) بتطلق
  // حدث `adel-progress-changed` بعد كل كتابة — بنسمعه هنا ونرفع للسحابة.
  // (فصل بالأحداث عشان المخازن تفضل من غير imports — زي ما الاختبارات بتحمّلها لوحدها.)
  const onChanged = () => noteProgressChanged();
  if (typeof window !== 'undefined') window.addEventListener('adel-progress-changed', onChanged);
  return () => {
    if (typeof window !== 'undefined') window.removeEventListener('adel-progress-changed', onChanged);
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = null;
    client = null;
    userId = '';
  };
}

/** سحب التقدم من السحابة ودمجه في الجهاز (بيستدعى بعد تسجيل الدخول). */
export async function pullProgress(): Promise<boolean> {
  if (!client || !userId) return false;
  if (Date.now() - lastPullAt < PULL_MIN_INTERVAL_MS) return false;
  lastPullAt = Date.now();
  try {
    const { data, error } = await client.from(TABLE).select('payload').eq('user_id', userId).maybeSingle();
    if (error) return false;
    const remote = (data?.payload as Record<string, unknown> | undefined)?.[PAYLOAD_KEY] as Partial<ProgressSnapshot> | undefined;
    if (!remote || typeof remote !== 'object') return true;
    const merged = mergeProgress(readLocalSnapshot(), remote);
    writeSnapshot(merged);
    return true;
  } catch {
    return false;
  }
}

/** رفع التقدم بعد أي تغيير — مع debounce عشان مانعملش كتابات متكررة. */
export function noteProgressChanged() {
  if (!client || !userId) return;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    pushTimer = null;
    void pushProgress();
  }, PUSH_DELAY_MS);
}

export async function pushProgress(): Promise<boolean> {
  if (!client || !userId) return false;
  try {
    const local = readLocalSnapshot();
    const { data, error: readError } = await client.from(TABLE).select('payload').eq('user_id', userId).maybeSingle();
    if (readError) return false;
    const existingPayload = (data?.payload as Record<string, unknown> | null) || {};
    const remote = existingPayload[PAYLOAD_KEY] as Partial<ProgressSnapshot> | undefined;
    const merged = mergeProgress(local, remote || {});
    const payload = { ...existingPayload, [PAYLOAD_KEY]: merged };
    const write = data
      ? await client.from(TABLE).update({ payload, updated_at: new Date().toISOString() }).eq('user_id', userId)
      : await client.from(TABLE).insert({ user_id: userId, payload, updated_at: new Date().toISOString() });
    return !write.error;
  } catch {
    return false;
  }
}
