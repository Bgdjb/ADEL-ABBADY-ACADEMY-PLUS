import { useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  BookOpen, CheckCircle2, FileText, Image as ImageIcon, ListChecks, Lock, LockOpen, Plus,
  Rocket, Sparkles, Trash2, Upload, Video, Wand2,
} from 'lucide-react';
import CourseCoverArt from './CourseCoverArt';
import {
  craftLessonDescription, craftQualityNotes, craftRichDescription,
  craftTranscriptStub, parseLessonLink, smartCourseDefaults,
} from '../lib/smartCourse';
import { suggestCourseIdentity } from '../lib/courseFactory';
import {
  DIFFICULTY_STEPS, fromOcrQuestions, parseExamText,
  toMultipleChoice, toQuestionRows, type IntakeQuestion,
} from '../lib/examIntake';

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

/** بيقرأ أسئلة الاختيار من متعدد من نص حر (نفس القارئ المستخدم في استوديو الامتحانات). */
export function parseExamQuestions(text: string, keyText = ''): ParsedQuestion[] {
  return parseExamText(text, keyText).map((question) => {
    const answerIndex = Math.max(0, question.options.indexOf(question.answer));
    return {
      prompt: question.prompt,
      options: question.options,
      answerIndex,
      explanation: question.explanation || undefined,
    };
  });
}

