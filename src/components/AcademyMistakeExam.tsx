/**
 * 🎯 امتحان أخطائي — كل سؤال غلطت فيه (في أي كورس) بيتحوّل لامتحان مخصوص ليك.
 * أسئلة الاختيار بتتصحح من السيرفر، وجمل «صحّح الخطأ» بتتصحح محليًا من تصحيحك المسجّل.
 * ولو نجحت بتتسجل شهادة تلقائية.
 */
import { useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { addCertificate } from '../lib/localCertificates';
import { speak } from '../lib/speech';

type Row = {
  id: string;
  prompt: string;
  options: string[] | null;
  skill: string;
  difficulty: number | null;
  explanation: string | null;
  kind: 'mcq' | 'fix' | string;
  answer: string | null;
};

const SKILL_EMOJI: Record<string, string> = {
  grammar: '🧩',
  قواعد: '🧩',
  vocabulary: '🔤',
  مفردات: '🔤',
  reading: '📖',
  writing: '✍️',
  listening: '🎧',
  speaking: '🗣️',
  usage: '🎯',
  استخدام: '🎯',
};

function normalize(text: string) {
  return text.toLowerCase().replace(/[.,!?؟،"']/g, ' ').replace(/\s+/g, ' ').trim();
}

export default function AcademyMistakeExam({ supabase, studentName }: { supabase?: SupabaseClient | null; studentName?: string }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [grades, setGrades] = useState<Record<string, { correct: boolean; answer_index: number; explanation: string }>>({});
  const [certNote, setCertNote] = useState('');
  const [round, setRound] = useState(0);

  useEffect(() => {
    let alive = true;
    async function load() {
      if (!supabase) { setLoading(false); setError('محتاج تدخل بحسابك عشان نشوف أخطاءك.'); return; }
      setLoading(true);
      setError('');
      const { data, error: rpcError } = await supabase.rpc('academy_mistake_exam', { p_limit: 15 });
      if (!alive) return;
      setLoading(false);
      if (rpcError) { setError('مش قادرين نجيب أخطاءك دلوقتي: ' + rpcError.message); return; }
      const list = (Array.isArray(data) ? data : []).map((row: any): Row => ({
        id: String(row.id),
        prompt: String(row.prompt || ''),
        options: Array.isArray(row.options) ? row.options.map(String) : null,
        skill: String(row.skill || 'grammar'),
        difficulty: row.difficulty === null ? null : Number(row.difficulty),
        explanation: row.explanation ? String(row.explanation) : '',
        kind: String(row.kind || 'mcq'),
        answer: row.answer ? String(row.answer) : null,
      })).filter((row) => row.prompt);
      setRows(list);
      setAnswers({});
      setGrades({});
      setSubmitted(false);
      setCertNote('');
    }
    void load();
    return () => { alive = false; };
  }, [supabase, round]);

  const mcqRows = useMemo(() => rows.filter((row) => row.kind === 'mcq' && row.options && row.options.length >= 2), [rows]);
  const fixRows = useMemo(() => rows.filter((row) => row.kind !== 'mcq' || !row.options || row.options.length < 2), [rows]);
  const answeredCount = rows.filter((row) => (answers[row.id] || '').trim().length > 0).length;
  const wrongCount = rows.length;

  async function submit() {
    if (!rows.length || answeredCount < rows.length || busy) return;
    setBusy(true);
    let score = 0;
    const localGrades: Record<string, { correct: boolean; answer_index: number; explanation: string }> = {};

    if (mcqRows.length && supabase) {
      const payload: Record<string, number> = {};
      mcqRows.forEach((row) => { payload[row.id] = Number(answers[row.id] ?? -1); });
      const { data } = await supabase.rpc('academy_question_grade', { p_answers: payload });
      (Array.isArray(data) ? data : []).forEach((row: any) => {
        const record = { correct: Boolean(row.correct), answer_index: Number(row.answer_index ?? -1), explanation: String(row.explanation || '') };
        localGrades[String(row.question_id)] = record;
        if (record.correct) score += 1;
      });
    }

    fixRows.forEach((row) => {
      const correct = normalize(answers[row.id] || '') === normalize(row.answer || '');
      localGrades[row.id] = { correct, answer_index: -1, explanation: row.explanation || '' };
      if (correct) score += 1;
    });

    setBusy(false);
    setGrades(localGrades);
    setSubmitted(true);

    if (score >= rows.length * 0.6) {
      void addCertificate({
        student: studentName,
        kind: 'تفوق',
        title: 'شهادة التغلب على أخطائي',
        score,
        total: rows.length,
      });
      if (supabase) {
        const { data } = await supabase.rpc('academy_issue_exam_certificate', {
          p_title: 'شهادة التغلب على أخطائي',
          p_score: score,
          p_total: rows.length,
        });
        setCertNote(data ? 'شهادتك اتسجلت في حسابك تلقائيًا 🎓' : 'شهادتك محفوظة على جهازك 🎓');
      }
    }
  }

  const percent = rows.length ? Math.round((rows.filter((row) => grades[row.id]?.correct).length / rows.length) * 100) : 0;
  const passed = percent >= 60;

  return (
    <section className="mistake-exam" dir="rtl">
      <header className="me-hero">
        <div className="me-hero-art" aria-hidden="true">
          <span>🎯</span>
          <img src="./heroes/batman-hero.webp?v=5" alt="" loading="lazy" />
        </div>
        <div>
          <span className="eyebrow">MISTAKE EXAM</span>
          <h2>امتحان أخطائي 🎯</h2>
          <p>
            كل سؤال غلطت فيه قبل كده — في أي كورس — اتجمع هنا في امتحان واحد.
            جاوب صح وهتلاقي شهادة «التغلب على أخطائي» في حسابك تلقائي.
          </p>
          <div className="me-stats">
            <span><b>{loading ? '…' : wrongCount.toLocaleString('ar-EG')}</b> سؤال غلط</span>
            <span><b>{mcqRows.length.toLocaleString('ar-EG')}</b> اختيار من متعدد</span>
            <span><b>{fixRows.length.toLocaleString('ar-EG')}</b> تصحيح جملة</span>
          </div>
        </div>
      </header>

      {loading && <p className="me-state">⏳ بنلم أخطاءك من كل الكورسات…</p>}
      {!loading && error && <p className="me-state error">⚠️ {error}</p>}
      {!loading && !error && rows.length === 0 && (
        <div className="me-empty">
          <span>🌱</span>
          <b>مفيش أخطاء مسجّلة لسه</b>
          <p>حل امتحان في أي كورس الأول — أي سؤال تغلط فيه هيظهر هنا لوحده عشان تتمرن عليه.</p>
        </div>
      )}

      {rows.length > 0 && (
        <>
          <div className="me-progress">
            <span style={{ width: `${(answeredCount / rows.length) * 100}%` }} />
            <em>{answeredCount} / {rows.length} سؤال</em>
          </div>

          <ol className="me-list">
            {rows.map((row, index) => {
              const grade = grades[row.id];
              const isMcq = row.kind === 'mcq' && row.options && row.options.length >= 2;
              return (
                <li key={row.id} className={submitted ? (grade?.correct ? 'me-item right' : 'me-item wrong') : 'me-item'}>
                  <div className="me-q">
                    <span className="me-num">{index + 1}</span>
                    <b dir={isMcq ? 'ltr' : 'auto'}>{row.prompt}</b>
                    <span className="me-chip">{SKILL_EMOJI[row.skill] || '🧠'} {row.skill}</span>
                  </div>

                  {isMcq ? (
                    <div className="me-options">
                      {(row.options || []).map((option, optionIndex) => {
                        const chosen = answers[row.id] === String(optionIndex);
                        const isRight = submitted && grade?.answer_index === optionIndex;
                        const isMissed = submitted && chosen && grade?.answer_index !== optionIndex;
                        return (
                          <button
                            type="button"
                            key={`${row.id}-${optionIndex}`}
                            className={'me-option' + (chosen ? ' chosen' : '') + (isRight ? ' answer' : '') + (isMissed ? ' missed' : '')}
                            onClick={() => { if (!submitted) setAnswers((current) => ({ ...current, [row.id]: String(optionIndex) })); }}
                            disabled={submitted}
                          >
                            <span>{String.fromCharCode(65 + optionIndex)}</span>
                            <b dir="ltr">{option}</b>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="me-fix">
                      <label>
                        صحّح الجملة دي بإنجليزي سليم
                        <input
                          dir="ltr"
                          value={answers[row.id] || ''}
                          onChange={(event) => setAnswers((current) => ({ ...current, [row.id]: event.target.value }))}
                          placeholder={row.prompt}
                          disabled={submitted}
                        />
                      </label>
                      {submitted && (
                        <p className="me-correct">
                          {grade?.correct ? '✅ صح كده!' : '❌ الصح:'} {!grade?.correct && <b dir="ltr">{row.answer}</b>}
                        </p>
                      )}
                    </div>
                  )}

                  {submitted && grade?.explanation && <p className="me-why">💡 {grade.explanation}</p>}
                  {submitted && !isMcq && !grade?.explanation && row.explanation && <p className="me-why">💡 {row.explanation}</p>}

                  <button type="button" className="me-speak" onClick={() => speak(row.prompt)}>🔊 اسمع السؤال</button>
                </li>
              );
            })}
          </ol>

          {!submitted ? (
            <div className="me-submit">
              <button type="button" className="primary" onClick={() => { void submit(); }} disabled={answeredCount < rows.length || busy}>
                {busy ? 'بنصحح…' : answeredCount < rows.length ? `جاوب الباقي (${rows.length - answeredCount})` : 'سلّم الامتحان ✅'}
              </button>
            </div>
          ) : (
            <section className={passed ? 'me-result pass' : 'me-result'}>
              <span className="me-result-emoji">{passed ? '🏆' : '💪'}</span>
              <b>{passed ? 'غلبت أخطاءك!' : 'قربت — جرّب تاني'}</b>
              <p>نسبتك: <b>{percent}%</b> · {rows.filter((row) => grades[row.id]?.correct).length} من {rows.length}</p>
              <div className="me-scorebar"><span style={{ width: `${percent}%` }} /></div>
              {certNote && <p className="me-cert">🎓 {certNote}</p>}
              <button type="button" className="secondary" onClick={() => setRound((value) => value + 1)}>🔄 حدّث أخطائي وجرّب تاني</button>
            </section>
          )}
        </>
      )}
    </section>
  );
}
