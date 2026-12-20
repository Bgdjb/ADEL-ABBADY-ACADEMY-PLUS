import { useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { CheckCheck, ClipboardCheck, Loader2, PencilLine, Sparkles } from 'lucide-react';

type Submission = {
  id: string;
  assignment_id: string;
  student_id: string;
  answer_text: string | null;
  score: number | null;
  teacher_feedback: string | null;
  submitted_at: string;
};
type Assignment = { id: string; title: string; max_score: number };
type Student = { id: string; full_name: string };

type Props = {
  supabase: SupabaseClient | null;
  submissions: Submission[];
  assignments: Assignment[];
  students: Student[];
  onMessage?: (message: string) => void;
  onError?: (message: string) => void;
  onDone?: () => void;
};

/** النسبة اللي التصحيح التلقائي طلعها من نص التسليم (لو موجودة). */
export function suggestedPercent(answerText: string | null): number | null {
  const text = String(answerText || '');
  const match = text.match(/(\d{1,3})\s*%/);
  if (match) {
    const value = Number(match[1]);
    return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : null;
  }
  const counted = text.match(/صح\s*(\d+)\s*من\s*(\d+)/);
  if (counted) {
    const correct = Number(counted[1]);
    const total = Number(counted[2]) || 0;
    return total ? Math.round((correct / total) * 100) : null;
  }
  return null;
}

/** نص التسليم مقسّم لأسطر مقروءة للمستر. */
export function answerLines(answerText: string | null): string[] {
  return String(answerText || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 40);
}

/**
 * AcademyEssayReview — «تصحيح المقالي» ✍️
 * كل تسليم محتاج قرار المستر في مكان واحد: الدرجة المقترحة، تعديلها،
 * ملاحظة للطالب، واعتماد بضغطة.
 */
export default function AcademyEssayReview({ supabase, submissions, assignments, students, onMessage, onError, onDone }: Props) {
  const pending = useMemo(
    () => submissions.filter((row) => row.score === null).sort((a, b) => (a.submitted_at < b.submitted_at ? 1 : -1)),
    [submissions],
  );
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState('');
  const [filter, setFilter] = useState('');

  const visible = pending.filter((row) => {
    if (!filter.trim()) return true;
    const name = students.find((student) => student.id === row.student_id)?.full_name || '';
    const title = assignments.find((assignment) => assignment.id === row.assignment_id)?.title || '';
    return `${name} ${title}`.includes(filter.trim());
  });

  function maxOf(row: Submission): number {
    return Number(assignments.find((assignment) => assignment.id === row.assignment_id)?.max_score) || 100;
  }

  function valueOf(row: Submission): string {
    if (drafts[row.id] != null) return drafts[row.id];
    const percent = suggestedPercent(row.answer_text);
    const max = maxOf(row);
    return String(percent == null ? '' : Math.round((percent / 100) * max));
  }

  async function approve(row: Submission) {
    if (!supabase) return;
    const max = maxOf(row);
    const score = Number(valueOf(row));
    if (!Number.isFinite(score) || score < 0 || score > max) {
      onError?.(`اكتب درجة بين 0 و${max} للطالب ده.`);
      return;
    }
    setBusy(row.id);
    const updated = await supabase
      .from('submissions')
      .update({ score, teacher_feedback: (notes[row.id] || row.teacher_feedback || '').trim() || null, graded_at: new Date().toISOString() })
      .eq('id', row.id);
    setBusy('');
    if (updated.error) {
      onError?.(`مقدرناش نحفظ الدرجة: ${updated.error.message}`);
      return;
    }
    onMessage?.(`✅ اتاعتمدت درجة ${score} من ${max} واتحفظت في سجل الطالب.`);
    onDone?.();
  }

  return (
    <div className="essay-review" dir="rtl">
      <header className="essay-review-head">
        <div>
          <b><ClipboardCheck size={18} /> تصحيح المقالي والتسليمات</b>
          <small>كل تسليم مستني قرارك في مكان واحد — الدرجة المقترحة جاهزة، عدّلها لو حبيت واعتمد بضغطة.</small>
        </div>
        <span className="essay-review-count">{pending.length.toLocaleString('ar-EG')} مستني</span>
      </header>

      <input
        className="essay-review-search"
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
        placeholder="دوّر باسم الطالب أو الواجب…"
      />

      {!pending.length ? (
        <p className="essay-review-empty">مفيش تسليمات مستنية — كل حاجة اتصححت ✅</p>
      ) : (
        <ul className="essay-review-list">
          {visible.map((row) => {
            const student = students.find((item) => item.id === row.student_id)?.full_name || 'طالب';
            const assignment = assignments.find((item) => item.id === row.assignment_id)?.title || 'واجب';
            const max = maxOf(row);
            const percent = suggestedPercent(row.answer_text);
            const lines = answerLines(row.answer_text);
            return (
              <li key={row.id} className="essay-review-card">
                <div className="essay-review-top">
                  <div>
                    <b>{student}</b>
                    <small>{assignment} · {new Date(row.submitted_at).toLocaleString('ar-EG')}</small>
                  </div>
                  <span className={'essay-chip' + (percent == null ? '' : percent >= 50 ? ' good' : ' weak')}>
                    <Sparkles size={13} /> {percent == null ? 'يحتاج تقديرك' : `مقترح ${Math.round((percent / 100) * max)} من ${max}`}
                  </span>
                </div>

                <div className="essay-review-answer">
                  {lines.length ? lines.map((line, index) => <p key={index}>{line}</p>) : <p className="muted">التسليم من غير نص — افتح الملف من سجل الطالب.</p>}
                </div>

                <div className="essay-review-actions">
                  <label>
                    الدرجة (من {max})
                    <input
                      type="number"
                      min={0}
                      max={max}
                      value={valueOf(row)}
                      onChange={(event) => setDrafts((current) => ({ ...current, [row.id]: event.target.value }))}
                    />
                  </label>
                  <label className="grow">
                    ملاحظة للطالب (اختياري)
                    <input
                      value={notes[row.id] ?? (row.teacher_feedback || '')}
                      onChange={(event) => setNotes((current) => ({ ...current, [row.id]: event.target.value }))}
                      placeholder="شغلك حلو، راجع الجزء التاني…"
                    />
                  </label>
                  <button type="button" className="primary" disabled={busy === row.id} onClick={() => { void approve(row); }}>
                    {busy === row.id ? <Loader2 size={15} /> : <CheckCheck size={15} />} اعتماد الدرجة
                  </button>
                  <button
                    type="button"
                    className="ws-action"
                    onClick={() => setDrafts((current) => ({ ...current, [row.id]: String(max) }))}
                    title="امنح الدرجة الكاملة"
                  >
                    <PencilLine size={14} /> درجة كاملة
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
