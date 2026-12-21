/**
 * ملخصات الدروس 📄 — الطالب يختار صفه والترم والدرس، ويطلع له ملخص منسّق
 * (قاعدة · صيغ · أمثلة · أخطاء · كلمات مفتاحية · أسئلة يسألها لنفسه)،
 * ويقدر يحمّله **صورة PNG** جاهزة أو يطبعه/يحفظه PDF، أو يطلب من الذكاء
 * الاصطناعي يزوّد شرح على نفس الدرس.
 */
import { useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Bot, Copy, Download, Loader2, Printer, Sparkles } from 'lucide-react';
import { CURRICULUM, gradeOf, lessonAiPrompt, lessonsByTerm, summariseLesson } from '../lib/curriculum';
import { downloadSummaryImage, summariseToImage } from '../lib/lessonSummaryCard';

type Props = {
  grade?: string | null;
  supabase?: SupabaseClient | null;
  onMessage?: (message: string) => void;
  onError?: (message: string) => void;
  /** فتح بنك الامتحانات — الأسئلة والاختبارات مكانها هناك مش في الملخص. */
  onOpenExamBank?: () => void;
};

const TERMS = [
  { id: 0, label: 'الترمين' },
  { id: 1, label: 'الترم الأول' },
  { id: 2, label: 'الترم الثاني' },
];

