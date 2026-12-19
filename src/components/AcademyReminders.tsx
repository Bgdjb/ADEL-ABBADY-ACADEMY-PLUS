/**
 * تذكيراتي 🔔 — أيقونة في القائمة العلوية بعدّاد.
 * الطالب يكتب اللي عايز يفتكره (مذاكرة/واجب/امتحان/مكالمة) ويحدد موعد،
 * وكل حاجة محفوظة على الجهاز وبتفضل موجودة لما يرجع.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, CalendarDays, Check, Plus, Trash2, X } from 'lucide-react';
import {
  REMINDER_TAGS,
  createReminder,
  dueLabel,
  loadReminders,
  reminderStats,
  saveReminders,
  sortReminders,
  todayKey,
  type Reminder,
  type ReminderTag,
} from '../lib/reminders';

type Props = {
  userId?: string | null;
  onMessage?: (message: string) => void;
};

export default function AcademyReminders({ userId = 'guest', onMessage }: Props) {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<Reminder[]>([]);
  const [text, setText] = useState('');
  const [due, setDue] = useState('');
  const [tag, setTag] = useState<ReminderTag>('دراسة');
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setList(loadReminders(userId));
  }, [userId]);

  useEffect(() => {
    if (!open) return;
    function onDown(event: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const stats = useMemo(() => reminderStats(list), [list]);
  const sorted = useMemo(() => sortReminders(list), [list]);

  function persist(next: Reminder[]) {
    setList(next);
    saveReminders(userId, next);
  }

  function add() {
    const clean = text.trim();
    if (!clean) return;
    const row = createReminder({ text: clean, due, tag });
    if (!row) return;
    persist([row, ...list]);
    setText('');
    setDue('');
    onMessage?.('التذكير اتسجل ✅ — هتلاقيه في أيقونة تذكيراتي فوق.');
  }

  function toggle(id: string) {
    persist(list.map((row) => (row.id === id ? { ...row, done: !row.done } : row)));
  }

  function remove(id: string) {
    persist(list.filter((row) => row.id !== id));
  }

  return (
    <div className="top-reminders" ref={boxRef}>
      <button
        type="button"
        className={'top-reminders-btn' + (stats.overdue ? ' has-overdue' : '')}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={`تذكيراتي — ${stats.open} تذكير`}
        title="تذكيراتي: اكتب اللي عايز تفتكره"
      >
        <Bell size={18} />
        <span className="top-reminders-label">تذكيراتي</span>
        {stats.badge > 0 && <b className="top-reminders-badge">{stats.badge}</b>}
      </button>

      {open && (
        <section className="reminders-panel" role="dialog" aria-label="تذكيراتي">
          <header>
            <div>
              <b>تذكيراتي 🔔</b>
              <small>
                {stats.overdue ? `${stats.overdue} متأخر · ` : ''}
                {stats.today ? `${stats.today} النهاردة · ` : ''}
                {stats.open} مفتوح
              </small>
            </div>
            <button type="button" className="reminders-close" onClick={() => setOpen(false)} aria-label="إغلاق">
              <X size={16} />
            </button>
          </header>

          <div className="reminders-form">
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') add();
              }}
              placeholder="اكتب اللي عايز تفتكره… (مثال: أراجع Present Perfect)"
              aria-label="نص التذكير"
            />
            <div className="reminders-form-row">
              <select value={tag} onChange={(event) => setTag(event.target.value as ReminderTag)} aria-label="نوع التذكير">
                {REMINDER_TAGS.map((row) => (
                  <option key={row} value={row}>
                    {row}
                  </option>
                ))}
              </select>
              <label className="reminders-date">
                <CalendarDays size={14} />
                <input type="date" value={due} min={todayKey()} onChange={(event) => setDue(event.target.value)} aria-label="موعد التذكير" />
              </label>
              <button type="button" className="primary" onClick={add} disabled={!text.trim()}>
                <Plus size={15} /> ضيف
              </button>
            </div>
          </div>

          {sorted.length === 0 ? (
            <div className="reminders-empty">
              <span>🗒️</span>
              <b>مفيش تذكيرات لسه</b>
              <small>اكتب أول حاجة عايز تفتكرها وأنا أفكّرك بيها.</small>
            </div>
          ) : (
            <ul className="reminders-list">
              {sorted.map((row) => (
                <li key={row.id} className={(row.done ? 'done ' : '') + (row.due && row.due < todayKey() && !row.done ? 'late' : '')}>
                  <button type="button" className="reminders-check" onClick={() => toggle(row.id)} aria-label={row.done ? 'إرجاع التذكير' : 'تم'}>
                    <Check size={14} />
                  </button>
                  <div className="grow">
                    <b>{row.text}</b>
                    <small>
                      <span className="reminders-tag">{row.tag}</span> {dueLabel(row)}
                    </small>
                  </div>
                  <button type="button" className="reminders-del" onClick={() => remove(row.id)} aria-label="حذف التذكير">
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
