/**
 * استوديو أسئلة المستر 🧠 — المستر بيضيف أسئلة MCQs بنفسه، فبتظهر فورًا
 * في «بنك الامتحانات» عند كل الطلبة (من غير ما يشوفوا الإجابة قبل التسليم).
 * لو الاتصال بالسحابة مش متاح، الأسئلة بتتحفظ على الجهاز وبتشتغل برضه.
 */
import { useEffect, useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import AcademyImageText from './AcademyImageText';
import type { OcrQuestion } from './AcademyImageText';
import AcademyQuestionIntake, { type ExtractedQuestion } from './AcademyQuestionIntake';
import AcademyVideoQuiz from './AcademyVideoQuiz';
import { autoFillExamBank } from '../lib/examBankAuto';

type Row = {
  id: string;
  prompt: string;
  options: string[];
  answer_index: number;
  explanation: string;
  skill: string;
  published: boolean;
};

const SKILLS = ['قواعد', 'مفردات', 'استخدام'];
const LOCAL_KEY = 'adel-exam-questions-v1';
const DIFFICULTIES = [
  { value: 1, label: 'سهل' },
  { value: 2, label: 'متوسط' },
  { value: 3, label: 'صعب' },
];
const emptyForm = { prompt: '', options: ['', '', '', ''], answerIndex: 0, explanation: '', skill: 'قواعد', difficulty: 2 };

type Props = { supabase: SupabaseClient | null; userId?: string; onMessage?: (message: string) => void; onError?: (message: string) => void };

export default function AcademyExamStudio({ supabase, userId, onMessage, onError }: Props) {
  const [form, setForm] = useState(emptyForm);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const autoFilled = useRef(false);

  // أول ما المستر يفتح الاستوديو: لو البنك فاضي، بنملاه لوحده مرة واحدة.
  useEffect(() => {
    if (autoFilled.current || loading || !supabase) return;
    autoFilled.current = true;
    if (rows.filter((row) => row.published).length >= 6) return;
    void (async () => {
      const result = await autoFillExamBank(supabase, { userId, target: 20 });
      if (result.inserted) {
        onMessage?.(result.note);
        await load();
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, supabase]);

  async function load() {
    setLoading(true);
    let cloud: Row[] = [];
    if (supabase) {
      const { data, error } = await supabase
        .from('academy_exam_bank')
        .select('id,prompt,options,answer_index,explanation,skill,published')
        .order('created_at', { ascending: false })
        .limit(200);
      if (!error && Array.isArray(data)) {
        cloud = data.map((row: any) => ({
          id: String(row.id),
          prompt: String(row.prompt),
          options: Array.isArray(row.options) ? row.options.map(String) : [],
          answer_index: Number(row.answer_index) || 0,
          explanation: String(row.explanation || ''),
          skill: String(row.skill || 'قواعد'),
          published: row.published !== false,
        }));
      }
    }
    let device: Row[] = [];
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      device = Array.isArray(parsed) ? parsed : [];
    } catch {
      device = [];
    }
    setRows([...cloud, ...device]);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, [supabase]);

  function setOption(index: number, value: string) {
    setForm((current) => {
      const options = [...current.options];
      options[index] = value;
      return { ...current, options };
    });
  }

  function validForm() {
    return (
      form.prompt.trim().length > 3 &&
      form.options.every((option) => option.trim().length > 0) &&
      form.answerIndex >= 0 &&
      form.answerIndex <= 3
    );
  }

  /** باتش 54: «بنك الامتحانات يولّد أسئلة لوحده» — من غير أي إدخال من المستر. */
  async function generateAlone(manual = true) {
    if (!supabase) { if (manual) onError?.('مفيش اتصال بالسيرفر دلوقتي.'); return; }
    if (manual) setSaving(true);
    const result = await autoFillExamBank(supabase, { userId, target: 20 });
    if (manual) setSaving(false);
    if (result.inserted) {
      onMessage?.(result.note);
      await load();
    } else if (manual) {
      onMessage?.(result.note);
    }
  }

  /** باتش 52: تفريغ صورة/PDF → مراجعة → تأكيد → أسئلة اختيار من متعدد جاهزة */
  async function saveExtracted(rows: ExtractedQuestion[]): Promise<boolean> {
    if (!supabase) { onError?.('مفيش اتصال بالسيرفر دلوقتي.'); return false; }
    // الامتحان في البنك اختيار من متعدد — المقالي بيتبعت من شاشة «واجب»
    const essayRows = rows.filter((row) => row.kind === 'essay');
    const mcqRows = rows.filter((row) => row.kind !== 'essay');
    if (essayRows.length) onMessage?.(`ℹ️ ${essayRows.length} سؤال مقالي مش هينزل في بنك الامتحانات — سيبه في «واجب» عشان الطالب يكتب أو يبعت صورة.`);
    if (!mcqRows.length) { onError?.('الأسئلة كلها مقالية — انزلها من شاشة «واجب».'); return false; }
    const payload = mcqRows.map((row) => ({
      prompt: row.prompt,
      options: row.options,
      answer_index: Math.max(0, row.options.indexOf(row.answer)),
      explanation: row.explanation || '',
      skill: form.skill || 'قواعد',
      difficulty: Math.min(3, Math.max(1, Number(form.difficulty) || 2)),
      published: true,
      created_by: userId || null,
    }));
    const { error } = await supabase.from('academy_exam_bank').insert(payload);
    if (error) { onError?.('الأسئلة: ' + error.message); return false; }
    onMessage?.(`✅ اتأكد التفريغ واتنشر ${payload.length} سؤال اختيار من متعدد.`);
    await load();
    return true;
  }

  async function saveQuestion(question: { prompt: string; options: string[]; answerIndex: number; explanation: string; skill: string; difficulty?: number }) {
    const payload = {
      prompt: question.prompt.trim(),
      options: question.options.map((option) => option.trim()),
      answer_index: question.answerIndex,
      explanation: question.explanation.trim(),
      skill: question.skill,
      difficulty: Math.min(3, Math.max(1, Number(question.difficulty) || 2)),
      published: true,
      created_by: userId || null,
    };
    if (supabase) {
      const { error } = await supabase.from('academy_exam_bank').insert(payload);
      if (!error) return true;
      if (onError) onError('السحابة رفضت الحفظ: ' + error.message);
    }
    return false;
  }

  function saveOnDevice(question: { prompt: string; options: string[]; answerIndex: number; explanation: string; skill: string }) {
    const next: Row[] = [
      {
        id: `local-${Date.now()}`,
        prompt: question.prompt.trim(),
        options: question.options.map((option) => option.trim()),
        answer_index: question.answerIndex,
        explanation: question.explanation.trim(),
        skill: question.skill,
        published: true,
      },
      ...rows.filter((row) => row.id.startsWith('local-')),
    ];
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(next));
    } catch {
      /* التخزين مقفول */
    }
  }

  async function submitForm() {
    if (!validForm() || saving) return;
    setSaving(true);
    const saved = await saveQuestion(form);
    if (!saved) saveOnDevice(form);
    setSaving(false);
    setForm(emptyForm);
    await load();
    if (onMessage) onMessage(saved ? 'تم حفظ السؤال وظهوره في بنك الطلبة ✅' : 'اتحفظ السؤال على الجهاز ده بس ⚠️ — مش هيبان للطلبة غير لما الحفظ في السحابة ينجح. جرّب تاني.');
  }

  async function importLines() {
    const lines = importText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    let saved = 0;
    let failed = 0;
    for (const line of lines) {
      const parts = line.split('|').map((part) => part.trim());
      if (parts.length < 6) continue;
      const question = {
        prompt: parts[0],
        options: [parts[1], parts[2], parts[3], parts[4]],
        answerIndex: Math.max(0, Math.min(3, Number(parts[5]) || 0)),
        explanation: parts[6] || '',
        skill: SKILLS.includes(parts[7] || '') ? (parts[7] as string) : 'قواعد',
      };
      const ok = await saveQuestion(question);
      if (ok) saved += 1;
      else { saveOnDevice(question); failed++; }
    }
    setImportText('');
    setImportOpen(false);
    await load();
    if (onMessage) onMessage(`تمت إضافة ${saved} سؤال ✅${failed ? ` — و${failed} سؤال اتحفظوا على الجهاز بس لحد ما الحفظ في السحابة ينجح ⚠️` : ''}`);
  }

  async function importFromImage(list: OcrQuestion[]) {
    if (!list.length) return;
    setSaving(true);
    let saved = 0;
    let failed = 0;
    for (const row of list) {
      const options = row.options.slice(0, 4);
      while (options.length < 4) options.push('');
      const matched = options.findIndex((option) => option.trim().length > 0 && row.answer.trim().length > 0 && (option.trim() === row.answer.trim() || row.answer.trim().includes(option.trim())));
      const question = {
        prompt: row.prompt,
        options: options.map((option, index) => option.trim() || `اختيار ${String.fromCharCode(65 + index)}`),
        answerIndex: matched >= 0 ? matched : 0,
        explanation: row.explanation || (row.answer ? `الإجابة الصح: ${row.answer}` : ''),
        skill: 'قواعد',
        difficulty: 2,
      };
      const ok = await saveQuestion(question);
      if (ok) saved += 1;
      else { saveOnDevice(question); failed++; }
    }
    setSaving(false);
    await load();
    if (onMessage) onMessage(`تمت إضافة ${saved} سؤال من الصورة — راجعهم قبل النشر ✅${failed ? ` — و${failed} سؤال اتحفظوا على الجهاز بس لحد ما الحفظ في السحابة ينجح ⚠️` : ''}`);
  }

  async function remove(row: Row) {
    if (row.id.startsWith('local-')) {
      const next = rows.filter((item) => item.id !== row.id);
      try {
        localStorage.setItem(LOCAL_KEY, JSON.stringify(next.filter((item) => item.id.startsWith('local-'))));
      } catch {
        /* التخزين مقفول */
      }
      setRows(next);
      return;
    }
    if (!supabase) return;
    const { error } = await supabase.from('academy_exam_bank').delete().eq('id', row.id);
    if (error) {
      if (onError) onError(error.message);
      return;
    }
    setRows((current) => current.filter((item) => item.id !== row.id));
  }

  async function togglePublish(row: Row) {
    if (!supabase || row.id.startsWith('local-')) return;
    const { error } = await supabase.from('academy_exam_bank').update({ published: !row.published }).eq('id', row.id);
    if (error) {
      if (onError) onError(error.message);
      return;
    }
    setRows((current) => current.map((item) => (item.id === row.id ? { ...item, published: !item.published } : item)));
  }

  return (
    <div className="academy-exam-studio" dir="rtl">
      <header className="es-head">
        <div>
          <span className="eyebrow">QUESTION STUDIO</span>
          <h3>أسئلة المستر 🧠</h3>
          <p>أضف سؤال، ويظهر تلقائي في بنك الامتحانات عند الطلبة.</p>
        </div>
        <div className="es-head-stats">
          <b>{rows.filter((row) => row.published).length}</b>
          <small>سؤال منشور</small>
        </div>
      </header>

      <div className="es-auto">
        <button type="button" className="primary" onClick={() => { void generateAlone(true); }} disabled={saving}>
          {saving ? '⏳ بنولّد…' : '🤖 ولّد أسئلة لوحده'}
        </button>
        <small>مش محتاج تكتب حاجة — بنقرا محتوى الكورسات ونولّد أسئلة اختيار من متعدد في البنك.</small>
      </div>

      <AcademyQuestionIntake
        supabase={supabase}
        onMessage={onMessage}
        onError={onError}
        confirmLabel="✅ أأكد التفريغ وانشره في بنك الامتحانات"
        hint="ارفع صورة أو PDF ورقة الامتحان — هنطلع الأسئلة والإجابات، راجعها وعدّلها، وبعد التأكيد الطالب يمتحن اختيار من متعدد."
        onConfirm={saveExtracted}
      />

      <AcademyVideoQuiz
        supabase={supabase}
        onMessage={onMessage}
        onError={onError}
        confirmLabel="✅ أأكد أسئلة الفيديو وانشرها في بنك الامتحانات"
        hint="الفيديو بيتحوّل لأسئلة امتحان اختيار من متعدد — راجعها قبل النشر."
        onConfirm={saveExtracted}
      />

      <section className="es-form">
        <label className="es-field">
          <span>السؤال</span>
          <input dir="ltr" value={form.prompt} onChange={(event) => setForm({ ...form, prompt: event.target.value })} placeholder="She ___ to school every day." />
        </label>
        <div className="es-options">
          {form.options.map((option, index) => (
            <label key={index} className={'es-option' + (form.answerIndex === index ? ' is-answer' : '')}>
              <input
                type="radio"
                name="answer"
                checked={form.answerIndex === index}
                onChange={() => setForm({ ...form, answerIndex: index })}
                aria-label={`الإجابة الصح ${String.fromCharCode(65 + index)}`}
              />
              <b>{String.fromCharCode(65 + index)}</b>
              <input dir="ltr" value={option} onChange={(event) => setOption(index, event.target.value)} placeholder="الاختيار" />
            </label>
          ))}
        </div>
        <div className="es-two">
          <label className="es-field">
            <span>المهارة</span>
            <select value={form.skill} onChange={(event) => setForm({ ...form, skill: event.target.value })}>
              {SKILLS.map((skill) => <option key={skill} value={skill}>{skill}</option>)}
            </select>
          </label>
          <label className="es-field">
            <span>الصعوبة (بتتحوّل لامتحان متدرّج)</span>
            <select value={form.difficulty} onChange={(event) => setForm({ ...form, difficulty: Number(event.target.value) })}>
              {DIFFICULTIES.map((level) => <option key={level.value} value={level.value}>{level.label}</option>)}
            </select>
          </label>
          <label className="es-field">
            <span>الشرح (يظهر بعد التسليم)</span>
            <input value={form.explanation} onChange={(event) => setForm({ ...form, explanation: event.target.value })} placeholder="ليه دي الإجابة الصح؟" />
          </label>
        </div>
        <div className="es-actions">
          <button type="button" className="primary" onClick={() => { void submitForm(); }} disabled={!validForm() || saving}>
            {saving ? 'جارٍ الحفظ…' : '➕ أضف السؤال'}
          </button>
          <button type="button" className="secondary" onClick={() => setImportOpen((open) => !open)}>📥 إضافة سريعة</button>
        </div>
        <AcademyImageText
          supabase={supabase}
          mode="questions"
          label="📷 استخرج الأسئلة والإجابات من صورة الصفحة"
          onQuestions={(extracted) => { void importFromImage(extracted); }}
        />
        {importOpen && (
          <div className="es-import">
            <p>كل سطر: <b dir="ltr">السؤال | A | B | C | D | رقم الصح (0-3) | الشرح | المهارة</b></p>
            <textarea dir="ltr" rows={4} value={importText} onChange={(event) => setImportText(event.target.value)} placeholder="He ___ TV now. | watch | watches | is watching | watched | 2 | present continuous | قواعد" />
            <button type="button" className="primary" onClick={() => { void importLines(); }} disabled={!importText.trim()}>أضف السطور</button>
          </div>
        )}
      </section>

      <section className="es-list">
        <b>أسئلتك ({rows.length})</b>
        {loading ? (
          <p className="es-empty">جارٍ التحميل…</p>
        ) : rows.length === 0 ? (
          <p className="es-empty">مفيش أسئلة لسه — أضف أول سؤال من الفورم فوق.</p>
        ) : (
          <ul>
            {rows.map((row) => (
              <li key={row.id} className={row.published ? '' : 'is-draft'}>
                <div className="es-row-main">
                  <b dir="ltr">{row.prompt}</b>
                  <small>{row.skill} · الصح: <b dir="ltr">{row.options[row.answer_index] || '—'}</b></small>
                </div>
                <div className="es-row-actions">
                  {!row.id.startsWith('local-') && (
                    <button type="button" onClick={() => { void togglePublish(row); }}>{row.published ? '👁️ منشور' : '🙈 مخفي'}</button>
                  )}
                  <button type="button" className="danger" onClick={() => { void remove(row); }}>🗑️</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
