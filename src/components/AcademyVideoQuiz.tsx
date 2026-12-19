/**
 * AcademyVideoQuiz 🎬🧠 — «الذكاء الاصطناعي يقرا الفيديو ويطلّع منه أسئلة».
 *
 * المستر بيلزق لينك الفيديو، النظام بيسحب الترجمة وبيولّد أسئلة اختيار من
 * متعدد، وبعدها الأسئلة بتدخل نفس شاشة المراجعة اللي بيدوس فيها
 * «أأكد» — ومفيش حاجة بتتنشر قبل كده.
 */
import { useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Loader2, Wand2 } from 'lucide-react';
import AcademyQuestionIntake, { type ExtractedQuestion } from './AcademyQuestionIntake';
import { questionsFromVideo } from '../lib/videoQuiz';

type Props = {
  supabase: SupabaseClient | null;
  onConfirm: (questions: ExtractedQuestion[]) => Promise<boolean | void> | boolean | void;
  onMessage?: (message: string) => void;
  onError?: (message: string) => void;
  /** لينك الفيديو اللي متسجل في الدرس (لو موجود). */
  defaultVideoUrl?: string;
  confirmLabel?: string;
  hint?: string;
};

export default function AcademyVideoQuiz({ supabase, onConfirm, onMessage, onError, defaultVideoUrl, confirmLabel, hint }: Props) {
  const [url, setUrl] = useState(String(defaultVideoUrl || ''));
  const [count, setCount] = useState(8);
  const [busy, setBusy] = useState(false);
  const [seed, setSeed] = useState<ExtractedQuestion[]>([]);
  const [seedKey, setSeedKey] = useState(0);
  const [title, setTitle] = useState('');

  async function generate() {
    if (busy) return;
    setBusy(true);
    try {
      const result = await questionsFromVideo(supabase, { videoUrl: url, count });
      setTitle(result.title);
      setSeed(result.questions);
      setSeedKey((value) => value + 1);
      onMessage?.(result.notice);
    } catch (error) {
      onError?.((error as Error).message || 'مقدرناش نولّد أسئلة من الفيديو ده.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="video-quiz" dir="rtl">
      <div className="video-quiz-head">
        <b><Wand2 size={17} /> ذكاء اصطناعي يقرا الفيديو ويطلّع أسئلة</b>
        <small>حط لينك يوتيوب — هنقرا الترجمة ونحوّلها أسئلة واجب أو امتحان، وأنت تراجع وتأكد.</small>
      </div>
      <div className="video-quiz-row">
        <label className="video-quiz-url">
          لينك الفيديو
          <input dir="ltr" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://youtu.be/..." />
        </label>
        <label className="video-quiz-count">
          عدد الأسئلة
          <select value={count} onChange={(event) => setCount(Number(event.target.value))}>
            {[5, 8, 10, 12, 15].map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <button type="button" className="primary" onClick={() => { void generate(); }} disabled={busy || !url.trim()}>
          {busy ? <><Loader2 size={16} className="spin" /> بنقرا الفيديو…</> : '🎬 ولّد الأسئلة من الفيديو'}
        </button>
      </div>
      {title && <p className="video-quiz-title">الفيديو: <b>{title}</b></p>}

      {seed.length > 0 && (
        <AcademyQuestionIntake
          supabase={supabase}
          onMessage={onMessage}
          onError={onError}
          seed={seed}
          seedKey={seedKey}
          showUpload={false}
          confirmLabel={confirmLabel || '✅ أأكد الأسئلة وأنشرها'}
          hint={hint || 'الأسئلة دي طلعت من كلام الفيديو — عدّل زي ما تحب، والنشر بعد التأكيد.'}
          onConfirm={onConfirm}
        />
      )}
    </section>
  );
}
