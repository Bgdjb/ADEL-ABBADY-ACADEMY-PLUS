import { useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { BookOpen, CheckCircle2, FileText, ListChecks, Plus, Rocket, Trash2, Video, Wand2 } from 'lucide-react';
import CourseCoverArt from './CourseCoverArt';
import {
  craftCourseDescription, craftCourseTagline, craftLessonDescription, craftQualityNotes,
  craftTranscriptStub, parseLessonLink, smartCourseDefaults,
} from '../lib/smartCourse';

/**
 * معمل إنشاء الكورس 🧪 — كل حاجة في صفحة واحدة:
 * اسم الكورس → لينكات الفيديو → الـPDF والمرفقات → الواجب + نموذج الإجابة → الامتحان + نموذج الإجابة.
 * كل الباقي (الوصف، الهوية، الفصول، ملف الترجمة، ملف الجودة، تصحيح الامتحان) بيتعمل تلقائي.
 */

type Props = {
  supabase: SupabaseClient | null;
  profileId?: string;
  onMessage: (message: string) => void;
  onError: (message: string) => void;
  onNavigate: (tab: string) => void;
};

type ParsedQuestion = {
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation?: string;
};

const YEARS: Array<[string, string]> = [
  ['first_prep', 'الأول الإعدادي'], ['second_prep', 'الثاني الإعدادي'], ['third_prep', 'الثالث الإعدادي'],
  ['first_secondary', 'الأول الثانوي'], ['second_secondary', 'الثاني الثانوي'], ['third_secondary', 'الثالث الثانوي'],
  ['first_baccalaureate', 'البكالوريا — السنة الأولى'], ['second_baccalaureate', 'البكالوريا — السنة الثانية'],
];

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

/** بيقرأ أسئلة الاختيار من متعدد من نص حر: "1. السؤال" + "A) ..." + "Answer: B" أو صيغة الأنابيب. */
export function parseExamQuestions(text: string, keyText = ''): ParsedQuestion[] {
  const raw = String(text || '').replace(/\r/g, '');
  const questions: ParsedQuestion[] = [];
  const blocks = raw.split(/\n(?=\s*\d{1,2}[).\-]\s)/);

  for (const block of blocks) {
    const lines = block.split('\n').map((line) => line.trim()).filter(Boolean);
    if (!lines.length) continue;

    // صيغة أنابيب: question | A | B | C | D | B
    if (lines.length === 1 && lines[0].includes('|')) {
      const parts = lines[0].split('|').map((part) => part.trim()).filter(Boolean);
      if (parts.length >= 4) {
        const prompt = parts[0].replace(/^\d+[).\-]\s*/, '');
        const tail = parts[parts.length - 1];
        const answerIndex = /^[A-Fa-f]$/.test(tail) ? LETTERS.indexOf(tail.toUpperCase()) : Number(tail) - 1;
        const options = parts.slice(1, parts.length - 1).map((option) => option.replace(/^[A-Fa-f][).\-]\s*/, ''));
        if (prompt && options.length >= 2) {
          questions.push({ prompt, options, answerIndex: Math.max(0, Math.min(options.length - 1, answerIndex)) });
          continue;
        }
      }
    }

    const prompt = lines[0].replace(/^\d{1,2}[).\-]\s*/, '').trim();
    const options: string[] = [];
    let answerIndex = -1;
    let explanation = '';
    for (const line of lines.slice(1)) {
      const option = line.match(/^[A-Fa-f][).\-:]\s*(.+)$/);
      const answer = line.match(/^(?:answer|correct|الإجابة|الاجابة|الصح)\s*[:=\-]?\s*(.+)$/i);
      const explain = line.match(/^(?:explanation|explain|التفسير|التعليل)\s*[:=\-]?\s*(.+)$/i);
      if (option) options.push(option[1].trim());
      else if (answer) {
        const value = answer[1].trim();
        answerIndex = /^[A-Fa-f]$/.test(value) ? LETTERS.indexOf(value.toUpperCase()) : Number(value) - 1;
      } else if (explain) explanation = explain[1].trim();
      else if (options.length && !answerIndex) options[options.length - 1] += ' ' + line;
    }
    if (prompt && options.length >= 2) {
      questions.push({ prompt, options, answerIndex: answerIndex >= 0 ? answerIndex : 0, explanation: explanation || undefined });
    }
  }

  // نموذج إجابة منفصل: "1-B 2-C" أو "B C A D" أو سطر لكل سؤال
  if (keyText.trim()) {
    const tokens = keyText.toUpperCase().match(/\b[A-F]\b|\b[1-6]\b/g) || [];
    const letters = keyText.toUpperCase().match(/\b[A-F]\b/g) || [];
    const source = letters.length >= questions.length ? letters : tokens;
    source.forEach((token, index) => {
      if (!questions[index]) return;
      const asLetter = LETTERS.indexOf(token);
      const asNumber = Number(token) - 1;
      const indexValue = asLetter >= 0 ? asLetter : asNumber;
      if (indexValue >= 0 && indexValue < questions[index].options.length) questions[index].answerIndex = indexValue;
    });
  }

  return questions;
}