export default function AcademyLessonSummaries({ grade = '', supabase = null, onMessage, onError, onOpenExamBank }: Props) {
  const [gradeKey, setGradeKey] = useState(() => gradeOf(grade)?.key || CURRICULUM[0].key);
  const [term, setTerm] = useState(0);
  const [lessonId, setLessonId] = useState('');
  const [image, setImage] = useState('');
  const [aiNote, setAiNote] = useState('');
  const [busy, setBusy] = useState(false);

  const currentGrade = gradeOf(gradeKey) || CURRICULUM[0];
  const lessons = useMemo(() => lessonsByTerm(currentGrade.key, term), [currentGrade.key, term]);
  const lesson = useMemo(() => {
    const found = currentGrade.lessons.find((row) => row.id === lessonId);
    return found || lessons[0] || currentGrade.lessons[0];
  }, [currentGrade, lessonId, lessons]);

  const summary = useMemo(() => summariseLesson(lesson, `${currentGrade.short} · ${(lesson.term || 1) === 2 ? 'الترم الثاني' : 'الترم الأول'}`, currentGrade.key), [lesson, currentGrade]);

  useEffect(() => {
    if (!lessons.length) return;
    if (!lessons.some((row) => row.id === lessonId)) setLessonId(lessons[0].id);
  }, [lessons, lessonId]);

  useEffect(() => {
    // بنجهّز الصورة تلقائيًا عشان الطالب يشوفها قبل ما يحمّلها
    const timer = window.setTimeout(() => {
      const card = summariseToImage(summary);
      setImage(card?.dataUrl || '');
    }, 60);
    return () => window.clearTimeout(timer);
  }, [summary]);

  function saveImage() {
    if (downloadSummaryImage(summary)) {
      onMessage?.('اتحمّلت صورة الملخص على جهازك 📥');
    } else {
      onError?.('متصفحك مش سامح بتحميل الصورة — جرّب الطباعة.');
    }
  }

  async function copySummary() {
    const text = [
      `${summary.title} (${summary.subtitle}) — ${summary.gradeLabel}`,
      '',
      summary.rule,
      '',
      'قوانين الجرامر:',
      ...summary.laws.map((line) => `⚖️ ${line}`),
      '',
      'الصيغة:',
      ...summary.forms.map((line) => `• ${line}`),
      '',
      'أمثلة:',
      ...summary.examples.map((example) => `• ${example.en} — ${example.ar}`),
      '',
      'أخطاء شائعة:',
      ...summary.mistakes.map((line) => `⚠️ ${line}`),
      '',
      `كلمات مفتاحية: ${summary.keywords.join(', ')}`,
      ...(summary.vocab?.length ? ['', 'كلمات الدرس:', ...summary.vocab.map((word) => `• ${word.en} — ${word.ar}`)] : []),
      ...(summary.phrases?.length ? ['', 'عبارات تنفع في المواقف:', ...summary.phrases.map((phrase) => `• ${phrase.en} — ${phrase.ar}`)] : []),
      '',
      'الكلمات الدالّة:',
      summary.signalWords.map((word) => `🧭 ${word}`),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      onMessage?.('الملخص اتنسخ — تقدر تلزقه في أي مكان.');
    } catch {
      onError?.('المتصفح رفض النسخ.');
    }
  }

  async function askAiDeeper() {
    if (!supabase) {
      onError?.('التوسيع بالذكاء الاصطناعي محتاج تكون داخل بحساب.');
      return;
    }
    setBusy(true);
    setAiNote('بنطلب شرح أعمق من العبادي بوت…');
    try {
      const prompt = lessonAiPrompt(lesson, currentGrade.short, 'اشرح الدرس أعمق وأوضح للطالب المصري بالترتيب ده: ١) الفكرة الرئيسية في سطرين ٢) قوانين الجرامر نقطة-نقطة (المفرد بياخد إيه والجمع بياخد إيه والنفي بـ إيه) ٣) الكلمات الدالّة ومعنى كل كلمة وإمتى بتستخدمها ٤) أمثلة: جملة مثبتة + منفية + سؤال ٥) الأخطاء الشائعة اللي بيقع فيها الطالب ٦) خدعة الامتحان. من غير أسئلة اختبر نفسك — الامتحانات مكانها بنك الأسئلة في المنصة.');
      const response = await supabase.functions.invoke('academy-ai-chat', {
        body: { agentId: 'student', grade: currentGrade.short, message: prompt },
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
      setAiNote(answer || 'العبادي بوت مش متاح دلوقتي — الملخص المحلي فوق كفاية للمذاكرة.');
      if (answer) onMessage?.('العبادي بوت زوّد شرح أعمق.');
    } catch (error) {
      setAiNote(error instanceof Error ? error.message : 'تعذر الاتصال بالعبادي بوت.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="lesson-summaries" dir="rtl">
      <header className="ls-hero">
        <div>
          <span className="eyebrow">LESSON SUMMARIES · READY TO SAVE</span>
          <h2>ملخصات الدروس 📄</h2>
          <p>اختار صفك والترم والدرس — يطلع لك ملخص أعمق فيه القاعدة وقوانينها والكلمات الدالّة والصيغ والأمثلة والأخطاء الشائعة، وصورة الدرس جاهزة للتحميل بجودة عالية. والعبارات واختبر نفسك، وتقدر تحمّله صورة فيها كل حاجة أو تطبعه. 🖼️</p>
        </div>
        <div className="ls-hero-badge">
          <b>{CURRICULUM.reduce((total, row) => total + row.lessons.length, 0)}</b>
          <small>درس ملخّص</small>
        </div>
      </header>

      <div className="ls-pickers">
        <div className="ls-row">
          {CURRICULUM.map((row) => (
            <button type="button" key={row.key} className={'ls-grade' + (currentGrade.key === row.key ? ' active' : '')} onClick={() => setGradeKey(row.key)}>
              <span>{row.emoji}</span>{row.short}
            </button>
          ))}
        </div>
        <div className="ls-row ls-terms">
          {TERMS.map((row) => (
            <button type="button" key={row.id} className={'ls-term' + (term === row.id ? ' active' : '')} onClick={() => setTerm(row.id)}>
              {row.label}
              <em>{lessonsByTerm(currentGrade.key, row.id).length}</em>
            </button>
          ))}
        </div>
        <div className="ls-lessons">
          {lessons.map((row) => (
            <button type="button" key={row.id} className={'ls-lesson' + (lesson.id === row.id ? ' active' : '')} onClick={() => setLessonId(row.id)}>
              <b>{row.ar}</b>
              <small dir="ltr">{row.en}</small>
              <em>{(row.term || 1) === 2 ? 'ترم ٢' : 'ترم ١'}</em>
            </button>
          ))}
        </div>
      </div>

      <div className="ls-actions">
        <button type="button" className="primary" onClick={saveImage}>
          <Download size={16} /> 🖼️ حمّل الملخص صورة
        </button>
        <button type="button" className="secondary" onClick={() => window.print()}>
          <Printer size={16} /> 🖨️ طباعة / PDF
        </button>
        <button type="button" className="secondary" onClick={() => { void copySummary(); }}>
          <Copy size={16} /> 📋 نسخ الملخص
        </button>
        <button type="button" className="secondary" onClick={() => { void askAiDeeper(); }} disabled={busy}>
          {busy ? <Loader2 size={16} className="img2text-spin" /> : <Bot size={16} />} 🤖 شرح أعمق بالذكاء الاصطناعي
        </button>
      </div>
      {aiNote && <p className="ls-ai-note"><Sparkles size={15} /> {aiNote}</p>}

      <div className="ls-body">
        <article className="ls-card">
          <header>
            <div>
              <span className="eyebrow">{summary.gradeLabel}</span>
              <h3>{summary.title}</h3>
              <p dir="ltr">{summary.subtitle}</p>
            </div>
            <span className="ls-chip">{(lesson.term || 1) === 2 ? 'الترم الثاني' : 'الترم الأول'}</span>
          </header>

          <p className="ls-rule">{summary.rule}</p>

          <section className="ls-ask">
            <b>⚖️ قوانين الجرامر</b>
            <ul>{summary.laws.map((law) => <li key={law}>{law}</li>)}</ul>
          </section>

          <section className="ls-keywords">
            <b>🧭 الكلمات الدالّة</b>
            <div>{summary.signalWords.map((word) => <span key={word}>{word}</span>)}</div>
          </section>

          <div className="ls-split">
            <section>
              <b>🧩 الصيغة</b>
              <ul>{summary.forms.map((line) => <li key={line} dir="auto">{line}</li>)}</ul>
            </section>
            <section>
              <b>⚠️ أخطاء شائعة</b>
              <ul>{summary.mistakes.map((line) => <li key={line}>{line}</li>)}</ul>
            </section>
          </div>

          <section className="ls-examples">
            <b>💡 أمثلة</b>
            <ul>
              {summary.examples.map((example) => (
                <li key={example.en}>
                  <span dir="ltr">{example.en}</span>
                  <small>{example.ar}</small>
                </li>
              ))}
            </ul>
          </section>

          <section className="ls-keywords">
            <b>🔑 كلمات بتتحفظ للذكاء الاصطناعي</b>
            <div>{summary.keywords.map((keyword) => <span key={keyword} dir="ltr">{keyword}</span>)}</div>
          </section>

          <section className="ls-ask">
            <b>🧠 اسأل نفسك</b>
            <ol>{summary.askYourself.map((question) => <li key={question}>{question}</li>)}</ol>
          </section>

          {summary.vocab?.length ? (
            <section className="ls-examples">
              <b>📚 كلمات الدرس المهمة</b>
              <ul>
                {summary.vocab.map((word) => (
                  <li key={word.en}>
                    <span dir="ltr">{word.en}</span>
                    <small>{word.ar}</small>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {summary.phrases?.length ? (
            <section className="ls-examples">
              <b>🗨️ عبارات تنفع في المواقف</b>
              <ul>
                {summary.phrases.map((phrase) => (
                  <li key={phrase.en}>
                    <span dir="ltr">{phrase.en}</span>
                    <small>{phrase.ar}</small>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="ls-exam-bank">
            <b>🎯 جاهز تمتحن نفسك؟</b>
            <p>الأسئلة والاختبارات كلها في بنك الامتحانات — أسئلة متدرّجة بتصحيح فوري ونتائج بتتحفظ في تقدّمك.</p>
            {onOpenExamBank ? (
              <button type="button" className="primary" onClick={onOpenExamBank}>روح بنك الامتحانات</button>
            ) : null}
          </section>
        </article>

        <aside className="ls-preview">
          <b>معاينة الصورة</b>
          {image ? <img src={image} alt={`ملخص ${summary.title}`} loading="lazy" /> : <div className="ls-preview-empty">بنجهّز الصورة…</div>}
          <small>الصورة بتنزل بجودة عالية (2160px) — صورة الدرس كاملة: قوانين وكلمات دالة وأمثلة، جاهزة للواتساب أو الطباعة.</small>
        </aside>
      </div>
    </section>
  );
}
