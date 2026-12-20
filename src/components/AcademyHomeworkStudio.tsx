import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  BookOpenText, CheckCircle2, Copy, FilePlus2, GraduationCap, ListChecks, Loader2, Printer,
  RefreshCw, Save, Sparkles, Upload, WandSparkles,
} from 'lucide-react';
import {
  answersToText, applyAnswerKey, generateHomework, GRADES, homeworkToText,
  HW_DIFFICULTY, HW_SOURCES, HW_TYPES,
  type HomeworkSource, type HwQuestion, type HwType,
} from '../lib/homeworkStudio';
import AcademyQuestionIntake, { type ExtractedQuestion } from './AcademyQuestionIntake';
import AcademyVideoQuiz from './AcademyVideoQuiz';
import { fromLocalInput } from '../lib/media';

type Props = {
  supabase: SupabaseClient | null;
  profileId?: string;
  onMessage?: (message: string) => void;
  onError?: (message: string) => void;
};

type CourseRow = { id: string; title: string; grade_level?: string | null };

const DEFAULT_TYPES: HwType[] = ['mcq', 'spelling', 'translate_ar_en', 'fill'];

/**
 * واجبات وأسئلة إضافية 📝 — المدرس يختار المصدر (الصف / قاعدة / درس / كلمات)،
 * النظام يولّد واجب متنوّع، والمدرس يحط نموذج الإجابة اللي هو جايبه ويحفظه.
 */
