import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Activity, Award, BookOpen, Bot, Brain, CalendarClock, CheckCircle2, ClipboardCheck, FileText, GraduationCap, Lightbulb, Play, Rocket, ShieldCheck, Sparkles, Target, Trophy, Users, WandSparkles, Zap } from 'lucide-react';
import { ChibiHeroIcon, chibiHeroIndexes } from './ChibiHero';
import { cumulativePlan, dailyImprovement, essayFeedback, extractKeyPoints, generatePractice, gradeAnswer, prioritizeTasks, simplifyText } from '../lib/academyAutomation';

type Props = { supabase: SupabaseClient; userId: string; role?: 'admin'|'teacher'|'student'; onError: (message:string)=>void; onMessage: (message:string)=>void };
type Agent = { id: string; name: string; detail: string; action: 'simplify-teacher'|'simplify-student'|'questions'|'grade'|'essay'|'extract'|'prioritize'|'cumulative' };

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

function AvengersGallery() {
  const entries = Object.entries(chibiHeroIndexes);
  return <div className="avengers-gallery" aria-label="كل أبطال الأكاديمية">{entries.map(([name, index]) => <ChibiHeroIcon key={name} index={index} label={name} />)}</div>;
}

export default function AcademyAITeam({ supabase, userId, role = 'teacher', onError, onMessage }: Props) {
  const [selected, setSelected] = useState('question-generator');
  const [generationSeed, setGenerationSeed] = useState(0);
  const [input, setInput] = useState('');
  const [grade, setGrade] = useState('third_secondary');
  const [result, setResult] = useState<{ title: string; output: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [saveNote, setSaveNote] = useState('');
  const [queue, setQueue] = useState<any[]>([]);
  const active = useMemo(() => agents.find((agent) => agent.id === selected) || agents[0], [selected]);

  const loadQueue = useCallback(async () => {
    const response = await supabase.from('academy_ai_tasks').select('id,agent_name,task_title,result,created_at').eq('created_by', userId).order('created_at', { ascending: false }).limit(5);
    if (!response.error) setQueue(response.data || []);
  }, [supabase, userId]);
  useEffect(() => { void loadQueue(); }, [loadQueue]);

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

  return <section className="automation-center" dir="rtl">
    <header className="automation-hero"><div><span className="eyebrow">EL ABBADY AUTOMATION</span><h2><Bot size={24} /> فريق العبادي الذكي</h2><p>30 مساعدًا محليًا للتبسيط والتوليد والتصحيح والتنظيم، و5 وكلاء لتحسين المنصة يوميًا. النتائج إرشادية وتحتاج مراجعة المدرس.</p></div><WandSparkles size={42} /></header>
    <div className="automation-agents" role="list" aria-label="اختار المساعد">{agents.map((agent) => <button type="button" key={agent.id} className={selected === agent.id ? 'active' : ''} onClick={() => { setSelected(agent.id); setResult(null); }}><Bot size={15} /><span>{agent.name}</span></button>)}</div>
    <div className="automation-workspace">
      <div className="automation-agent-detail"><b>{active.name}</b><p>{active.detail}</p></div>
      <label>المرحلة الدراسية<select value={grade} onChange={(event) => setGrade(event.target.value)}>{gradeOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label>المحتوى أو المهمة<textarea rows={6} value={input} onChange={(event) => setInput(event.target.value)} placeholder={active.action === 'grade' ? 'إجابة الطالب ||| الإجابة النموذجية' : active.action === 'prioritize' ? 'كل مهمة في سطر: امتحان، واجب، مراجعة، كلمات...' : 'اكتب درسًا أو نصًا أو مهامًا لبدء المساعدة...'} /></label>
      <button className="primary" disabled={busy || (active.id !== 'daily-improver' && !input.trim() && active.action !== 'cumulative')} onClick={() => void run()}><Play size={16} /> {busy ? 'جارٍ التنفيذ...' : active.id === 'daily-improver' ? 'تشغيل التحسين اليومي' : 'تنفيذ المهمة'}</button>
      <small className="automation-local-note"><ShieldCheck size={14} /> محرك إرشادي محلي يعمل بدون مفتاح خارجي. كل تشغيل يولد مجموعة أسئلة جديدة؛ راجعها قبل استخدامها مع الطلاب.</small>
    </div>
    {result && <div className="automation-result" role="status"><h3>{result.title}</h3><pre>{result.output}</pre>{saveNote && <small>{saveNote}</small>}</div>}
    {queue.length > 0 && <div className="automation-queue"><h3>آخر المهام</h3>{queue.map((item) => <div key={item.id}><b>{item.agent_name}</b><small>{item.task_title}</small></div>)}</div>}
    <section className="avengers-section"><div className="section-head"><div><span className="eyebrow">ACADEMY HERO UNIVERSE</span><h3><Trophy size={18} /> كل أبطال الأكاديمية</h3><p>كل الشخصيات من عالم الكوميكس معاك في رحلة التعلّم.</p></div></div><AvengersGallery /></section>
  </section>;
}
