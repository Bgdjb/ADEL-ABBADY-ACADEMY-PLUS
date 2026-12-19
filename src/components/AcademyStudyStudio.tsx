import { useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { BookOpenText, Bot, Copy, Download, Image as ImageIcon, Layers, ListChecks, Loader2, Printer, RefreshCw, Sparkles, WandSparkles } from 'lucide-react';
import {
  artToDataUrl,
  buildExplanation,
  buildQuestionSet,
  buildTopicArt,
  questionsToText,
  STUDY_LEVELS,
  STUDY_SCOPES,
  type Explanation,
  type StudyLevel,
  type StudyQuestion,
  type StudyScope,
} from '../lib/studyStudio';
import { CURRICULUM, findLesson, gradeOf, lessonText, lessonsByTerm } from '../lib/curriculum';

type Props = {
  supabase: SupabaseClient | null;
  role?: string;
  grade?: string;
  onMessage?: (message: string) => void;
  onError?: (message: string) => void;
};

const SAMPLE = `The present perfect tense connects the past with now. We form it with have or has and the past participle.
For example, she has finished her homework already. We use since with a point in time and for with a period of time.
Students often write have went instead of have gone. Use yet in negative sentences and questions.`;

export default function AcademyStudyStudio({ supabase, grade = '', onMessage, onError }: Props) {
  const [mode, setMode] = useState<'explain' | 'questions'>('explain');
  const [text, setText] = useState('');
  const [answerKey, setAnswerKey] = useState('');
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState<StudyLevel | 'ladder'>('ladder');
  const [scope, setScope] = useState<StudyScope>('all');
  const [count, setCount] = useState(10);
  const [seed, setSeed] = useState(0);
  const [explanation, setExplanation] = useState<Explanation | null>(null);
  const [questions, setQuestions] = useState<StudyQuestion[]>([]);
  const [artSeed, setArtSeed] = useState(0);
  const [busy, setBusy] = useState(false);
  const [aiNote, setAiNote] = useState('');
  const [showAnswers, setShowAnswers] = useState(false);
  const [currGrade, setCurrGrade] = useState(() => gradeOf(grade)?.key || CURRICULUM[0].key);
  const [currLesson, setCurrLesson] = useState('');
  const [currTerm, setCurrTerm] = useState(0);

  /** بيحمّل الدرس من منهج الوزارة جوه الاستوديو — من غير نسخ ولزق. */
  function loadLesson(gradeKey: string, lessonId: string) {
    const { grade: lessonGrade, lesson } = findLesson(gradeKey, lessonId);
    if (!lessonGrade || !lesson) return;
    setCurrGrade(lessonGrade.key);
    setCurrLesson(lesson.id);
    setTopic(`${lesson.ar} — ${lesson.en}`);
    setText(lessonText(lesson));
    setExplanation(null);
    setQuestions([]);
    setShowAnswers(false);
    setAiNote('');
    onMessage?.(`تم تحميل درس «${lesson.ar}» من منهج ${lessonGrade.short}.`);
  }

  const studyLessons = lessonsByTerm(currGrade, currTerm);

  const art = useMemo(() => {
    const points = explanation ? explanation.sections[0]?.points.slice(0, 3) || [] : [];
    return artToDataUrl(buildTopicArt({ topic: explanation?.title || topic || 'درس جديد', points, seed: artSeed }));
  }, [explanation, topic, artSeed]);

  function explain() {
    const source = text.trim();
    if (source.length < 40) {
      onError?.('اكتب شرح الدرس أو الصق النص الأول (٤٠ حرف على الأقل).');
      return;
    }
    setBusy(true);
    try {
      const next = buildExplanation({ text: source, title: topic.trim(), grade });
      setExplanation(next);
      setArtSeed((value) => value + 1);
      setAiNote('');
      onMessage?.('تم تجهيز الشرح المبسّط بالنقط والمواجهات.');
    } catch (error) {
      onError?.(error instanceof Error ? error.message : 'تعذر تجهيز الشرح.');
    } finally {
      setBusy(false);
    }
  }

  function generateQuestions(nextSeed = seed) {
    const source = text.trim();
    if (source.length < 40) {
      onError?.('محتاج نص المنهج أو الدرس الأول عشان نولّد أسئلة منه.');
      return;
    }
    setBusy(true);
    try {
      const list = buildQuestionSet({ text: source, answerKey, count, level, grade, scope, seed: nextSeed });
      if (!list.length) throw new Error('النص قصير أو مش فيه كلمات كفاية لتوليد أسئلة.');
      setQuestions(list);
      setSeed(nextSeed);
      setShowAnswers(false);
      onMessage?.(`تم توليد ${list.length} سؤال (${level === 'ladder' ? 'درجات متدرجة' : STUDY_LEVELS.find((item) => item.id === level)?.label}).`);
    } catch (error) {
      onError?.(error instanceof Error ? error.message : 'تعذر توليد الأسئلة.');
    } finally {
      setBusy(false);
    }
  }

  /** لمسة من العبادي بوت فوق الشرح المحلي — لو المفتاح شغال بس. */
  async function askAi() {
    if (!supabase) return;
    const source = text.trim();
    if (!source) {
      onError?.('اكتب الدرس الأول.');
      return;
    }
    setBusy(true);
    setAiNote('بنطلب من العبادي بوت يزوّد شرح أكتر…');
    try {
      const response = await supabase.functions.invoke('academy-ai-chat', {
        body: {
          agentId: 'student',
          grade,
          message: `اشرح الدرس ده ببساطة شديدة للطالب، في نقاط قصيرة، مع مثالين وقاعدة تقفل الفكرة:\n\n${source.slice(0, 3000)}`,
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
      if (answer) {
        setAiNote(answer);
        onMessage?.('العبادي بوت زوّد شرح إضافي.');
      } else {
        setAiNote(payload?.error ? `العبادي بوت مش متاح دلوقتي: ${payload.error}` : 'العبادي بوت مش متاح دلوقتي — الشرح المحلي تحت كفاية للمذاكرة.');
      }
    } catch (error) {
      setAiNote(error instanceof Error ? error.message : 'تعذر الاتصال بالعبادي بوت.');
    } finally {
      setBusy(false);
    }
  }

  async function copyQuestions() {
    try {
      await navigator.clipboard.writeText(questionsToText(questions));
      onMessage?.('تم نسخ الأسئلة.');
    } catch {
      onError?.('المتصفح رفض النسخ — جرّب الطباعة.');
    }
  }

  const answerLabel = (question: StudyQuestion) => STUDY_LEVELS.find((item) => item.id === question.level);

  return (
    <section className="study-studio" dir="rtl">
      <header className="study-hero">
        <div>
          <span className="eyebrow">LEARN · EXPLAIN · PRACTISE</span>
          <h2><WandSparkles size={22} /> استوديو الشرح والأسئلة</h2>
          <p>الصق درس/نص المنهج → شرح مبسّط بالنقط + مواجهات + صورة على هوية الأكاديمية، وأسئلة من ١ لـ ١٠٠ بخمس درجات صعوبة.</p>
        </div>
        <div className="study-hero-badge"><b>{count}</b><small>أقصى عدد أسئلة</small></div>
      </header>

      <div className="study-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={mode === 'explain'} className={mode === 'explain' ? 'active' : ''} onClick={() => setMode('explain')}>
          <BookOpenText size={16} /> شرح الكتاب
        </button>
        <button type="button" role="tab" aria-selected={mode === 'questions'} className={mode === 'questions' ? 'active' : ''} onClick={() => setMode('questions')}>
          <ListChecks size={16} /> توليد الأسئلة
        </button>
      </div>

      <section className="study-curriculum" aria-label="اختار الدرس من المنهج">
        <div className="study-curriculum-head">
          <b>📚 من منهج الوزارة</b>
          <small>اختار صفك، وبعدين الدرس — القاعدة والأمثلة والأخطاء هتتحمّل جوه الاستوديو على طول.</small>
        </div>
        <div className="study-curriculum-grades">
          {CURRICULUM.map((row) => (
            <button
              type="button"
              key={row.key}
              className={'study-grade' + (currGrade === row.key ? ' active' : '')}
              onClick={() => {
                setCurrGrade(row.key);
                setCurrLesson('');
              }}
            >
              <span>{row.emoji}</span>{row.short}
            </button>
          ))}
        </div>
        <div className="study-curriculum-terms">
          {[{ id: 0, label: 'الترمين' }, { id: 1, label: 'الترم الأول' }, { id: 2, label: 'الترم الثاني' }].map((term) => (
            <button
              type="button"
              key={term.id}
              className={'study-term' + (currTerm === term.id ? ' active' : '')}
              onClick={() => setCurrTerm(term.id)}
            >
              {term.label}
            </button>
          ))}
        </div>
        <div className="study-curriculum-lessons">
          {studyLessons.map((row) => (
            <button
              type="button"
              key={row.id}
              className={'study-lesson' + (currLesson === row.id ? ' active' : '')}
              onClick={() => loadLesson(currGrade, row.id)}
            >
              <b>{row.ar}</b>
              <small dir="ltr">{row.en}</small>
              <em className="study-term-badge">{(row.term || 1) === 2 ? 'ترم ٢' : 'ترم ١'}</em>
            </button>
          ))}
        </div>
      </section>

      <div className="study-input">
        <label>
          عنوان الدرس / القاعدة
          <input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="مثال: Present Perfect — الحاضر التام" />
        </label>
        <label className="wide">
          نص الدرس أو المنهج
          <textarea rows={7} value={text} onChange={(event) => setText(event.target.value)} placeholder="الصق شرح الكتاب أو ملخص المنهج هنا…" />
        </label>
        <div className="study-input-actions">
          <button type="button" className="secondary" onClick={() => { setText(SAMPLE); setTopic('Present Perfect'); }}>
            <Sparkles size={15} /> مثال جاهز
          </button>
          {mode === 'explain' ? (
            <button type="button" className="primary" onClick={explain} disabled={busy}>
              {busy ? <Loader2 size={16} className="img2text-spin" /> : <WandSparkles size={16} />} ولّد الشرح
            </button>
          ) : (
            <button type="button" className="primary" onClick={() => generateQuestions(seed)} disabled={busy}>
              {busy ? <Loader2 size={16} className="img2text-spin" /> : <ListChecks size={16} />} ولّد {count} سؤال
            </button>
          )}
        </div>
      </div>

      {mode === 'explain' && explanation && (
        <div className="study-explain">
          <div className="study-explain-main">
            <h3>{explanation.title}</h3>
            <p className="study-oneline">{explanation.oneLine}</p>
            {explanation.sections.map((section) => (
              <article key={section.title} className="study-card">
                <b><span aria-hidden="true">{section.emoji}</span> {section.title}</b>
                <ul>{section.points.map((point, index) => <li key={`${section.title}-${index}`}>{point}</li>)}</ul>
              </article>
            ))}
            <article className="study-card study-matchups">
              <b><span aria-hidden="true">⚔️</span> مواجهات — جربها بنفسك</b>
              <ul>{explanation.matchups.map((item, index) => <li key={`match-${index}`}>{item}</li>)}</ul>
            </article>
            <div className="study-explain-actions">
              <button type="button" className="secondary" onClick={() => void askAi()} disabled={busy}>
                <Bot size={15} /> زوّد شرح من العبادي بوت
              </button>
              <button type="button" className="secondary" onClick={() => setMode('questions')}>
                <ListChecks size={15} /> حوّلها أسئلة
              </button>
            </div>
            {aiNote && <p className="study-ai-note">{aiNote}</p>}
          </div>

          <aside className="study-art">
            <img src={art} alt={`صورة توضيحية: ${explanation.title}`} width={360} height={270} loading="lazy" />
            <div className="study-art-actions">
              <button type="button" onClick={() => setArtSeed((value) => value + 1)}><RefreshCw size={14} /> صورة تانية</button>
              <a href={art} download={`درس-${(explanation.title || 'academy').slice(0, 24)}.svg`}><Download size={14} /> تحميل</a>
            </div>
            <small><ImageIcon size={13} /> صورة مولّدة داخل المنصة بهوية الأكاديمية (فيروزي + ذهبي).</small>
          </aside>
        </div>
      )}

      {mode === 'questions' && (
        <>
          <div className="study-controls">
            <div className="study-levels">
              <button type="button" className={level === 'ladder' ? 'active' : ''} onClick={() => setLevel('ladder')}>🎯 متدرّج</button>
              {STUDY_LEVELS.map((item) => (
                <button type="button" key={item.id} className={level === item.id ? 'active' : ''} onClick={() => setLevel(item.id)} title={item.hint}>
                  {item.emoji} {item.label}
                </button>
              ))}
            </div>
            <label className="study-range">
              عدد الأسئلة: <b>{count}</b>
              <input type="range" min={1} max={100} value={count} onChange={(event) => setCount(Number(event.target.value))} />
            </label>
            <label className="study-scope">
              النطاق
              <select value={scope} onChange={(event) => setScope(event.target.value as StudyScope)}>
                {STUDY_SCOPES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
            </label>
            <label className="study-scope">
              مفتاح إجابات (اختياري)
              <input value={answerKey} onChange={(event) => setAnswerKey(event.target.value)} placeholder="إجابة لكل سطر" />
            </label>
          </div>

          <div className="study-input-actions">
            <button type="button" className="primary" onClick={() => generateQuestions(seed)} disabled={busy}>
              {busy ? <Loader2 size={16} className="img2text-spin" /> : <ListChecks size={16} />} ولّد الأسئلة
            </button>
            {!!questions.length && (
              <>
                <button type="button" className="secondary" onClick={() => generateQuestions(seed + 1)}>
                  <RefreshCw size={15} /> إعادة توليد جديدة
                </button>
                <button type="button" className="secondary" onClick={() => setShowAnswers((value) => !value)}>
                  {showAnswers ? 'إخفاء الإجابات' : 'إظهار الإجابات'}
                </button>
                <button type="button" className="secondary" onClick={() => void copyQuestions()}><Copy size={15} /> نسخ</button>
                <button type="button" className="secondary" onClick={() => window.print()}><Printer size={15} /> طباعة</button>
              </>
            )}
          </div>

          {!!questions.length && (
            <div className="study-questions">
              {questions.map((question, index) => (
                <article key={question.id} className={`study-question level-${question.level}`}>
                  <header>
                    <span className="study-q-index">{index + 1}</span>
                    <span className="study-q-level">{answerLabel(question)?.emoji} {answerLabel(question)?.label}</span>
                    <span className="study-q-type">{question.type === 'mcq' ? 'اختيار من متعدد' : question.type === 'rewrite' ? 'إعادة صياغة' : 'إجابة قصيرة'}</span>
                  </header>
                  <p>{question.prompt}</p>
                  {!!question.options.length && (
                    <ul className="study-q-options">
                      {question.options.map((option, optionIndex) => <li key={`${question.id}-${optionIndex}`}>{'ABCD'[optionIndex] || optionIndex + 1}. {option}</li>)}
                    </ul>
                  )}
                  {showAnswers && <div className="study-q-answer"><b>الإجابة:</b> {question.answer}<br /><small>{question.why}</small></div>}
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {mode === 'explain' && !explanation && (
        <div className="study-empty">
          <Layers size={26} />
          <b>ابدأ بدرس واحد</b>
          <p>الصق نص الدرس واضغط «ولّد الشرح» — هتلاقي خطوات بالنقط، أمثلة، أخطاء شائعة، ومواجهات، وصورة على هوية المنصة.</p>
        </div>
      )}
    </section>
  );
}
