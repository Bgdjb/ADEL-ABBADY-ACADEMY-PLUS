/**
 * تذكيراتي 🔔 — الطالب يكتب أي حاجة عايز يفتكرها (مذاكرة، واجب، امتحان، مكالمة)،
 * وتظهر كأيقونة في القائمة العلوية بعدّاد. كل حاجة محفوظة على الجهاز فورًا.
 */

export type Reminder = {
  id: string;
  text: string;
  /** YYYY-MM-DD أو '' لو من غير موعد */
  due: string;
  done: boolean;
  createdAt: string;
  /** وسم اختياري: مذاكرة / واجب / امتحان / تاني */
  tag: ReminderTag;
};

export type ReminderTag = 'دراسة' | 'واجب' | 'امتحان' | 'مكالمة' | 'تاني';

export const REMINDER_TAGS: ReminderTag[] = ['دراسة', 'واجب', 'امتحان', 'مكالمة', 'تاني'];

const KEY = 'adel-reminders-v2';

function keyFor(userId?: string | null) {
  return `${KEY}:${userId || 'guest'}`;
}

function today(): string {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
}

export function todayKey(): string {
  return today();
}

function normalise(row: any): Reminder | null {
  if (!row || typeof row.text !== 'string' || !row.text.trim()) return null;
  const tag: ReminderTag = REMINDER_TAGS.includes(row.tag) ? row.tag : 'تاني';
  return {
    id: String(row.id || Math.random().toString(36).slice(2)),
    text: String(row.text).slice(0, 200),
    due: typeof row.due === 'string' ? row.due.slice(0, 10) : '',
    done: Boolean(row.done),
    createdAt: String(row.createdAt || new Date().toISOString()),
    tag,
  };
}

export function loadReminders(userId?: string | null): Reminder[] {
  try {
    const raw = localStorage.getItem(keyFor(userId));
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalise).filter((row): row is Reminder => Boolean(row));
  } catch {
    return [];
  }
}

export function saveReminders(userId: string | null | undefined, list: Reminder[]): void {
  try {
    localStorage.setItem(keyFor(userId), JSON.stringify(list.slice(0, 300)));
  } catch {
    /* التخزين مقفول */
  }
}

export function createReminder(input: { text: string; due?: string; tag?: ReminderTag }): Reminder | null {
  const row = normalise({
    id: Math.random().toString(36).slice(2),
    text: input.text,
    due: input.due || '',
    done: false,
    createdAt: new Date().toISOString(),
    tag: input.tag || 'تاني',
  });
  return row;
}

/** المتأخر أولًا، وبعدين اللي عليه دور النهاردة، وبعدها الباقي. */
export function sortReminders(list: Reminder[]): Reminder[] {
  const now = today();
  const rank = (row: Reminder) => {
    if (row.done) return 3;
    if (row.due && row.due < now) return 0;
    if (row.due && row.due === now) return 1;
    return 2;
  };
  return [...list].sort((a, b) => {
    const diff = rank(a) - rank(b);
    if (diff) return diff;
    if (a.due && b.due && a.due !== b.due) return a.due.localeCompare(b.due);
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function reminderStats(list: Reminder[]) {
  const now = today();
  const pending = list.filter((row) => !row.done);
  const overdue = pending.filter((row) => row.due && row.due < now).length;
  const todayCount = pending.filter((row) => row.due === now).length;
  const open = pending.length;
  return { open, overdue, today: todayCount, badge: overdue + todayCount || (open ? Math.min(open, 9) : 0) };
}

export function dueLabel(row: Reminder): string {
  if (!row.due) return 'من غير موعد';
  const now = today();
  if (row.due === now) return 'النهاردة';
  if (row.due < now) return `متأخر · ${row.due}`;
  const diff = Math.round((new Date(row.due + 'T12:00:00').getTime() - new Date(now + 'T12:00:00').getTime()) / 86400000);
  if (diff === 1) return 'بكرة';
  if (diff > 1 && diff <= 7) return `بعد ${diff} أيام`;
  return row.due;
}
