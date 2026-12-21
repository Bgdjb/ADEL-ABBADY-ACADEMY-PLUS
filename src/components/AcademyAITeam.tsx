import { useCallback, useEffect, useMemo, useState } from 'react';
import { retrieveKnowledge, withKnowledge } from '../lib/knowledgeBase';
import { libraryAsKnowledgeRows, phrasesForGrade } from '../data/academyContentLibrary';
import type { FormEvent } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Activity, Award, BookOpen, Bot, Brain, CalendarClock, CheckCircle2, ClipboardCheck, FileText, GraduationCap, Lightbulb, Play, Rocket, Send, ShieldCheck, Sparkles, Target, Trophy, Users, WandSparkles, Zap } from 'lucide-react';
import { ChibiHeroIcon, chibiHeroIndexes } from './ChibiHero';
import { cumulativePlan, dailyImprovement, essayFeedback, extractKeyPoints, generatePractice, gradeAnswer, prioritizeTasks, simplifyText } from '../lib/academyAutomation';
import { aiHealthSummary, checkAiHealth, type AiHealth } from '../lib/aiHealth';

type Props = { supabase: SupabaseClient; userId: string; role?: 'admin'|'teacher'|'student'; onError: (message:string)=>void; onMessage: (message:string)=>void };
type Agent = { id: string; name: string; detail: string; action: 'simplify-teacher'|'simplify-student'|'questions'|'grade'|'essay'|'extract'|'prioritize'|'cumulative'|'phrases' };
type ChatMessage = { role: 'user' | 'model'; text: string; source?: 'ai' | 'local' };

const agents: Agent[] = [
  { id:'teacher-simplify', name:'مبسّط المدرس', detail:'يبسّط المعلومة للمدرس مع مثال وتطبيق.', action:'simplify-teacher' },
  { id:'student-simplify', name:'مبسّط الطالب', detail:'يبسّط المعلومة للطالب بخطوات واضحة.', action:'simplify-student' },
  { id:'question-generator', name:'مولّد الأسئلة', detail:'أسئلة من المحتوى حسب الصف الدراسي.', action:'questions' },
  { id:'answer-grader', name:'مصحح الإجابات', detail:'يقارن الإجابة بمفتاح التصحيح ويعطي تغذية راجعة.', action:'grade' },
  { id:'essay-reviewer', name:'مراجع المقال', detail:'يحلل طول المقال والتكرار والوضوح.', action:'essay' },
  { id:'keypoint-extractor', name:'مستخرج النقاط', detail:'يستخرج أهم الجمل والمفاهيم.', action:'extract' },
  { id:'priority-coach', name:'منسق الأولويات', detail:'يرتب مهام الطالب حسب الأهمية.', action:'prioritize' },
  { id:'cumulative-planner', name:'لمّ التراكم', detail:'خطة أسبوعية للمراجعة والتطبيق.', action:'cumulative' },
  { id:'grammar-coach', name:'مدرس القواعد', detail:'شرح القاعدة بمثال بسيط.', action:'simplify-student' },
  { id:'vocabulary-coach', name:'مدرب المفردات', detail:'كلمات ومعاني واستخدام.', action:'extract' },
  { id:'phrase-coach', name:'مدرب العبارات الجاهزة', detail:'عبارات مواقف حقيقية على صفك + مثال ونطق.', action:'phrases' },
  { id:'reading-coach', name:'مدرب القراءة', detail:'فكرة رئيسية وتفاصيل.', action:'extract' },
  { id:'listening-coach', name:'مدرب الاستماع', detail:'تحويل النص لتدريب استماع.', action:'simplify-student' },
  { id:'writing-coach', name:'مدرب الكتابة', detail:'ملاحظات على المقال والجمل.', action:'essay' },
  { id:'speaking-coach', name:'مدرب المحادثة', detail:'مثال محادثة وتطبيق.', action:'simplify-student' },
  { id:'exam-designer', name:'مصمم الامتحان', detail:'تنويع الأسئلة والمستوى.', action:'questions' },
  { id:'remedial-coach', name:'علاج الأخطاء', detail:'تحويل الخطأ لتدريب جديد.', action:'questions' },
  { id:'student-success', name:'نجاح الطالب', detail:'أولويات وخطة أسبوعية.', action:'cumulative' },
  { id:'parent-guide', name:'دليل ولي الأمر', detail:'تبسيط المتابعة والتقرير.', action:'simplify-teacher' },
  { id:'course-architect', name:'مهندس الكورس', detail:'تنظيم المحتوى والدروس.', action:'extract' },
  { id:'content-reviewer', name:'مراجع المحتوى', detail:'مراجعة وضوح الدرس والمثال.', action:'essay' },
  { id:'assessment-qa', name:'جودة التقييم', detail:'مراجعة السؤال والإجابة والتعليل.', action:'grade' },
  { id:'lesson-simplifier', name:'مبسّط الدرس', detail:'تقسيم الدرس لجزئيات سهلة.', action:'simplify-teacher' },
  { id:'practice-designer', name:'مصمم التدريب', detail:'تدريب متدرج حسب الصف.', action:'questions' },
  { id:'study-planner', name:'منظم المذاكرة', detail:'خطة يومية وأسبوعية.', action:'cumulative' },
  { id:'progress-analyst', name:'محلل التقدم', detail:'تحديد الخطوة التالية للطالب.', action:'prioritize' },
  { id:'resource-curator', name:'منسق الموارد', detail:'اختيار النقاط والملفات المهمة.', action:'extract' },
  { id:'feedback-writer', name:'كاتب الملاحظات', detail:'صياغة ملاحظات واضحة للطالب.', action:'essay' },
  { id:'exam-grader', name:'مصحح الامتحان', detail:'تصحيح سريع مع تفسير.', action:'grade' },
  { id:'academy-manager', name:'مدير الأكاديمية', detail:'أولويات المحتوى والمتابعة.', action:'prioritize' },
  { id:'daily-improver', name:'محسّن يومي', detail:'خمسة وكلاء لتحسين المنصة يوميًا.', action:'cumulative' },
];