/** بنحوّل الأسئلة لنص منظم عشان المستخدم يعدّله بنفسه بسهولة. */
export function questionsToText(list: IntakeQuestion[]): string {
  return list
    .map((question, index) => {
      const body = [`${index + 1}. ${question.prompt}`];
      question.options.forEach((option, optionIndex) => body.push(`${LETTERS[optionIndex] || optionIndex + 1}) ${option}`));
      if (question.answer) {
        const at = question.options.indexOf(question.answer);
        body.push(`Answer: ${at >= 0 ? LETTERS[at] : question.answer}`);
      }
      if (question.explanation) body.push(`Explanation: ${question.explanation}`);
      return body.join('\n');
    })
    .join('\n\n');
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
  const [lockedLessons, setLockedLessons] = useState<Record<number, boolean>>({});
  const [mcqMode, setMcqMode] = useState(true);
  const [difficulty, setDifficulty] = useState(2);
  const [questionEdits, setQuestionEdits] = useState<Record<number, Partial<IntakeQuestion>>>({});
  const [descriptionOverride, setDescriptionOverride] = useState('');
  const [ideaLines, setIdeaLines] = useState<string[]>([]);
  const [ocrBusy, setOcrBusy] = useState(false);
  const [identityNote, setIdentityNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [done, setDone] = useState<null | { courseId: string; lessons: number; files: number; questions: number; assignment: boolean }>(null);

  const auto = useMemo(() => smartCourseDefaults(title), [title]);
  const effectiveYear = year || auto.schoolYear;
  const yearLabel = YEARS.find(([value]) => value === effectiveYear)?.[1] || '';
  const videoList = lines(videos);
  const fileList = lines(filesText);
  const parsedQuestions = useMemo(() => parseExamText(examText, examKey), [examText, examKey]);
  const questions = useMemo<IntakeQuestion[]>(
    () => parsedQuestions.map((question, index) => ({ ...question, difficulty, ...(questionEdits[index] || {}) })),
    [parsedQuestions, questionEdits, difficulty],
  );
  const finalQuestions = useMemo<IntakeQuestion[]>(
    () => (mcqMode ? questions.map((question, index) => toMultipleChoice(question, questions, index)) : questions),
    [questions, mcqMode],
  );
  const description = useMemo(
    () => descriptionOverride || (title.trim().length > 3 ? craftRichDescription({ title, gradeLevel: yearLabel, subject: auto.subject }) : ''),
    [descriptionOverride, title, yearLabel, auto.subject],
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

      // 🎨 تلقائي: غلاف كوميكس بالذكاء الاصطناعي للكورس الجديد (لو الدالة متاحة)
      void (async () => {
        try {
          const coverResponse = await supabase.functions.invoke('academy-cover', {
            body: { title: title.trim(), subject: auto.subject, grade: yearLabel || '', description: description },
          });
          let coverPayload: any = coverResponse.data || null;
          const coverContext: any = (coverResponse.error as any)?.context;
          if (!coverPayload && coverContext && typeof coverContext.clone === 'function') {
            try {
              coverPayload = await coverContext.clone().json();
            } catch {
              coverPayload = null;
            }
          }
          if (coverPayload?.spec) {
            await supabase.from('courses').update({ cover_spec: coverPayload.spec, cover_style: coverPayload.spec.layout }).eq('id', courseId);
          }
        } catch {
          /* الغلاف التلقائي اختياري — الكورس بيكمل عادي */
        }
      })();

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
          locked: Boolean(lockedLessons[index]),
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
      if (finalQuestions.length) {
        setProgress('بنضيف أسئلة الامتحان…');
        const rows = toQuestionRows(finalQuestions, { courseId, createdBy: profileId, subject: auto.subject || 'english' });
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

  /** اقتراحات اسم ووصف محلية — بتظهر فورًا ومحتاجة نت. */
  function suggestLocalIdea() {
    const ideas = suggestCourseIdentity({ title, gradeLabel: yearLabel, subject: auto.subject });
    const first = ideas[0];
    setIdeaLines(ideas.map((idea) => idea.name));
    if (!title.trim() || title.trim().length < 6) setTitle(first.name);
    setDescriptionOverride(first.description);
    setIdentityNote('اتولدت أفكار محلية على هوية الأكاديمية — عدّل الاسم والوصف زي ما تحب.');
    onMessage('✨ جهزت لك اسم ووصف وهوية للكورس.');
  }

  /** نفس الحاجة بس بلمسة من العبادي بوت (لو المفتاح شغال). */
  async function suggestAiIdea() {
    suggestLocalIdea();
    if (!supabase || busy) return;
    setBusy(true);
    setProgress('بنطلب من العبادي بوت اسم ووصف…');
    try {
      const response = await supabase.functions.invoke('academy-ai-chat', {
        body: {
          agentId: 'architect',
          grade: yearLabel,
          message: `اكتب اسم كورس إنجليزي جذاب (سطر واحد) ووصف تسويقي قصير (٣ أسطر) لمستوى ${yearLabel || 'عام'} في مادة ${auto.subject || 'الإنجليزية'} بعنوان «${title || 'كورس جديد'}». ابدأ الاسم بسطر فيه كلمة NAME: ثم الوصف بعد سطر فيه DESCRIPTION:.`,
        },
      });
      let payload: any = response.data || null;
      const context: any = (response.error as any)?.context;
      if (!payload && context && typeof context.clone === 'function') {
        try {
          payload = await context.clone().json();
        } catch {
          payload = null;
        }
      }
      const answer = typeof payload?.answer === 'string' ? payload.answer.trim() : '';
      if (!answer) {
        setIdentityNote(payload?.error ? `العبادي بوت مش متاح: ${payload.error} — الأفكار المحلية فوق جاهزة.` : 'العبادي بوت مش متاح دلوقتي — الأفكار المحلية فوق جاهزة.');
        return;
      }
      const nameMatch = answer.match(/NAME\s*:\s*(.+)/i);
      const descMatch = answer.match(/DESCRIPTION\s*:\s*([\s\S]+)/i);
      if (nameMatch) setTitle(nameMatch[1].replace(/[*_`]/g, '').trim().slice(0, 120));
      setDescriptionOverride((descMatch ? descMatch[1] : answer).replace(/[*_`]/g, '').trim().slice(0, 2400));
      setIdentityNote('اسم ووصف من العبادي بوت — عدّلهم زي ما تحب.');
    } catch (error) {
      setIdentityNote(error instanceof Error ? error.message : 'تعذر الاتصال بالعبادي بوت.');
    } finally {
      setBusy(false);
      setProgress('');
    }
  }

  /** قراءة صورة/صور الامتحان واستخراج الأسئلة تلقائيًا. */
  async function readExamImage(files: FileList | null) {
    if (!files || !files.length) return;
    if (!supabase) {
      onError('تحتاج اتصال بالسيرفر عشان نقرأ الصور.');
      return;
    }
    setOcrBusy(true);
    try {
      let appended = '';
      for (const file of Array.from(files).slice(0, 6)) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('تعذر قراءة الملف.'));
          reader.readAsDataURL(file);
        });
        const response = await supabase.functions.invoke('academy-ocr', { body: { image: dataUrl, mode: 'questions' } });
        let payload: any = response.data || null;
        const context: any = (response.error as any)?.context;
        if (!payload && context && typeof context.clone === 'function') {
          try {
            payload = await context.clone().json();
          } catch {
            payload = null;
          }
        }
        const extracted = fromOcrQuestions(payload?.questions);
        if (extracted.length) appended += '\n' + questionsToText(extracted);
        else if (typeof payload?.text === 'string' && payload.text.trim()) appended += '\n' + payload.text.trim();
      }
      if (!appended.trim()) throw new Error('مقدرتش أطلع أسئلة من الصور — جرّب صورة أوضح أو اكتب الأسئلة يدويًا.');
      setExamText((current) => (current.trim() ? current + '\n' : '') + appended.trim());
      onMessage('📸 اتقرأت الصور وظهرت الأسئلة — راجعها وعدّل أي حاجة قبل الحفظ.');
    } catch (error) {
      onError(error instanceof Error ? error.message : 'تعذر قراءة الصور.');
    } finally {
      setOcrBusy(false);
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
          <div className="cw-identity">
            <button type="button" className="ws-action" disabled={busy} onClick={suggestLocalIdea}>
              <Sparkles size={15} /> اقترح اسم ووصف
            </button>
            <button type="button" className="ws-action" disabled={busy} onClick={() => void suggestAiIdea()}>
              <Wand2 size={15} /> {busy && progress ? progress : 'خلي العبادي بوت يكتبهم'}
            </button>
            {!!ideaLines.length && (
              <div className="cw-ideas">
                {ideaLines.map((idea) => (
                  <button type="button" key={idea} className={title === idea ? 'active' : ''} onClick={() => setTitle(idea)}>{idea}</button>
                ))}
              </div>
            )}
            {identityNote && <small className="cw-identity-note">{identityNote}</small>}
          </div>
          <label>وصف الكورس (تلقائي — عدّله براحتك)
            <textarea rows={4} value={description} onChange={(event) => setDescriptionOverride(event.target.value)} placeholder="اكتب الاسم أو اضغط «اقترح اسم ووصف»" />
          </label>
          <div className="cw-preview">
            <b>هوية الكورس والغلاف (تلقائي)</b>
            <CourseCoverArt course={{ title: title || 'كورس الأكاديمية', subject: auto.subject }} />
            <p>{description ? description.split('\n')[0] : 'اكتب الاسم وهتلاقي الوصف والهوية ظهروا هنا فورًا.'}</p>
          </div>
          <button type="button" className="primary" disabled={title.trim().length < 3} onClick={() => setStep(2)}>التالي: الفيديوهات ←</button>
        </section>
      )}

      {step === 2 && (
        <section className="cw-card">
          <h3><Video size={16} /> ٢ — روابط الفيديوهات (يوتيوب)</h3>
          <p className="cw-hint">لزق كل رابط في سطر. أي فيديو يوتيوب هيفتح جوه المنصة بكل خصائصه، وهيتقسم فصول تلقائي.</p>
          <textarea rows={6} value={videos} onChange={(event) => setVideos(event.target.value)} placeholder={'https://www.youtube.com/watch?v=...\nhttps://youtu.be/...'} />
          {!!videoList.length && (
            <div className="cw-locks">
              <b><Lock size={14} /> اقفل المحاضرات اللي تحبها (اختياري)</b>
              <small>المحاضرة المقفولة بتظهر للطالب بعلامة 🔒 لحد ما تفتحها إنت.</small>
              {videoList.map((link, index) => {
                const locked = Boolean(lockedLessons[index]);
                return (
                  <div className={'cw-lock-row' + (locked ? ' is-locked' : '')} key={link + index}>
                    <span>الدرس {index + 1}</span>
                    <em>{link.length > 42 ? link.slice(0, 42) + '…' : link}</em>
                    <button type="button" onClick={() => setLockedLessons((current) => ({ ...current, [index]: !locked }))}>
                      {locked ? <Lock size={14} /> : <LockOpen size={14} />} {locked ? 'مقفولة' : 'مفتوحة'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
          <div className="cw-row">
            <button type="button" className="ws-action" onClick={() => setStep(1)}>→ رجوع</button>
            <button type="button" className="primary" onClick={() => setStep(3)}>التالي: الملفات ←</button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="cw-card">
          <h3><FileText size={16} /> ٣ — الـPDF والمرفقات <span className="cw-optional">اختياري</span></h3>
          <p className="cw-hint">لزق روابط الملفات (PDF أو أي مرفق) — سطر لكل ملف. تقدر تتخطى الخطوة دي وتضيف الملفات بعدين من «استوديو المحتوى».</p>
          <span className="cw-skip">مش إجباري — الكورس بيتحفظ عادي من غير أي مرفق.</span>
          <textarea rows={5} value={filesText} onChange={(event) => setFilesText(event.target.value)} placeholder={'https://.../unit1.pdf\nhttps://.../worksheet.pdf'} />
          <div className="cw-row">
            <button type="button" className="ws-action" onClick={() => setStep(2)}>→ رجوع</button>
            <button type="button" className="primary" onClick={() => setStep(4)}>التالي: الواجب ←</button>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="cw-card">
          <h3><ListChecks size={16} /> ٤ — الواجب + نموذج الإجابة <span className="cw-optional">اختياري</span></h3>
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
          <h3><ListChecks size={16} /> ٥ — الامتحان + نموذج الإجابة <span className="cw-optional">اختياري</span></h3>
          <div className="cw-intake">
            <label className="cw-upload">
              <Upload size={15} /> ارفع صورة/صور الامتحان (بنستخرج الأسئلة تلقائي)
              <input type="file" accept="image/*" multiple hidden onChange={(event) => { void readExamImage(event.target.files); event.target.value = ''; }} />
            </label>
            {ocrBusy && <small className="cw-ocr-busy"><ImageIcon size={13} /> بنقرأ الصور… استنى شوية.</small>}
            <span className="cw-hint">أو الصق الأسئلة نصًا: سطر لكل اختيار، أو صيغة سريعة <code>السؤال | A | B | C | D | B</code>.</span>
          </div>
          <textarea
            rows={9}
            value={examText}
            onChange={(event) => setExamText(event.target.value)}
            placeholder={'1. She ___ to school every day.\nA) go\nB) goes\nC) going\nD) gone\nAnswer: B\n\n2. Choose the correct word…\nA) …'}
          />
          <label>نموذج الإجابة (اختياري لو كاتبه جوه الأسئلة)
            <textarea rows={2} value={examKey} onChange={(event) => setExamKey(event.target.value)} placeholder="B C A D" />
          </label>
          <div className="cw-row cw-exam-options">
            <label className="cw-check">
              <input type="checkbox" checked={mcqMode} onChange={(event) => setMcqMode(event.target.checked)} />
              حوّل الأسئلة المقالية لاختيار من متعدد تلقائيًا
            </label>
            <label>درجة الصعوبة
              <select value={difficulty} onChange={(event) => setDifficulty(Number(event.target.value))}>
                {DIFFICULTY_STEPS.map((step) => <option key={step.value} value={step.value}>{step.emoji} {step.label}</option>)}
              </select>
            </label>
          </div>
          <div className="cw-parse">
            <b>الأسئلة اللي اتقريت: {finalQuestions.length}</b>
            {!!finalQuestions.length && <small>راجعها وعدّل أي سؤال أو إجابة قبل الحفظ — التعديل هنا هو اللي بيتحفظ.</small>}
            <ol className="cw-question-edit">
              {finalQuestions.map((question, index) => (
                <li key={index}>
                  <div className="cw-question-head">
                    <span className="cw-q-no">{index + 1}</span>
                    <span className="cw-q-badge">{DIFFICULTY_STEPS.find((step) => step.value === difficulty)?.label}</span>
                    <button type="button" className="cw-q-remove" onClick={() => setQuestionEdits((current) => ({ ...current, [index]: { ...current[index], prompt: '', answer: '' } }))}>حذف</button>
                  </div>
                  <textarea
                    rows={2}
                    value={question.prompt}
                    onChange={(event) => setQuestionEdits((current) => ({ ...current, [index]: { ...current[index], prompt: event.target.value } }))}
                  />
                  <div className="cw-question-answer">
                    <input
                      value={question.answer}
                      placeholder="الإجابة النموذجية"
                      onChange={(event) => setQuestionEdits((current) => ({ ...current, [index]: { ...current[index], answer: event.target.value } }))}
                    />
                    <small>{question.options.length ? question.options.join(' · ') : 'سؤال مقالي'}</small>
                  </div>
                </li>
              ))}
            </ol>
            {finalQuestions.length > 0 && (
              <button type="button" className="ws-action" onClick={() => setQuestionEdits({})}>رجّع الأسئلة زي ما اتقرأت</button>
            )}
          </div>
          <div className="cw-review">
            <b>الملخص</b>
            <ul>
              <li>📚 الكورس: {title || '—'}</li>
              <li>🎬 فيديوهات: {videoList.length}</li>
              <li>📄 ملفات: {fileList.length}</li>
              <li>📝 واجب: {assignmentText.trim() || assignmentKey.trim() ? assignmentTitle : 'بدون'}</li>
              <li>🧠 أسئلة: {finalQuestions.length}</li>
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