export default function AcademyHomeworkStudio({ supabase, profileId, onMessage, onError }: Props) {
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [courseId, setCourseId] = useState('');
  const [intakeTitle, setIntakeTitle] = useState('');
  const [intakeOpens, setIntakeOpens] = useState('');
  const [intakeCloses, setIntakeCloses] = useState('');
  const [source, setSource] = useState<HomeworkSource>('words');
  const [grade, setGrade] = useState('third_secondary');
  const [topic, setTopic] = useState('');
  const [lessonText, setLessonText] = useState('');
  const [wordsText, setWordsText] = useState('');
  const [types, setTypes] = useState<HwType[]>(DEFAULT_TYPES);
  const [count, setCount] = useState(10);
  const [difficulty, setDifficulty] = useState(2);
  const [seed, setSeed] = useState(1);
  const [title, setTitle] = useState('واجب إضافي');
  const [answerKey, setAnswerKey] = useState('');
  const [keyBusy, setKeyBusy] = useState(false);
  const [deliverable, setDeliverable] = useState<'homework' | 'exam'>('homework');
  const [questions, setQuestions] = useState<HwQuestion[]>([]);
  const [edits, setEdits] = useState<Record<number, { prompt?: string; answer?: string }>>({});
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    (async () => {
      const { data } = await supabase.from('courses').select('id,title,grade_level').order('created_at', { ascending: false }).limit(200);
      if (!alive) return;
      const list = (data || []) as CourseRow[];
      setCourses(list);
      setCourseId((current) => current || list[0]?.id || '');
      const firstGrade = list.find((row) => row.grade_level)?.grade_level;
      if (firstGrade) setGrade(firstGrade);
    })();
    return () => {
      alive = false;
    };
  }, [supabase]);

  const finalQuestions = useMemo(
    () => questions.map((question, index) => ({ ...question, ...(edits[index] || {}) })),
    [questions, edits],
  );

  const toggleType = (id: HwType) => setTypes((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));

  const generate = useCallback((nextSeed = seed) => {
    if (!types.length) {
      onError?.('اختار نوع سؤال واحد على الأقل.');
      return;
    }
    if (source === 'lesson' && lessonText.trim().length < 40) {
      onError?.('الصق نص الدرس الأول (٤٠ حرف على الأقل) أو اختار مصدر تاني.');
      return;
    }
    try {
      const list = generateHomework({ source, grade, topic, lessonText, wordsText, types, count, seed: nextSeed, difficulty });
      if (!list.length) throw new Error('مقدرتش أولّد أسئلة من المدخلات دي — جرّب كلمات أو نص أطول.');
      setQuestions(list);
      setEdits({});
      setSeed(nextSeed);
      setNote('');
      onMessage?.(`تم توليد ${list.length} سؤال — راجعها وحط نموذج الإجابة قبل الحفظ.`);
    } catch (error) {
      onError?.(error instanceof Error ? error.message : 'تعذر توليد الواجب.');
    }
  }, [types, source, lessonText, grade, topic, wordsText, count, difficulty, seed, onMessage, onError]);

  function applyKey() {
    if (!answerKey.trim()) {
      onError?.('اكتب نموذج الإجابة الأول — سطر لكل سؤال أو الحروف (A B C).');
      return;
    }
    const next = applyAnswerKey(finalQuestions, answerKey);
    setQuestions(next);
    setEdits({});
    setNote('✅ اتطبّق نموذج الإجابة اللي بعته على الأسئلة.');
    onMessage?.('نموذج الإجابة اتطبّق.');
  }

  async function saveAsAssignment() {
    if (!supabase || !profileId) return;
    if (!courseId) {
      onError?.('اختار الكورس الأول.');
      return;
    }
    if (!finalQuestions.length) {
      onError?.('ولّد الأسئلة الأول.');
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase
        .from('assignments')
        .insert({
          course_id: courseId,
          title: title.trim() || 'واجب إضافي',
          instructions: homeworkToText(finalQuestions),
          max_score: 100,
          published: true,
          created_by: profileId,
        })
        .select('id')
        .single();
      if (error || !data?.id) throw new Error(error?.message || 'تعذر حفظ الواجب.');
      const { error: keyError } = await supabase.from('assignment_answer_keys').insert({
        assignment_id: data.id,
        answer_key: answersToText(finalQuestions),
        explanation: null,
        rubric: {},
        updated_by: profileId,
      });
      if (keyError) onMessage?.('⚠️ الواجب اتحفظ، لكن نموذج الإجابة محتاج مراجعة: ' + keyError.message);
      else onMessage?.('✅ الواجب اتحفظ مع نموذج الإجابة.');
      setNote('✅ الواجب اتحفظ في الكورس وظهر للطلاب.');
    } catch (error) {
      onError?.(error instanceof Error ? error.message : 'تعذر حفظ الواجب.');
    } finally {
      setBusy(false);
    }
  }

  /** باتش 52: واجب من صورة/PDF — نأكد التفريغ وننشره اختيار من متعدد للطلاب */
  async function saveExtracted(rows: ExtractedQuestion[]): Promise<boolean> {
    if (!supabase || !profileId || !courseId) { onError?.('اختار الكورس الأول.'); return false; }
    setBusy(true);
    try {
      const { data, error } = await supabase
        .from('assignments')
        .insert({
          course_id: courseId,
          title: intakeTitle.trim() || (deliverable === 'exam' ? 'امتحان الكورس' : 'واجب الكورس'),
          instructions: deliverable === 'exam'
            ? 'امتحان — اختار الإجابة الصح، والمقالي اكتبه أو ابعت صورته، والتصحيح فوري.'
            : 'جاوب الأسئلة — التصحيح فوري على المنصة.',
          max_score: 100,
          published: true,
          mode: deliverable === 'exam' ? 'exam' : 'mcq',
          opens_at: fromLocalInput(intakeOpens),
          closes_at: fromLocalInput(intakeCloses),
          created_by: profileId,
        })
        .select('id')
        .single();
      if (error || !data?.id) throw new Error(error?.message || 'تعذر حفظ الواجب.');
      // باتش 63: المقالي بيتحفظ بنموذج إجابة وبيكتبه الطالب أو يبعت صورته
      const payload = rows.map((row) => ({
        course_id: courseId,
        assignment_id: String(data.id),
        skill: 'english',
        question_type: row.kind === 'essay' ? 'essay' : 'mcq',
        prompt: row.prompt,
        options: row.kind === 'essay' ? [] : row.options,
        answer_key: { answer: row.answer },
        explanation: row.explanation || null,
        difficulty: 2,
        source: 'ocr',
        created_by: profileId,
      }));
      const inserted = await supabase.from('question_bank').insert(payload);
      if (inserted.error) throw new Error(inserted.error.message);
      const mcqCount = payload.filter((row) => row.question_type === 'mcq').length;
      const essayCount = payload.length - mcqCount;
      onMessage?.(`✅ الواجب اتنشر للطلاب بـ ${mcqCount} سؤال اختيار من متعدد${essayCount ? ` و${essayCount} سؤال مقالي (كتابة أو صورة)` : ''}.`);
      setNote(`✅ الواجب اتنشر — التصحيح التلقائي شغال${essayCount ? ' والمقالي بيتصحح على نموذجك' : ''}.`);
      if (essayCount) {
        const model = rows.filter((row) => row.kind === 'essay').map((row, index) => `${index + 1}) ${row.prompt}\n${row.answer}`).join('\n\n');
        await supabase.from('assignment_answer_keys').insert({ assignment_id: String(data.id), answer_key: model, explanation: 'نموذج إجابة الأسئلة المقالية', updated_by: profileId });
      }
      return true;
    } catch (error) {
      onError?.(error instanceof Error ? error.message : 'تعذر حفظ الواجب.');
      return false;
    } finally {
      setBusy(false);
    }
  }

  /** باتش 63: المستر بيرفع صورة/PDF نموذج الإجابة وإحنا نفرّغه في الخانة. */
  async function readAnswerKeyFile(file: File) {
    if (!supabase) { onError?.('مفيش اتصال بالسيرفر دلوقتي.'); return; }
    setKeyBusy(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('تعذر قراءة الملف.'));
        reader.readAsDataURL(file);
      });
      const response = await supabase.functions.invoke('academy-ocr', { body: { image: dataUrl, file: dataUrl, mode: 'text' } });
      const text = String(response.data?.text || response.data?.content || response.data?.result || '').trim();
      if (response.error || !text) throw new Error(response.error?.message || 'مقدرناش نقرا الملف — جرّب صورة أوضح.');
      setAnswerKey(text);
      onMessage?.('📥 اتفرّغ نموذج الإجابة — راجعه واضغط «طبّق نموذج الإجابة».');
    } catch (error) {
      onError?.(error instanceof Error ? error.message : 'تعذر تفريغ نموذج الإجابة.');
    } finally {
      setKeyBusy(false);
    }
  }

  async function saveToBank() {
    if (!supabase || !profileId || !courseId) {
      onError?.('اختار الكورس الأول.');
      return;
    }
    if (!finalQuestions.length) {
      onError?.('ولّد الأسئلة الأول.');
      return;
    }
    setBusy(true);
    try {
      const rows = finalQuestions.map((question) => ({
        course_id: courseId,
        skill: 'english',
        question_type: question.type === 'mcq' || question.type === 'match' ? 'mcq' : 'short_answer',
        prompt: question.prompt,
        options: question.options,
        answer_key: { answer: question.answer },
        explanation: question.hint || null,
        difficulty: question.difficulty,
        created_by: profileId,
      }));
      const { error } = await supabase.from('question_bank').insert(rows);
      if (error) throw new Error(error.message);
      onMessage?.(`✅ ${rows.length} سؤال دخلوا بنك الأسئلة.`);
      setNote(`✅ ${rows.length} سؤال اتحفظوا في بنك أسئلة الكورس.`);
    } catch (error) {
      onError?.(error instanceof Error ? error.message : 'تعذر الحفظ في بنك الأسئلة.');
    } finally {
      setBusy(false);
    }
  }

  async function copyAll() {
    try {
      await navigator.clipboard.writeText(homeworkToText(finalQuestions));
      onMessage?.('تم نسخ الواجب.');
    } catch {
      onError?.('المتصفح رفض النسخ — جرّب الطباعة.');
    }
  }

  return (
    <section className="study-studio hw-studio" dir="rtl">
      <header className="study-hero">
        <div>
          <span className="eyebrow">EXTRA HOMEWORK · TEACHER FIRST</span>
          <h2><FilePlus2 size={22} /> واجبات وأسئلة إضافية</h2>
          <p>اختار المصدر (الصف · القاعدة · درس · قائمة كلمات) → النظام يولّد واجب متنوّع، وإنت تحط نموذج الإجابة اللي جايبه وتعدّل أي حاجة قبل الحفظ.</p>
        </div>
        <div className="study-hero-badge"><b>{count}</b><small>عدد الأسئلة</small></div>
      </header>

      <div className="study-input">
        <label>الكورس
          <select value={courseId} onChange={(event) => setCourseId(event.target.value)}>
            {!courses.length && <option value="">مفيش كورسات ظاهرة</option>}
            {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
          </select>
        </label>
        <label>عنوان الواجب
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="واجب إضافي — Unit 3" />
        </label>

        <AcademyQuestionIntake
          supabase={supabase}
          onMessage={onMessage}
          onError={onError}
          confirmLabel="✅ أأكد التفريغ وأنشر الواجب للطلاب"
          hint="صوّر ورقة الواجب أو ارفع PDF — هنطلع الأسئلة والإجابات، تعدّلها، وبعد التأكيد الطالب يحلّها اختيار من متعدد."
          onConfirm={saveExtracted}
        />
        <AcademyVideoQuiz
          supabase={supabase}
          onMessage={onMessage}
          onError={onError}
          confirmLabel="✅ أأكد أسئلة الفيديو وأنشر الواجب للطلاب"
          hint="الذكاء الاصطناعي بيقرا الفيديو ويطلّع منه أسئلة الواجب — راجعها قبل النشر."
          onConfirm={saveExtracted}
        />
        <div className="hw-kind" role="group" aria-label="نوع التسليم">
          <button type="button" className={deliverable === 'homework' ? 'active' : ''} onClick={() => setDeliverable('homework')}>📝 واجب</button>
          <button type="button" className={deliverable === 'exam' ? 'active' : ''} onClick={() => setDeliverable('exam')}>🧪 امتحان</button>
          <small>{deliverable === 'exam' ? 'هينزل للطلاب كامتحان بتصحيح فوري ودرجة.' : 'هينزل للطلاب كواجب بتصحيح فوري.'}</small>
        </div>
        <div className="hw-intake-times">
          <label>عنوان الواجب اللي هينشر
            <input value={intakeTitle} onChange={(event) => setIntakeTitle(event.target.value)} placeholder="واجب الوحدة الأولى" />
          </label>
          <label>يفتح (اختياري)
            <input type="datetime-local" value={intakeOpens} onChange={(event) => setIntakeOpens(event.target.value)} />
          </label>
          <label>يقفل (اختياري)
            <input type="datetime-local" value={intakeCloses} onChange={(event) => setIntakeCloses(event.target.value)} />
          </label>
        </div>

        <div className="hw-sources">
          {HW_SOURCES.map((item) => (
            <button type="button" key={item.id} className={source === item.id ? 'active' : ''} onClick={() => setSource(item.id)} title={item.hint}>
              {item.emoji} {item.label}
            </button>
          ))}
        </div>

        {source === 'grade' && (
          <label>الصف الدراسي
            <select value={grade} onChange={(event) => setGrade(event.target.value)}>
              {GRADES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        )}

        {source === 'grammar' && (
          <label className="wide">القاعدة أو الموضوع
            <input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="مثال: Present Perfect / Conditionals" />
          </label>
        )}

        {source === 'lesson' && (
          <label className="wide">نص الدرس
            <textarea rows={5} value={lessonText} onChange={(event) => setLessonText(event.target.value)} placeholder="الصق الدرس أو الفقرة اللي عليها الأسئلة…" />
          </label>
        )}

        <label className="wide">قائمة الكلمات (اختياري — بتقوّي أنواع Spelling والترجمة)
          <textarea
            rows={4}
            value={wordsText}
            onChange={(event) => setWordsText(event.target.value)}
            placeholder={'سطر لكل كلمة: apple - تفاحة\nachieve = يحقق\nenvironment: البيئة'}
          />
        </label>

        <div className="hw-types">
          {HW_TYPES.map((item) => (
            <button type="button" key={item.id} className={types.includes(item.id) ? 'active' : ''} onClick={() => toggleType(item.id)} title={item.hint}>
              {item.emoji} {item.label}
            </button>
          ))}
        </div>

        <div className="study-range">
          عدد الأسئلة: <b>{count}</b>
          <input type="range" min={1} max={60} value={count} onChange={(event) => setCount(Number(event.target.value))} />
        </div>
        <label>درجة الصعوبة
          <select value={difficulty} onChange={(event) => setDifficulty(Number(event.target.value))}>
            {HW_DIFFICULTY.map((step) => <option key={step.value} value={step.value}>{step.emoji} {step.label}</option>)}
          </select>
        </label>

        <div className="study-input-actions">
          <button type="button" className="primary" onClick={() => generate(seed)}><WandSparkles size={16} /> ولّد الواجب</button>
          <button type="button" className="secondary" onClick={() => generate(seed + 1)}><RefreshCw size={15} /> إعادة توليد</button>
          <button type="button" className="secondary" onClick={() => setSource('lesson')}><BookOpenText size={15} /> عندي درس</button>
          <button type="button" className="secondary" onClick={() => setSource('grade')}><GraduationCap size={15} /> على الصف</button>
        </div>
      </div>

      {!!finalQuestions.length && (
        <>
          <div className="hw-answer-key">
            <label className="wide">نموذج الإجابة اللي إنت جايبه (سطر لكل سؤال أو A B C)
              <textarea rows={4} value={answerKey} onChange={(event) => setAnswerKey(event.target.value)} placeholder={'1. goes\n2. has finished\n3. B'} />
            </label>
            <label className="hw-key-upload">
              {keyBusy ? <Loader2 size={15} className="spin" /> : <Upload size={15} />}
              {keyBusy ? 'بنقرا الملف…' : 'أو ارفع صورة/PDF نموذج الإجابة ونفرّغه لك'}
              <input type="file" accept="image/*,application/pdf" onChange={(event) => { const file = event.target.files?.[0]; if (file) void readAnswerKeyFile(file); event.target.value = ''; }} />
            </label>
            <div className="study-input-actions">
              <button type="button" className="primary" onClick={applyKey}><Upload size={15} /> طبّق نموذج الإجابة</button>
              <button type="button" className="secondary" onClick={() => setAnswerKey(answersToText(finalQuestions))}><Sparkles size={15} /> استخرج النموذج الحالي</button>
            </div>
          </div>

          <div className="study-input-actions">
            <button type="button" className="primary" disabled={busy} onClick={() => void saveAsAssignment()}>
              {busy ? <Loader2 size={16} className="img2text-spin" /> : <Save size={16} />} احفظ كواجب في الكورس
            </button>
            <button type="button" className="secondary" disabled={busy} onClick={() => void saveToBank()}>
              <ListChecks size={15} /> حفظ في بنك الأسئلة
            </button>
            <button type="button" className="secondary" onClick={() => void copyAll()}><Copy size={15} /> نسخ</button>
            <button type="button" className="secondary" onClick={() => window.print()}><Printer size={15} /> طباعة</button>
          </div>

          <div className="study-questions">
            {finalQuestions.map((question, index) => (
              <article key={question.id} className="study-question">
                <header>
                  <span className="study-q-index">{index + 1}</span>
                  <span className="study-q-level">{HW_TYPES.find((item) => item.id === question.type)?.emoji} {HW_TYPES.find((item) => item.id === question.type)?.label}</span>
                  <span className="study-q-type">{HW_DIFFICULTY.find((step) => step.value === question.difficulty)?.label}</span>
                </header>
                <textarea
                  className="hw-edit-prompt"
                  rows={2}
                  value={question.prompt}
                  onChange={(event) => setEdits((current) => ({ ...current, [index]: { ...current[index], prompt: event.target.value } }))}
                />
                {!!question.options.length && <ul className="study-q-options">{question.options.map((option, optionIndex) => <li key={optionIndex}>{'ABCD'[optionIndex] || optionIndex + 1}. {option}</li>)}</ul>}
                <input
                  className="hw-edit-answer"
                  value={question.answer}
                  onChange={(event) => setEdits((current) => ({ ...current, [index]: { ...current[index], answer: event.target.value } }))}
                  placeholder="الإجابة"
                />
              </article>
            ))}
          </div>
        </>
      )}

      {note && <p className="study-ai-note"><CheckCircle2 size={14} /> {note}</p>}

      {!finalQuestions.length && (
        <div className="study-empty">
          <ListChecks size={26} />
          <b>ابدأ بواجب إضافي</b>
          <p>اختار الكورس والمصدر → «ولّد الواجب». تقدر تعدّل أي سؤال أو إجابة، وتحفظ الواجب أو تحفظه في بنك الأسئلة.</p>
        </div>
      )}
    </section>
  );
}