const gradeOptions = [
  ['first_prep','أولى إعدادي'],['second_prep','تانية إعدادي'],['third_prep','تالتة إعدادي'],
  ['first_secondary','أولى ثانوي'],['second_secondary','تانية ثانوي'],['third_secondary','تالتة ثانوي'],
  ['first_baccalaureate','أولى بكالوريا'],['second_baccalaureate','تانية بكالوريا'],
];

function phraseCoachText(grade: string) {
  const list = phrasesForGrade(grade as Parameters<typeof phrasesForGrade>[0]);
  const seed = [...grade].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const picks = list.filter((_, i) => (i + seed) % 2 === 0).slice(0, 8);
  const lines = picks.map((phrase) => `- ${phrase.en} = ${phrase.ar}\n  مثال: ${phrase.example.en} (${phrase.example.ar})`);
  return {
    title: 'مدرب العبارات الجاهزة',
    output: `عبارات تنفع في المواقف الحقيقية على صفك (${list.length} عبارة في بنك العبارات لصفك):\n\n${lines.join('\n')}\n\n🎯 مهمتك دلوقتي:\n1) اختار 3 عبارات وقولهم بصوت عالي 3 مرات.\n2) كوّن جملة من عندك بكل عبارة.\n3) اسمع نطقهم من «مدرب النطق» وكرر وراهم.\n\nكل عبارة جاهزة للاستخدام في المحادثة والامتحان الشفوي والكتابة.`,
  };
}

function AvengersGallery() {
  const entries = Object.entries(chibiHeroIndexes);
  return <div className="avengers-gallery" aria-label="كل أبطال الأكاديمية">{entries.map(([name, index]) => <ChibiHeroIcon key={name} index={index} label={name} />)}</div>;
}

function localBotAnswerSafe(message: string, grade: string, seed: number) {
  try {
    return localBotAnswer(message, grade, seed);
  } catch {
    return {
      title: 'العبادي بوت',
      output: 'أنا معاك 👋 اكتب سؤالك بطريقة تانية وأنا هساعدك: تلخيص، أسئلة تدريب، خطة مذاكرة، أو ترتيب أولويات.',
    };
  }
}