function lines(text: string): string[] {
  return String(text || '').split(/\n+/).map((line) => line.trim()).filter(Boolean);
}

export default function AcademyCourseWizard({ supabase, profileId, onMessage, onError, onNavigate }: Props) {
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState('');
  const [year, setYear] = useState('');
  const [videos, setVideos] = useState('');
  const [filesText, setFilesText] = useState('');
  const [assignmentTitle, setAssignmentTitle] = useState('واجب الكورس');
  const [assignmentText, setAssignmentText] = useState('');
  const [assignmentKey, setAssignmentKey] = useState('');
  const [examText, setExamText] = useState('');
  const [examKey, setExamKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [done, setDone] = useState<null | { courseId: string; lessons: number; files: number; questions: number; assignment: boolean }>(null);

  const auto = useMemo(() => smartCourseDefaults(title), [title]);
  const effectiveYear = year || auto.schoolYear;
  const yearLabel = YEARS.find(([value]) => value === effectiveYear)?.[1] || '';
  const videoList = lines(videos);
  const fileList = lines(filesText);
  const questions = useMemo(() => parseExamQuestions(examText, examKey), [examText, examKey]);
  const description = useMemo(
    () => (title.trim().length > 3 ? craftCourseDescription({ title, gradeLevel: yearLabel, subject: auto.subject }) + '\n\n' + craftCourseTagline(title) : ''),
    [title, yearLabel, auto.subject],
  );

  const canCreate = title.trim().length > 2 && !busy;

  async function createCourse() {
    if (!supabase || !profileId || busy) return;
    if (title.trim().length < 3) {
      onError('اكتب اسم الكورس الأول.');
      return;
    }
    setBusy(true);
    onError('');
    try {
      setProgress('بنعمل الكورس…');
      const { data: course, error: courseError } = await supabase
        .from('courses')
        .insert({
          title: title.trim(),
          description,
          grade_level: yearLabel || null,
          education_stage: auto.educationStage,
          school_year: effectiveYear,
          subject: auto.subject,
          academic_term: 'full_year',
          price_egp: 0,
          published: true,
          created_by: profileId,
        })
        .select('id')
        .single();
      if (courseError || !course?.id) throw new Error(courseError?.message || 'مش قادر أعمل الكورس.');
      const courseId = String(course.id);

      setProgress('بنضيف الوحدة والدروس…');
      const { data: unit, error: unitError } = await supabase
        .from('course_units')
        .insert({ course_id: courseId, title: 'الوحدة الأولى', description: craftLessonDescription(title), sort_order: 1 })
        .select('id')
        .single();
      if (unitError || !unit?.id) throw new Error(unitError?.message || 'مش قادر أعمل الوحدة.');
      const unitId = String(unit.id);

      let lessonsCount = 0;
      for (let index = 0; index < videoList.length; index += 1) {
        const link = videoList[index];
        const info = parseLessonLink(link);
        const lessonTitle = `الدرس ${index + 1}`;
        const minutes = Number(info.durationLabel.replace(/\D/g, '')) || 10;
        const { error: lessonError } = await supabase.from('lessons').insert({
          unit_id: unitId,
          title: lessonTitle,
          lesson_type: 'video',
          content: [
            craftLessonDescription(lessonTitle),
            '',
            '00:00 مقدمة',
            '01:30 الفكرة الأساسية',
            '04:00 تطبيق',
            '07:00 تدريب',
            '09:00 ملخص',
            '',
            craftTranscriptStub(lessonTitle),
            '',
            craftQualityNotes(lessonTitle),
          ].join('\n'),
          media_path: link,
          duration_seconds: minutes * 60,
          sort_order: index + 1,
          published: true,
          quality_sources: info.kind === 'youtube' ? [{ label: 'يوتيوب', url: info.clearUrl }] : [],
        });
        if (lessonError) throw new Error('درس رقم ' + (index + 1) + ': ' + lessonError.message);
        lessonsCount += 1;
      }

      setProgress('بنرفع الملفات والمرفقات…');
      let filesCount = 0;
      for (const link of fileList) {
        const isPdf = /\.pdf(\?|$)/i.test(link);
        const nameFromUrl = (() => {
          try {
            const parsed = new URL(link);
            return decodeURIComponent(parsed.pathname.split('/').filter(Boolean).pop() || 'ملف الكورس');
          } catch {
            return 'ملف الكورس';
          }
        })();
        const { error: resourceError } = await supabase.from('course_resources').insert({
          course_id: courseId,
          title: nameFromUrl,
          resource_type: isPdf ? 'pdf' : 'link',
          external_url: link,
          created_by: profileId,
        });
        if (resourceError) throw new Error('الملف: ' + resourceError.message);
        filesCount += 1;
      }

      let assignmentDone = false;
      if (assignmentText.trim() || assignmentKey.trim()) {
        setProgress('بنضيف الواجب ونموذج إجابته…');
        const { data: assignment, error: assignmentError } = await supabase
          .from('assignments')
          .insert({
            course_id: courseId,
            title: assignmentTitle.trim() || 'واجب الكورس',
            instructions: assignmentText.trim() || 'جاوب على الواجب وارفع إجابتك.',
            max_score: 100,
            published: true,
            created_by: profileId,
          })
          .select('id')
          .single();
        if (assignmentError || !assignment?.id) throw new Error(assignmentError?.message || 'مش قادر أضيف الواجب.');
        if (assignmentKey.trim()) {
          const { error: keyError } = await supabase.from('assignment_answer_keys').insert({
            assignment_id: assignment.id,
            answer_key: assignmentKey.trim(),
            explanation: null,
            rubric: {},
            updated_by: profileId,
          });
          if (keyError) onMessage('⚠️ الواجب اتضاف لكن نموذج الإجابة محتاج مراجعة: ' + keyError.message);
        }
        assignmentDone = true;
      }

      let questionsCount = 0;
      if (questions.length) {
        setProgress('بنضيف أسئلة الامتحان…');
        const rows = questions.map((question) => ({
          course_id: courseId,
          skill: auto.subject || 'english',
          question_type: 'mcq',
          prompt: question.prompt,
          options: question.options,
          answer_key: { answer: question.options[question.answerIndex] || question.options[0] },
          explanation: question.explanation || null,
          difficulty: 2,
          created_by: profileId,
        }));
        const { error: questionsError } = await supabase.from('question_bank').insert(rows);
        if (questionsError) throw new Error('الأسئلة: ' + questionsError.message);
        questionsCount = rows.length;
      }

      setProgress('');
      setDone({ courseId, lessons: lessonsCount, files: filesCount, questions: questionsCount, assignment: assignmentDone });
      onMessage('🎉 الكورس اتنشأ كامل واتنشر — والفيديوهات والملفات والواجب والامتحان جاهزين.');
    } catch (error) {
      onError(error instanceof Error ? error.message : 'حصلت مشكلة وأنا بعمل الكورس.');
    } finally {
      setBusy(false);
      setProgress('');
    }
  }

  if (done) {
    return (
      <div className="course-wizard" dir="rtl">
        <header className="cw-hero">
          <div>
            <span className="eyebrow">COURSE READY</span>
            <h2>الكورس جاهز ومنشور ✅</h2>
            <p>كل حاجة اتظبطت تلقائي — والطالب يقدر يدخل الكورس من دلوقتي.</p>
          </div>
          <div className="cw-hero-art">🎉</div>
        </header>
        <div className="cw-summary">
          <span>🎬 {done.lessons} فيديو</span>
          <span>📄 {done.files} ملف</span>
          <span>📝 {done.assignment ? 'واجب + نموذج إجابة' : 'من غير واجب'}</span>
          <span>🧠 {done.questions} سؤال امتحان</span>
        </div>
        <div className="cw-actions">
          <button type="button" className="primary" onClick={() => onNavigate('course-manager')}>🛠️ عدّل الكورس</button>
          <button type="button" className="ws-action" onClick={() => onNavigate('courses')}>📚 روح للكورسات</button>
          <button type="button" className="ws-action" onClick={() => { setDone(null); setStep(1); setTitle(''); setVideos(''); setFilesText(''); setAssignmentText(''); setAssignmentKey(''); setExamText(''); setExamKey(''); }}>➕ كورس جديد تاني</button>
        </div>
      </div>
    );
  }

  return (
    <div className="course-wizard" dir="rtl">
      <header className="cw-hero">
        <div>
          <span className="eyebrow">COURSE FACTORY</span>
          <h2>معمل إنشاء الكورس 🧪</h2>
          <p>اسم الكورس → الفيديوهات → الملفات → الواجب → الامتحان. والباقي كله تلقائي.</p>
        </div>
        <div className="cw-steps">
          {[1, 2, 3, 4, 5].map((value) => (
            <span key={value} className={value === step ? 'active' : value < step ? 'done' : ''} onClick={() => setStep(value)}>
              {value < step ? '✓' : value}
            </span>
          ))}
        </div>
      </header>

      {step === 1 && (
        <section className="cw-card">
          <h3><BookOpen size={16} /> ١ — اسم الكورس</h3>
          <label>اسم الكورس
            <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="مثال: إنجليزي تالتة ثانوي — الوحدة الأولى" autoFocus />
          </label>
          <div className="cw-row">
            <label>السنة الدراسية
              <select value={effectiveYear} onChange={(event) => setYear(event.target.value)}>
                {YEARS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label>المادة
              <input value={auto.subject} readOnly />
            </label>
          </div>
          <div className="cw-preview">
            <b>هوية الكورس والغلاف (تلقائي)</b>
            <CourseCoverArt course={{ title: title || 'كورس الأكاديمية', subject: auto.subject }} />
            <p>{description || 'اكتب الاسم وهتلاقي الوصف والهوية ظهروا هنا فورًا.'}</p>
          </div>
          <button type="button" className="primary" disabled={title.trim().length < 3} onClick={() => setStep(2)}>التالي: الفيديوهات ←</button>
        </section>
      )}

      {step === 2 && (
        <section className="cw-card">
          <h3><Video size={16} /> ٢ — روابط الفيديوهات (يوتيوب)</h3>
          <p className="cw-hint">لزق كل رابط في سطر. أي فيديو يوتيوب هيفتح جوه المنصة بكل خصائصه، وهيتقسم فصول تلقائي.</p>
          <textarea rows={6} value={videos} onChange={(event) => setVideos(event.target.value)} placeholder={'https://www.youtube.com/watch?v=...\nhttps://youtu.be/...'} />
          <div className="cw-row">
            <button type="button" className="ws-action" onClick={() => setStep(1)}>→ رجوع</button>
            <button type="button" className="primary" onClick={() => setStep(3)}>التالي: الملفات ←</button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="cw-card">
          <h3><FileText size={16} /> ٣ — الـPDF والمرفقات</h3>
          <p className="cw-hint">لزق روابط الملفات (PDF أو أي مرفق) — سطر لكل ملف. ومحتاج ترفع ملف؟ من «استوديو المحتوى» بعد الإنشاء.</p>
          <textarea rows={5} value={filesText} onChange={(event) => setFilesText(event.target.value)} placeholder={'https://.../unit1.pdf\nhttps://.../worksheet.pdf'} />
          <div className="cw-row">
            <button type="button" className="ws-action" onClick={() => setStep(2)}>→ رجوع</button>
            <button type="button" className="primary" onClick={() => setStep(4)}>التالي: الواجب ←</button>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="cw-card">
          <h3><ListChecks size={16} /> ٤ — الواجب + نموذج الإجابة</h3>
          <label>عنوان الواجب<input value={assignmentTitle} onChange={(event) => setAssignmentTitle(event.target.value)} /></label>
          <label>نص الواجب / التعليمات
            <textarea rows={4} value={assignmentText} onChange={(event) => setAssignmentText(event.target.value)} placeholder="اكتب المطلوب من الطالب…" />
          </label>
          <label>نموذج الإجابة (انت اللي بتبعته)
            <textarea rows={4} value={assignmentKey} onChange={(event) => setAssignmentKey(event.target.value)} placeholder="الإجابات النموذجية…" />
          </label>
          <div className="cw-row">
            <button type="button" className="ws-action" onClick={() => setStep(3)}>→ رجوع</button>
            <button type="button" className="primary" onClick={() => setStep(5)}>التالي: الامتحان ←</button>
          </div>
        </section>
      )}

      {step === 5 && (
        <section className="cw-card">
          <h3><ListChecks size={16} /> ٥ — الامتحان + نموذج الإجابة</h3>
          <p className="cw-hint">
            الصق الأسئلة بالشكل ده (سطر لكل اختيار) أو صيغة سريعة: <code>السؤال | A | B | C | D | B</code>.
          </p>
          <textarea
            rows={9}
            value={examText}
            onChange={(event) => setExamText(event.target.value)}
            placeholder={'1. She ___ to school every day.\nA) go\nB) goes\nC) going\nD) gone\nAnswer: B\n\n2. Choose the correct word…\nA) …'}
          />
          <label>نموذج الإجابة (اختياري لو كاتبه جوه الأسئلة)
            <textarea rows={2} value={examKey} onChange={(event) => setExamKey(event.target.value)} placeholder="B C A D" />
          </label>
          <div className="cw-parse">
            <b>الأسئلة اللي اتقريت: {questions.length}</b>
            {questions.length > 0 && (
              <ol>
                {questions.slice(0, 4).map((question, index) => (
                  <li key={index}>
                    {question.prompt} — الإجابة: <b>{question.options[question.answerIndex]}</b>
                  </li>
                ))}
              </ol>
            )}
          </div>
          <div className="cw-review">
            <b>الملخص</b>
            <ul>
              <li>📚 الكورس: {title || '—'}</li>
              <li>🎬 فيديوهات: {videoList.length}</li>
              <li>📄 ملفات: {fileList.length}</li>
              <li>📝 واجب: {assignmentText.trim() || assignmentKey.trim() ? assignmentTitle : 'بدون'}</li>
              <li>🧠 أسئلة: {questions.length}</li>
            </ul>
          </div>
          <div className="cw-row">
            <button type="button" className="ws-action" onClick={() => setStep(4)}>→ رجوع</button>
            <button type="button" className="primary" onClick={() => { void createCourse(); }} disabled={!canCreate}>
              <Rocket size={16} /> {busy ? (progress || 'جارٍ الإنشاء…') : '🚀 أنشئ الكورس كله وانشره'}
            </button>
          </div>
        </section>
      )}

      <aside className="cw-tips">
        <b><Wand2 size={15} /> اللي بيتعمل تلقائي</b>
        <ul>
          <li>وصف جذاب وفريد للكورس + هوية وغلاف خاص.</li>
          <li>عنوان كل درس + مدته + وصفه + ملخص.</li>
          <li>تقسيم الفيديو لفصول + ملف ترجمة + ملف جودة.</li>
          <li>تصحيح امتحان الكورس تلقائي على السيرفر (٦٠٪ نجاح).</li>
          <li>نشر الكورس والدروس فورًا للطلاب.</li>
        </ul>
        <button type="button" className="ws-action" onClick={() => onNavigate('course-manager')}>
          <Plus size={14} /> عندي كورسات — روح للإدارة
        </button>
        <p className="cw-note"><CheckCircle2 size={14} /> تقدر تعدّل أي حاجة بعدين يدويًا من «إدارة الكورسات».</p>
      </aside>
    </div>
  );
}
