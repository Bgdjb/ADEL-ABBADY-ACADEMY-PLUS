/**
 * محادثة إنجليزي بالصوت 🎙️
 * المستر بيسأل سؤال، الطالب بيرد بصوته (Speech Recognition)، والمنصة بتقيّم الرد:
 * كام كلمة من المطلوب اتقالت + نطق النموذج للسماع. ولو المتصفح مش بيدعم المايك،
 * الطالب يكتب ردّه وياخد نفس التقييم.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { speak } from '../lib/speech';

type Prompt = { teacher: string; ar: string; keywords: string[]; model: string; topic: string };

const PROMPTS: Prompt[] = [
  { teacher: 'What is your name?', ar: 'اسمك إيه؟', keywords: ['my', 'name', 'is'], model: 'My name is Ahmed.', topic: 'تعريف' },
  { teacher: 'How old are you?', ar: 'عندك كام سنة؟', keywords: ['i', 'am', 'years', 'old'], model: 'I am fifteen years old.', topic: 'تعريف' },
  { teacher: 'Where do you live?', ar: 'ساكن فين؟', keywords: ['i', 'live', 'in'], model: 'I live in Cairo.', topic: 'تعريف' },
  { teacher: 'What is your favourite subject?', ar: 'مادتك المفضلة إيه؟', keywords: ['my', 'favourite', 'subject', 'is'], model: 'My favourite subject is English.', topic: 'مدرسة' },
  { teacher: 'Why do you want to learn English?', ar: 'ليه عايز تتعلم إنجليزي؟', keywords: ['because', 'i', 'want', 'english'], model: 'I want to learn English because I love travelling.', topic: 'مدرسة' },
  { teacher: 'What did you do yesterday?', ar: 'عملت إيه امبارح؟', keywords: ['i', 'yesterday', 'went', 'studied'], model: 'Yesterday I studied English and played football.', topic: 'زمن ماضي' },
  { teacher: 'What are you going to do tomorrow?', ar: 'هتعمل إيه بكرة؟', keywords: ['i', 'am', 'going', 'to'], model: 'I am going to revise my lessons tomorrow.', topic: 'مستقبل' },
  { teacher: 'Can you describe your family?', ar: 'اوصفلي عيلتك', keywords: ['my', 'family', 'father', 'mother'], model: 'My family has five people: my father, my mother and two brothers.', topic: 'حياة' },
  { teacher: 'What do you do in your free time?', ar: 'بتعمل إيه في وقتك الفاضي؟', keywords: ['i', 'like', 'play', 'read'], model: 'In my free time I like reading and playing football.', topic: 'هوايات' },
  { teacher: 'Tell me about your dream job.', ar: 'قوللي عن الوظيفة اللي بتحلم بيها', keywords: ['i', 'want', 'to', 'be'], model: 'I want to be a doctor because I like helping people.', topic: 'أحلام' },
  { teacher: 'How do you get to school?', ar: 'بتروح المدرسة إزاي؟', keywords: ['i', 'go', 'by', 'walk'], model: 'I go to school by bus.', topic: 'حياة' },
  { teacher: 'What is the weather like today?', ar: 'الجو عامل إيه النهارده؟', keywords: ['it', 'is', 'hot', 'cold', 'sunny'], model: 'It is hot and sunny today.', topic: 'وصف' },
];

const BEST_KEY = 'adel-speak-best-v1';

type RecognitionResultLike = { 0: { transcript: string }; length: number };

function normalise(text: string) {
  return ` ${text.toLowerCase().replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim()} `;
}

function nextPrompt(exclude?: number) {
  if (PROMPTS.length <= 1) return 0;
  let index = Math.floor(Math.random() * PROMPTS.length);
  while (index === exclude) index = Math.floor(Math.random() * PROMPTS.length);
  return index;
}

export default function AcademySpeakLab({ studentName }: { studentName?: string }) {
  const [index, setIndex] = useState(() => nextPrompt());
  const [transcript, setTranscript] = useState('');
  const [listening, setListening] = useState(false);
  const [status, setStatus] = useState<'idle' | 'unclear' | 'good' | 'great'>('idle');
  const [best, setBest] = useState(0);
  const [history, setHistory] = useState<Array<{ teacher: string; words: number; percent: number }>>([]);
  const [micError, setMicError] = useState('');
  const recognitionRef = useRef<any>(null);

  const prompt = PROMPTS[index];
  const supported = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  }, []);

  useEffect(() => {
    try {
      setBest(Number(localStorage.getItem(BEST_KEY) || 0));
    } catch {
      setBest(0);
    }
    return () => {
      try {
        recognitionRef.current?.stop?.();
      } catch {
        /* المتصفح بيقفل المايك لوحده */
      }
    };
  }, []);

  const evaluation = useMemo(() => {
    const text = normalise(transcript);
    const words = text.trim() ? text.trim().split(' ').length : 0;
    const hits = prompt.keywords.filter((word) => text.includes(` ${word.toLowerCase()} `)).length;
    const percent = prompt.keywords.length ? Math.round((hits / prompt.keywords.length) * 100) : 0;
    return { words, hits, percent };
  }, [transcript, prompt]);

  function startListening() {
    setMicError('');
    const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Recognition) {
      setMicError('المتصفح ده مش بيدعم المايك — اكتب ردّك تحت وهنقيّمه بنفس الطريقة.');
      return;
    }
    try {
      const recognition = new Recognition();
      recognition.lang = 'en-US';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event: any) => {
        const results = event.results as unknown as RecognitionResultLike[];
        const text = results?.[0]?.[0]?.transcript || '';
        setTranscript(text);
      };
      recognition.onerror = (event: any) => {
        setListening(false);
        const code = String(event?.error || '');
        setMicError(
          code === 'not-allowed'
            ? 'محتاج تسمح للموقع يستخدم المايك من إعدادات المتصفح، أو اكتب ردّك تحت.'
            : 'مش سمعتك كويس — جرّب تاني أو اكتب ردّك تحت.',
        );
      };
      recognition.onend = () => setListening(false);
      recognitionRef.current = recognition;
      setTranscript('');
      setStatus('idle');
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      setMicError('مش قادر أفتح المايك — اكتب ردّك تحت وهنقيّمه عادي.');
    }
  }

  function stopListening() {
    try {
      recognitionRef.current?.stop?.();
    } catch {
      /* ignore */
    }
    setListening(false);
  }

  function evaluate() {
    const percent = evaluation.percent;
    const verdict = percent >= 90 ? 'great' : percent >= 50 ? 'good' : 'unclear';
    setStatus(verdict);
    if (evaluation.words > 0) {
      setHistory((current) => [{ teacher: prompt.teacher, words: evaluation.words, percent }, ...current].slice(0, 6));
    }
    if (percent > best) {
      setBest(percent);
      try {
        localStorage.setItem(BEST_KEY, String(percent));
      } catch {
        /* التخزين مقفول */
      }
    }
  }

  function nextQuestion() {
    setIndex((current) => nextPrompt(current));
    setTranscript('');
    setStatus('idle');
    setMicError('');
  }

  return (
    <div className="academy-speak" dir="rtl">
      <header className="spk-hero">
        <div>
          <span className="eyebrow">SPEAK &amp; REPLY</span>
          <h2>محادثة إنجليزي بالصوت 🎙️</h2>
          <p>المستر بيسأل، إنت ترد بصوتك. المنصة تسمعك تقول إيه، تشجّعك، وتوريك الرد النموذجي — كل ده من غير خوف من الغلط.</p>
          <div className="spk-hero-actions">
            <button type="button" className="primary" onClick={nextQuestion}>🎲 سؤال تاني</button>
            <button type="button" className="secondary" onClick={() => speak(prompt.model)}>🔊 اسمع الرد النموذجي</button>
          </div>
        </div>
        <div className="spk-hero-stats">
          <div><b>{best}%</b><small>أفضل تقييم 🏅</small></div>
          <div><b>{history.length}</b><small>محاولات الجلسة</small></div>
        </div>
      </header>

      <section className="spk-board">
        <div className="spk-question">
          <span className="spk-tag">🎓 المستر يسأل — {prompt.topic}</span>
          <b dir="ltr">{prompt.teacher}</b>
          <small>{prompt.ar}</small>
          <button type="button" className="spk-hear" onClick={() => speak(prompt.teacher)}>🔊 اسمع السؤال</button>
        </div>

        <div className="spk-mic-row">
          {supported ? (
            listening ? (
              <button type="button" className="spk-mic recording" onClick={stopListening}>
                <span className="spk-pulse" aria-hidden="true" /> ⏹️ وقّف التسجيل
              </button>
            ) : (
              <button type="button" className="spk-mic" onClick={startListening}>🎙️ اتكلم دلوقتي</button>
            )
          ) : (
            <span className="spk-note">🎧 متصفحك مش بيدعم المايك — اكتب ردّك تحت وهنقيّمه بنفس الطريقة.</span>
          )}
          <span className="spk-hint">مثال على الرد: <b dir="ltr">{prompt.model}</b></span>
        </div>

        {micError && <p className="spk-error">⚠️ {micError}</p>}

        <label className="spk-answer">
          <span>ردّك (لو المايك مش شغّال اكتبه هنا):</span>
          <textarea
            dir="ltr"
            rows={3}
            value={transcript}
            onChange={(event) => { setTranscript(event.target.value); setStatus('idle'); }}
            placeholder={studentName ? `Say something like: My name is ${studentName}.` : 'Type or speak your answer…'}
          />
        </label>

        <div className="spk-actions">
          <button type="button" className="primary" onClick={evaluate} disabled={!transcript.trim()}>قيّم ردّي ✅</button>
          <span className="spk-count">{evaluation.words} كلمة · {evaluation.hits}/{prompt.keywords.length} من الكلمات المفتاحية</span>
        </div>

        {status !== 'idle' && (
          <div className={`spk-feedback ${status}`}>
            <b>
              {status === 'great' ? '🎉 ممتاز! رد كامل وواضح' : status === 'good' ? '👏 كويس — محتاج كلمة أو اتنين كمان' : '💪 بداية حلوة، جرّب الرد النموذجي'}
            </b>
            <p>
              الرد النموذجي: <b dir="ltr">{prompt.model}</b> — قوله بصوت عالي مرة كمان.
            </p>
            <div className="spk-scorebar"><span style={{ width: `${evaluation.percent}%` }} /></div>
            <div className="spk-feedback-actions">
              <button type="button" onClick={() => speak(prompt.model)}>🔊 اسمع النموذج</button>
              <button type="button" onClick={nextQuestion}>سؤال تاني ←</button>
            </div>
          </div>
        )}
      </section>

      {history.length > 0 && (
        <section className="spk-history">
          <b>محاولاتك في الجلسة</b>
          <ul>
            {history.map((item, position) => (
              <li key={`${item.teacher}-${position}`}>
                <span dir="ltr">{item.teacher}</span>
                <em>{item.words} كلمة</em>
                <i>{item.percent}%</i>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="spk-tip">💡 نصيحة: متخافش من الغلط — اتكلم بجمل قصيرة واضحة، وكل مرة زوّد كلمة واحدة.</p>
    </div>
  );
}