function localBotAnswer(message: string, grade: string, seed: number) {
  if (/لم|تراكم|خطة|مذاكرة|مراجعة/i.test(message)) return cumulativePlan(grade);
  if (/لخص|تلخيص|نقاط|أهم/i.test(message)) return extractKeyPoints(message);
  if (/رتب|أولويات|مهام/i.test(message)) return prioritizeTasks(message);
  if (/أسئلة|سؤال|تدريب|اختبار/i.test(message) && message.length > 80) return generatePractice(message, grade, seed);
  if (/عبارات|مواقف|محادثة|اتكلم|قول جملة/i.test(message)) return phraseCoachText(grade);
  return simplifyText(message, 'student');
}

export default function AcademyAITeam({ supabase, userId, role = 'teacher', onError, onMessage }: Props) {
  const [selected, setSelected] = useState('question-generator');
  const [generationSeed, setGenerationSeed] = useState(0);
  const [input, setInput] = useState('');
  const [grade, setGrade] = useState('third_secondary');
  const [result, setResult] = useState<{ title: string; output: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [saveNote, setSaveNote] = useState('');
  const [aiNotice, setAiNotice] = useState('');
  const [knowledgeNote, setKnowledgeNote] = useState('');
  const [healthBusy, setHealthBusy] = useState(false);
  const [health, setHealth] = useState<AiHealth | null>(null);
  const [queue, setQueue] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatBusy, setChatBusy] = useState(false);
  const active = useMemo(() => agents.find((agent) => agent.id === selected) || agents[0], [selected]);

  const loadQueue = useCallback(async () => {
    const response = await supabase.from('academy_ai_tasks').select('id,agent_name,task_title,result,created_at').eq('created_by', userId).order('created_at', { ascending: false }).limit(5);
    if (!response.error) setQueue(response.data || []);
  }, [supabase, userId]);
  useEffect(() => { void loadQueue(); }, [loadQueue]);
  useEffect(() => {
    try {
      const saved = localStorage.getItem('adel-bot-chat-' + userId);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setChatMessages(parsed.slice(-30).filter(message => message && (message.role === 'user' || message.role === 'model') && typeof message.text === 'string'));
      }
    } catch {}
  }, [userId]);
  useEffect(() => {
    try { localStorage.setItem('adel-bot-chat-' + userId, JSON.stringify(chatMessages.slice(-30))); } catch {}
  }, [chatMessages, userId]);

  async function run() {
    setBusy(true); setSaveNote('');
    try {
      let next;
      if (active.id === 'daily-improver') next = dailyImprovement();
      else if (active.action === 'simplify-teacher') next = simplifyText(input, 'teacher');
      else if (active.action === 'simplify-student') next = simplifyText(input, 'student');
      else if (active.action === 'questions') { next = generatePractice(input, grade, generationSeed); setGenerationSeed(value => value + 1); }
      else if (active.action === 'grade') next = gradeAnswer(input, input.includes('|||') ? input.split('|||')[1] : '');
      else if (active.action === 'essay') next = essayFeedback(input);
      else if (active.action === 'extract') next = extractKeyPoints(input);
      else if (active.action === 'prioritize') next = prioritizeTasks(input);
      else if (active.action === 'phrases') next = phraseCoachText(grade);
      else next = cumulativePlan(grade);
      setResult(next);
      const payload = { source: 'academy-local-automation', grade, input: input.slice(0, 500) };
      const saved = await supabase.from('academy_ai_tasks').insert({ created_by: userId, agent_id: active.id, agent_name: active.name, task_title: active.detail, task_type: active.action === 'grade' ? 'grading' : active.action === 'questions' ? 'assessment' : 'content', payload, result: next });
      if (saved.error) setSaveNote('النتيجة ظاهرة، لكن تعذر حفظ سجلها: ' + saved.error.message);
      else { setSaveNote('تم تنفيذ المهمة وحفظ نتيجتها.'); onMessage('تم تنفيذ المهمة وحفظ نتيجتها.'); void loadQueue(); }
    } catch (error) {
      onError(error instanceof Error ? error.message : 'تعذر تنفيذ المهمة.');
    } finally { setBusy(false); }
  }

  async function askAbbadyBot(event: FormEvent) {
    event.preventDefault();
    const message = chatInput.trim();
    if (!message || chatBusy) return;
    const next: ChatMessage[] = [...chatMessages, { role: 'user', text: message }];
    setChatMessages(next);
    setChatInput('');
    setChatBusy(true);
    const useLocalFallback = (reason: string) => {
      const fallback = localBotAnswerSafe(message, grade, generationSeed);
      setGenerationSeed(value => value + 1);
      const why = reason ? `\n\nالسبب: ${reason}` : '';
      setChatMessages([...next, { role: 'model', source: 'local', text: `${fallback.title}\n${fallback.output}\n\n(جاوبتك من أدوات الأكاديمية المحلية.)${why}` }]);
    };
    try {
      let augmented = message;
      try {
        const knowledge = await supabase.from('academy_knowledge').select('id,title,content').limit(200);
        if (!knowledge.error) {
          const chunks = retrieveKnowledge([...libraryAsKnowledgeRows(), ...((knowledge.data || []) as any[])], message, 3);
          if (chunks.length) {
            augmented = withKnowledge(message, chunks);
            setKnowledgeNote(`📗 استخدمت ${chunks.length} جزء من شرح المستر في الإجابة.`);
          } else {
            setKnowledgeNote('');
          }
        }
      } catch {
        /* لو المكتبة مش متاحة نكمل عادي */
      }
      const response = await supabase.functions.invoke('academy-ai-chat', {
        body: {
          agentId: 'student',
          message: augmented.slice(0, 11000),
          history: chatMessages.slice(-8).map(({ role, text }) => ({ role, text })),
          pageKey: 'ai-team',
          grade,
        },
      });
      let payload:any=response.data||null;
      const context:any=(response.error as any)?.context;
      if(!payload&&context&&typeof context.json==='function'){try{payload=await context.clone().json()}catch{payload=null}}
      if(payload?.error) setAiNotice(String(payload.error));
      const answer = typeof payload?.answer === 'string' ? payload.answer.trim() : '';
      if (!response.error && answer) { setAiNotice(''); setChatMessages([...next, { role: 'model', source: 'ai', text: answer }]); }
      else useLocalFallback(String(payload?.error || response.error?.message || 'الخدمة ما ردّتش.'));
    } catch (failure) {
      useLocalFallback(failure instanceof Error ? failure.message : 'تعذر الاتصال بالخدمة.');
    } finally {
      setChatBusy(false);
    }
  }

  async function runHealth() {
    setHealthBusy(true);
    const report = await checkAiHealth();
    setHealth(report);
    setAiNotice(aiHealthSummary(report));
    setHealthBusy(false);
  }

  return <section className="automation-center" dir="rtl">
    <header className="automation-hero"><div><span className="eyebrow">EL ABBADY BOT</span><h2><Bot size={24} /> العبادي بوت</h2><p>مساعد الطالب للشرح والتبسيط ولمّ التراكم وتوليد التدريبات وترتيب المهام من مكان واحد. راجع الإجابات التعليمية مع مدرسك.</p></div><WandSparkles size={42} /></header>
    <section className="abbady-bot-chat" aria-label="محادثة العبادي بوت">
      <div className="abbady-bot-chat-head"><div><Bot size={21} /><span><b>اسأل العبادي بوت</b><small>اكتب الدرس أو سؤالك، والمحادثة محفوظة على جهازك.</small></span></div><div className="abbady-bot-chat-actions"><label>الصف<select aria-label="المرحلة الدراسية للعبادي بوت" value={grade} onChange={(event) => setGrade(event.target.value)}>{gradeOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><button type="button" onClick={() => void runHealth()} disabled={healthBusy}>{healthBusy ? 'بنفحص…' : health?.ok ? '✅ المساعد شغال' : 'فحص المساعد'}</button>{chatMessages.length > 0 && <button type="button" onClick={() => { setChatMessages([]); try { localStorage.removeItem('adel-bot-chat-' + userId); } catch {} }}>مسح المحادثة</button>}</div></div>
      <div className="abbady-bot-messages" aria-live="polite">
        {!chatMessages.length && <div className="abbady-bot-welcome"><b>أنا جاهز أساعدك خطوة بخطوة.</b><p>مثال: «بسّط لي قاعدة Present Perfect» أو «اعمل لي خطة لمّ التراكم».</p></div>}
        {chatMessages.map((message, index) => <article className={'abbady-bot-message ' + message.role} key={`${message.role}-${index}`}><b>{message.role === 'user' ? 'أنت' : message.source === 'ai' ? 'العبادي بوت · ذكاء اصطناعي' : 'العبادي بوت · مساعدة محلية'}</b><p dir="auto">{message.text}</p></article>)}
        {chatBusy && <p className="abbady-bot-thinking">جارٍ تجهيز الإجابة…</p>}
      </div>
      <div className="abbady-bot-prompts"><button type="button" onClick={() => setChatInput('بسّط لي الدرس التالي: ')}>تبسيط درس</button><button type="button" onClick={() => setChatInput('اعمل لي خطة لمّ التراكم لهذا الأسبوع')}>لمّ التراكم</button><button type="button" onClick={() => setChatInput('رتب لي مهامي:\nمراجعة القواعد\nواجب الإنجليزي\nحفظ 10 كلمات')}>ترتيب المهام</button></div>
      {aiNotice && <p className="abbady-bot-notice" role="status">⚠️ {aiNotice}</p>}
      {knowledgeNote && <p className="abbady-bot-knowledge" role="status">{knowledgeNote}</p>}
      <form onSubmit={askAbbadyBot} className="abbady-bot-form"><label>سؤالك أو محتوى الدرس<textarea rows={4} maxLength={4000} value={chatInput} onChange={(event) => setChatInput(event.target.value)} placeholder="اكتب سؤالك أو الصق الجزء اللي محتاج تفهمه…" required /></label><button className="primary" disabled={chatBusy || !chatInput.trim()}><Send size={16} />{chatBusy ? 'جارٍ الإجابة…' : 'إرسال للعبادي بوت'}</button></form>
      
    </section>
    <div className="automation-agents" role="list" aria-label="اختار أداة من أدوات العبادي بوت">{agents.map((agent) => <button type="button" key={agent.id} className={selected === agent.id ? 'active' : ''} onClick={() => { setSelected(agent.id); setResult(null); }}><Bot size={15} /><span>{agent.name}</span></button>)}</div>
    <div className="automation-workspace">
      <div className="automation-agent-detail"><b>{active.name}</b><p>{active.detail}</p></div>
      <label>المرحلة الدراسية<select value={grade} onChange={(event) => setGrade(event.target.value)}>{gradeOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label>المحتوى أو المهمة<textarea rows={6} value={input} onChange={(event) => setInput(event.target.value)} placeholder={active.action === 'grade' ? 'إجابة الطالب ||| الإجابة النموذجية' : active.action === 'prioritize' ? 'كل مهمة في سطر: امتحان، واجب، مراجعة، كلمات...' : 'اكتب درسًا أو نصًا أو مهامًا لبدء المساعدة...'} /></label>
      <button className="primary" disabled={busy || (active.id !== 'daily-improver' && !input.trim() && active.action !== 'cumulative')} onClick={() => void run()}><Play size={16} /> {busy ? 'جارٍ التنفيذ...' : active.id === 'daily-improver' ? 'تشغيل التحسين اليومي' : 'تنفيذ المهمة'}</button>
      <small className="automation-local-note"><ShieldCheck size={14} /> راجع الأسئلة قبل استخدامها مع الطلاب.</small>
    </div>
    {result && <div className="automation-result" role="status"><h3>{result.title}</h3><pre>{result.output}</pre>{saveNote && <small>{saveNote}</small>}</div>}
    {queue.length > 0 && <div className="automation-queue"><h3>آخر المهام</h3>{queue.map((item) => <div key={item.id}><b>{item.agent_name}</b><small>{item.task_title}</small></div>)}</div>}
    <section className="avengers-section"><div className="section-head"><div><span className="eyebrow">ACADEMY HERO UNIVERSE</span><h3><Trophy size={18} /> كل أبطال الأكاديمية</h3><p>كل الشخصيات من عالم الكوميكس معاك في رحلة التعلّم.</p></div></div><AvengersGallery /></section>
  </section>;
}
