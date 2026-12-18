/**
 * ⏱️ تحدي الدقيقة — ٦٠ ثانية، كلمات إنجليزي ومعناها، نقاط وسلسلة نجاحات.
 * بيتولّد من قاموس الأكاديمية نفسه + بيحفظ أعلى نتيجة على الجهاز (وأونلاين لو متاح).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { dictionaryWords } from '../data/academyDictionary';
import { addXp } from '../lib/studentXp';
import { speak } from '../lib/speech';

type Round = { prompt: string; answer: string; theme: string; options: string[] };

const SECONDS = 60;
const BEST_KEY = 'adel-minute-challenge-best-v1';

function shuffle<T>(list: T[], seed: number): T[] {
  let state = seed || 7;
  const random = () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildRounds(seed: number): Round[] {
  const pool = dictionaryWords.filter((word) => word.en.length >= 3 && word.ar.length >= 2);
  const picked = shuffle(pool, seed).slice(0, 120);
  return picked.map((word, index) => {
    const distractors = shuffle(pool, seed + index * 13)
      .filter((row) => row.ar !== word.ar)
      .slice(0, 3)
      .map((row) => row.ar);
    return {
      prompt: word.en,
      answer: word.ar,
      theme: word.theme,
      options: shuffle([word.ar, ...distractors], seed + index * 7),
    };
  }).filter((round) => round.options.length === 4);
}

export default function AcademyMinuteChallenge({ studentId, supabase, onError }: { studentId?: string | null; supabase?: SupabaseClient | null; onError?: (message: string) => void }) {
  const [status, setStatus] = useState<'idle' | 'playing' | 'done'>('idle');
  const [rounds, setRounds] = useState<Round[]>([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(SECONDS);
  const [best, setBest] = useState(0);
  const [feedback, setFeedback] = useState<'right' | 'wrong' | ''>('');
  const [cloudBest, setCloudBest] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(BEST_KEY);
      setBest(Number(raw) || 0);
    } catch { /* التخزين مقفول */ }
  }, []);

  useEffect(() => {
    let alive = true;
    async function loadCloud() {
      if (!supabase || !studentId) return;
      const { data } = await supabase.from('academy_minute_scores').select('best_score').eq('student_id', studentId).maybeSingle();
      if (alive && data) setCloudBest(Number(data.best_score) || 0);
    }
    void loadCloud();
    return () => { alive = false; };
  }, [supabase, studentId]);

  const stop = useCallback(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => () => stop(), [stop]);

  async function finish(finalScore: number, finalStreak: number) {
    stop();
    setStatus('done');
    const beaten = finalScore > best;
    if (beaten) {
      setBest(finalScore);
      try { localStorage.setItem(BEST_KEY, String(finalScore)); } catch { /* التخزين مقفول */ }
    }
    addXp(Math.max(2, Math.round(finalScore / 2)), 'bonus');
    if (supabase && studentId) {
      const top = Math.max(finalScore, cloudBest || 0);
      const { error } = await supabase.from('academy_minute_scores').upsert({
        student_id: studentId,
        best_score: top,
        best_streak: Math.max(finalStreak, 0),
        updated_at: new Date().toISOString(),
      }, { onConflict: 'student_id' });
      if (error) onError?.('النتيجة اتحفظت على جهازك — السحابة مش متاحة دلوقتي.');
      else setCloudBest(top);
    }
  }

  function start() {
    const fresh = buildRounds(Date.now() % 100000);
    if (!fresh.length) { onError?.('مفيش كلمات كفاية لبدء التحدي.'); return; }
    setRounds(fresh);
    setIndex(0);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setFeedback('');
    setTimeLeft(SECONDS);
    setStatus('playing');
    stop();
    timerRef.current = window.setInterval(() => {
      setTimeLeft((current) => {
        if (current <= 1) {
          stop();
          setStatus((state) => {
            if (state === 'playing') return 'done';
            return state;
          });
          return 0;
        }
        return current - 1;
      });
    }, 1000);
  }

  // لما الوقت يخلص بنسجل النتيجة (مرة واحدة)
  useEffect(() => {
    if (status === 'done') void finish(score, bestStreak);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  function answer(option: string) {
    if (status !== 'playing') return;
    const round = rounds[index];
    if (!round) return;
    const right = option === round.answer;
    if (right) {
      setScore((value) => value + 1 + Math.min(4, Math.floor(streak / 3)));
      setStreak((value) => {
        const next = value + 1;
        setBestStreak((top) => Math.max(top, next));
        return next;
      });
      setFeedback('right');
      speak(round.prompt);
    } else {
      setStreak(0);
      setFeedback('wrong');
    }
    window.setTimeout(() => {
      setFeedback('');
      setIndex((value) => (value + 1 < rounds.length ? value + 1 : 0));
    }, 320);
  }

  const round = rounds[index];
  const progress = useMemo(() => `${((SECONDS - timeLeft) / SECONDS) * 100}%`, [timeLeft]);

  return (
    <section className="minute-challenge" dir="rtl" aria-label="تحدي الدقيقة">
      <header className="mc-head">
        <div>
          <span className="eyebrow">60-SECOND CHALLENGE</span>
          <h3>⏱️ تحدي الدقيقة</h3>
          <p>٦٠ ثانية بس — اختار المعنى الصح، وكل ٣ إجابات صح على التوالي بتزود نقاطك.</p>
        </div>
        <div className="mc-stats">
          <span><b>{best}</b>أفضل نتيجة</span>
          {cloudBest !== null && <span><b>{cloudBest}</b>أونلاين</span>}
        </div>
      </header>

      {status === 'idle' && (
        <div className="mc-start">
          <p>جاهز؟ النتيجة بتتحسب على الجهاز وعلى حسابك لو مسجل.</p>
          <button type="button" className="primary" onClick={start}>▶️ ابدأ التحدي</button>
        </div>
      )}

      {status === 'playing' && round && (
        <div className="mc-play">
          <div className="mc-timer">
            <span style={{ width: progress }} />
            <b>{timeLeft} ثانية</b>
          </div>
          <div className="mc-scores">
            <span>⭐ {score}</span>
            <span>🔥 سلسلة {streak}</span>
            <span>🏅 أعلى سلسلة {bestStreak}</span>
          </div>
          <div className="mc-question">
            <span className="mc-theme">{round.theme}</span>
            <b dir="ltr">{round.prompt}</b>
            <button type="button" className="mc-say" onClick={() => speak(round.prompt)}>🔊 اسمعها</button>
          </div>
          <div className="mc-options">
            {round.options.map((option) => (
              <button
                type="button"
                key={option}
                className={feedback === 'right' && option === round.answer ? 'right' : ''}
                onClick={() => answer(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      )}

      {status === 'done' && (
        <div className="mc-result">
          <span className="mc-result-emoji">{score >= 12 ? '🏆' : score >= 6 ? '🎯' : '🌱'}</span>
          <b>{score} نقطة في ٦٠ ثانية</b>
          <p>أعلى سلسلة: {bestStreak} · أفضل نتيجة عندك: {best}</p>
          <button type="button" className="primary" onClick={start}>🔄 جرّب تاني</button>
        </div>
      )}
    </section>
  );
}
