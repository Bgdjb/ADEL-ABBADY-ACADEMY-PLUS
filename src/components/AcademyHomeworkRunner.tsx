import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Camera, CheckCircle2, ClipboardList, Loader2, RotateCcw, Send, Sparkles } from 'lucide-react';
import {
  gradeRunner, gradeToAnswerText, questionsFromRows, serverToGrade,
  type RunnerGrade, type RunnerQuestion,
} from '../lib/homeworkRunner';

type Props = {
  supabase: SupabaseClient | null;
  assignmentId: string;
  studentId: string;
  title: string;
  maxScore?: number;
  onMessage?: (message: string) => void;
  onError?: (message: string) => void;
  onDone?: () => void;
};

/**
 * AcademyHomeworkRunner — «الواجب والامتحان» للطالب 🧠
 *
 * المستر بيرفع صورة/PDF الأسئلة، الأسئلة بتتفّرغ لأربع اختيارات،
 * والطالب بيحل هنا: اختيار من متعدد بيتصحح فورًا، والمقالي يقدر
 * يكتبه أو يبعت صورة من الموبايل وتتفّرغ وتتصحح على نموذج المستر.
 */
export default function AcademyHomeworkRunner({
  supabase, assignmentId, studentId, title, maxScore = 100, onMessage, onError, onDone,
}: Props) {
  const [questions, setQuestions] = useState<RunnerQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [grade, setGrade] = useState<RunnerGrade | null>(null);
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState<string>('');
  const [note, setNote] = useState('');

  const load = useCallback(async () => {
    if (!supabase || !assignmentId) { setLoading(false); return; }
    setLoading(true);
    // questions بتيجي من السيرفر من غير مفتاح الإجابة — التصحيح بيحصل هناك
    const rpc = await supabase.rpc('homework_questions', { p_assignment: assignmentId });
    let rows: unknown = rpc.error ? [] : rpc.data;
    if (rpc.error || !Array.isArray(rows) || !rows.length) {
      const plain = await supabase
        .from('question_bank')
        .select('id,prompt,options,explanation,question_type')
        .eq('assignment_id', assignmentId);
      if (!plain.error && Array.isArray(plain.data) && plain.data.length) rows = plain.data;
    }
    const list = questionsFromRows(rows);
    setQuestions(list);
    setLoading(false);
    if (!list.length) setNote('الواجب ده لسه من غير أسئلة — تقدر تسلّم إجابتك مكتوبة أو بصورة من تحت.');
  }, [supabase, assignmentId]);

  useEffect(() => { void load(); }, [load]);

  const answeredCount = useMemo(
    () => questions.filter((question) => String(answers[question.id] || '').trim().length > 0).length,
    [questions, answers],
  );

  function pick(questionId: string, value: string) {
    setAnswers((current) => ({ ...current, [questionId]: value }));
    if (grade) setGrade(null);
  }

  async function readPhoto(question: RunnerQuestion, file: File) {
    if (!supabase) return;
    if (!file.type.startsWith('image/')) { onError?.('ارفع صورة من الموبايل (JPG/PNG).'); return; }
    setReading(question.id);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('تعذر قراءة الصورة.'));
        reader.readAsDataURL(file);
      });
      const response = await supabase.functions.invoke('academy-ocr', { body: { image: dataUrl, mode: 'text' } });
      const text = String(
        response.data?.text || response.data?.content || response.data?.result || '',
      ).trim();
      if (response.error || !text) throw new Error(response.error?.message || 'مقدرناش نقرا الصورة — جرّب صورة أوضح.');
      setAnswers((current) => ({ ...current, [question.id]: text }));
      onMessage?.('📷 اتفرّغت إجابتك من الصورة — راجعها وعدّلها لو محتاج.');
    } catch (error) {
      onError?.(error instanceof Error ? error.message : 'تعذر تفريغ الصورة.');
    } finally {
      setReading('');
    }
  }

  async function submit() {
    if (!questions.length) { onError?.('مفيش أسئلة في الواجب ده.'); return; }
    const missing = questions.filter((question) => !String(answers[question.id] || '').trim());
    if (missing.length) { onError?.(`جاوب كل الأسئلة الأول — فاضل ${missing.length} سؤال.`); return; }
    if (!supabase || !studentId) { onError?.('محتاج تسجيل دخول طالب عشان تسلّم.'); return; }

    setBusy(true);
    const rpc = await supabase.rpc('submit_homework', { p_assignment: assignmentId, p_answers: answers });
    if (!rpc.error) {
      const serverGrade = serverToGrade(rpc.data, questions);
      const score = Number((Array.isArray(rpc.data) ? rpc.data[0] : rpc.data)?.score);
      setGrade(serverGrade);
      setBusy(false);
      if (serverGrade) {
        onMessage?.(Number.isFinite(score)
          ? `✅ تصحيح فوري: ${serverGrade.summary} — الدرجة ${score} من ${maxScore}.`
          : `📥 اتسلّم — ${serverGrade.summary}، والمستر بيراجع الأسئلة المقالية.`);
      }
      onDone?.();
      return;
    }

    // لو دالة التصحيح مش منشورة على السيرفر: بنصحح في المتصفح ونسلّم درجتنا للمستر
    const result = gradeRunner(questions, answers);
    setGrade(result);
    const inserted = await supabase.from('submissions').insert({
      assignment_id: assignmentId,
      student_id: studentId,
      answer_text: gradeToAnswerText(result),
      file_path: null,
    });
    setBusy(false);
    if (inserted.error) {
      onError?.(`مقدرناش نحفظ التسليم: ${inserted.error.message}`);
      return;
    }
    onMessage?.(`📥 اتسلّم واجبك — التصحيح جاهز (${result.summary}) والمستر هيعتمده.`);
    onDone?.();
  }

  if (loading) {
    return <div className="hw-runner hw-runner-loading"><Loader2 size={18} /> بنجيب أسئلة الواجب…</div>;
  }

  return (
    <div className="hw-runner">
      <header className="hw-runner-head">
        <b><ClipboardList size={16} /> {title}</b>
        <span>{answeredCount} / {questions.length} محلول</span>
      </header>

      {note && <p className="hw-runner-note">{note}</p>}

      <ol className="hw-runner-list">
        {questions.map((question, index) => {
          const chosen = String(answers[question.id] || '');
          const graded = grade?.rows.find((row) => row.id === question.id);
          return (
            <li key={question.id} className={'hw-question' + (graded ? (graded.ok ? ' is-ok' : ' is-bad') : '')}>
              <p className="hw-question-prompt"><em>{index + 1}</em>{question.prompt}</p>
              {question.type === 'mcq' ? (
                <div className="hw-options">
                  {question.options.map((option, optionIndex) => (
                    <button
                      type="button"
                      key={option + optionIndex}
                      className={'hw-option' + (chosen === option ? ' active' : '')}
                      onClick={() => pick(question.id, option)}
                    >
                      <em>{'ABCDEF'[optionIndex]}</em>
                      <span>{option}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="hw-essay">
                  <textarea
                    rows={4}
                    value={chosen}
                    onChange={(event) => pick(question.id, event.target.value)}
                    placeholder="اكتب إجابتك هنا… أو ابعت صورة من الموبايل وإحنا نقراها."
                  />
                  <label className="hw-photo">
                    {reading === question.id ? <Loader2 size={15} /> : <Camera size={15} />}
                    {reading === question.id ? 'بنقرا الصورة…' : '📷 صوّر إجابتك وسيبنا نفرّغها'}
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void readPhoto(question, file);
                        event.target.value = '';
                      }}
                    />
                  </label>
                </div>
              )}
              {graded && (
                <p className={'hw-verdict' + (graded.ok ? ' ok' : ' bad')}>
                  {graded.ok ? <CheckCircle2 size={14} /> : <Sparkles size={14} />} {graded.verdict}
                  {graded.explanation ? <small> · {graded.explanation}</small> : null}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      {grade && (
        <div className={'hw-result' + (grade.percent >= 50 ? ' good' : ' weak')}>
          <b>{grade.summary}</b>
          <small>
            {grade.needsTeacher
              ? 'فيه أسئلة مقالية محتاجة مراجعة المستر — هتظهر في سجل التسليمات.'
              : 'التصحيح التلقائي خلص خلاص — الدرجة اتسجلت في سجل التسليمات.'}
          </small>
          <button type="button" className="ws-action" onClick={() => { setAnswers({}); setGrade(null); }}>
            <RotateCcw size={14} /> حاول تاني
          </button>
        </div>
      )}

      <button type="button" className="primary hw-submit" disabled={busy || !questions.length} onClick={() => { void submit(); }}>
        {busy ? <Loader2 size={16} /> : <Send size={16} />} {busy ? 'بنحفظ تسليمك…' : 'سلّم وصحّح تلقائي'}
      </button>
    </div>
  );
}
