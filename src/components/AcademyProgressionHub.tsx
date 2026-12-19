import { Suspense, lazy, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Award, BookOpen, Brain, CalendarCheck, CheckCircle2, Headphones, Rocket, Sparkles, Target, Trophy,
} from 'lucide-react';
import AcademyWordOfDay from './AcademyWordOfDay';

const PracticeLab = lazy(() => import('./PracticeLab'));
const AcademySkills = lazy(() => import('./AcademySkills'));
const AcademyFlashcards = lazy(() => import('./AcademyFlashcards'));
const AcademySpellingBee = lazy(() => import('./AcademySpellingBee'));
const AcademyPhrasebook = lazy(() => import('./AcademyPhrasebook'));
const AcademySentences = lazy(() => import('./AcademySentences'));
const AcademySpeakLab = lazy(() => import('./AcademySpeakLab'));
const AcademyChallengeCenter = lazy(() => import('./AcademyChallengeCenter'));
const AcademyVocabularyLab = lazy(() => import('./AcademyVocabularyLab'));
const AcademyBrandProfile = lazy(() => import('./AcademyBrandProfile'));
const AcademyStudentHub = lazy(() => import('./AcademyStudentHub'));
const AcademyDailyRoutine = lazy(() => import('./AcademyDailyRoutine'));

type Props = {
  supabase: any;
  profile: any;
  onNavigate: (tab: string) => void;
  onMessage: (message: string) => void;
  onError: (message: string) => void;
};

type ToolId =
  | 'practice' | 'skills' | 'flashcards' | 'spelling-bee' | 'phrasebook'
  | 'sentences' | 'speak-lab' | 'challenge-center' | 'vocabulary-lab' | 'brand-profile'
  | 'study-plan' | 'daily-life';

const TOOLS: Array<{ id: ToolId; label: string; hint: string; emoji: string; icon: typeof Brain; needsLogin?: boolean; color: string }> = [
  { id: 'practice', label: 'تدريب فوري', hint: 'أسئلة وتفاعليات على طول', emoji: '⚡', icon: Brain, color: '#2563eb' },
  { id: 'skills', label: 'مهارات اللغة', hint: 'اقرأ · اسمع · اتكلم · اكتب', emoji: '🧠', icon: Target, color: '#0f8b83' },
  { id: 'flashcards', label: 'كروت المراجعة', hint: 'راجع بسرعة قبل الامتحان', emoji: '🃏', icon: BookOpen, color: '#7c3aed' },
  { id: 'speak-lab', label: 'محادثة بالصوت', hint: 'اتكلم والميك بيسمعك', emoji: '🎙️', icon: Headphones, color: '#db2777' },
  { id: 'phrasebook', label: 'عبارات يومية', hint: 'جُمل بتستخدمها كل يوم', emoji: '💬', icon: Headphones, color: '#0891b2' },
  { id: 'sentences', label: 'جمل الأكاديمية', hint: 'جُمل إنجليزي جاهزة', emoji: '✨', icon: Sparkles, color: '#f59e0b' },
  { id: 'spelling-bee', label: 'تحدي التهجئة', hint: 'اسمع الكلمة واكتبها', emoji: '🐝', icon: Target, color: '#eab308' },
  { id: 'challenge-center', label: 'التحديات', hint: 'مهام يومية بنقاط', emoji: '🏆', icon: Trophy, needsLogin: true, color: '#16a34a' },
  { id: 'vocabulary-lab', label: 'معمل كلماتي', hint: 'كلماتك الشخصية', emoji: '🗂️', icon: BookOpen, needsLogin: true, color: '#6366f1' },
  { id: 'brand-profile', label: 'عن الأكاديمية', hint: 'مين إحنا وإيه فلسفتنا', emoji: '🏅', icon: Award, color: '#0ea5e9' },
  { id: 'study-plan', label: 'خطة المذاكرة', hint: 'رتّب مذاكرتك ولمّ التراكم', emoji: '🗓️', icon: CalendarCheck, needsLogin: true, color: '#0d9488' },
  { id: 'daily-life', label: 'مهامي اليومية', hint: 'روتينك وصلاتك', emoji: '🌤️', icon: CheckCircle2, needsLogin: true, color: '#f97316' },
];

export default function AcademyProgressionHub({ supabase, profile, onNavigate, onMessage, onError }: Props) {
  const [tool, setTool] = useState<ToolId>('practice');
  const current = useMemo(() => TOOLS.find((item) => item.id === tool) || TOOLS[0], [tool]);
  const needsLogin = Boolean(current.needsLogin && (!supabase || !profile));

  function renderTool(): ReactNode {
    if (needsLogin) {
      return (
        <div className="prog-login-card">
          <CheckCircle2 size={30} />
          <b>الأداة دي محتاجة حساب</b>
          <p>سجّل دخول بحسابك وأي حاجة عملتها هتتحفظ معاك.</p>
          <button type="button" className="primary" onClick={() => onNavigate('overview')}>ادخل من الرئيسية</button>
        </div>
      );
    }
    switch (tool) {
      case 'skills': return <AcademySkills onPractice={() => setTool('practice')} onNavigate={onNavigate} />;
      case 'flashcards': return <AcademyFlashcards />;
      case 'spelling-bee': return <AcademySpellingBee />;
      case 'phrasebook': return <AcademyPhrasebook />;
      case 'sentences': return <AcademySentences />;
      case 'speak-lab': return <AcademySpeakLab studentName={profile?.full_name?.split(' ')[0]} />;
      case 'challenge-center':
        return <AcademyChallengeCenter supabase={supabase} profile={profile} onMessage={onMessage} onError={onError} onNavigate={onNavigate} />;
      case 'vocabulary-lab':
        return <AcademyVocabularyLab supabase={supabase} studentId={profile?.id} onMessage={onMessage} onError={onError} />;
      case 'brand-profile': return <AcademyBrandProfile onNavigate={onNavigate} />;
      case 'study-plan': return <AcademyStudentHub tab="study-plan" profile={profile} supabase={supabase} />;
      case 'daily-life': return <AcademyDailyRoutine studentId={profile?.id} lang="ar" />;
      default: return <PracticeLab />;
    }
  }

  return (
    <div className="progression-hub" dir="rtl">
      <header className="prog-hero">
        <div className="prog-hero-art" aria-hidden="true">
          <span className="prog-blob b1" /><span className="prog-blob b2" /><span className="prog-blob b3" />
          <Rocket size={46} />
        </div>
        <div className="prog-hero-copy">
          <span className="eyebrow">PROGRESSION 🚀</span>
          <h1>مساري وتقدّمي</h1>
          <p>كل اللي بيطوّر مستواك في مكان واحد — اختار اللي يناسبك دلوقتي.</p>
          <div className="prog-hero-chips">
            <span>🎯 مهارات</span><span>🃏 مراجعة</span><span>🎙️ نطق</span><span>🏆 تحديات</span>
          </div>
        </div>
      </header>

      <AcademyWordOfDay compact />

      <nav className="prog-tabs" aria-label="أدوات التقدّم">
        {TOOLS.map((item) => {
          const Icon = item.icon;
          const active = item.id === tool;
          return (
            <button
              type="button"
              key={item.id}
              className={'prog-tab' + (active ? ' active' : '')}
              style={{ ['--tab-color' as string]: item.color }}
              onClick={() => setTool(item.id)}
              aria-pressed={active}
            >
              <span className="prog-tab-emoji" aria-hidden="true">{item.emoji}</span>
              <span className="prog-tab-copy">
                <b><Icon size={13} /> {item.label}</b>
                <small>{item.hint}</small>
              </span>
            </button>
          );
        })}
      </nav>

      <section className="prog-stage" style={{ ['--stage-color' as string]: current.color }} aria-live="polite">
        <div className="prog-stage-head">
          <span className="prog-stage-emoji" aria-hidden="true">{current.emoji}</span>
          <div><b>{current.label}</b><small>{current.hint}</small></div>
          <button type="button" className="prog-stage-back" onClick={() => onNavigate('overview')}>الرئيسية</button>
        </div>
        <Suspense fallback={<div className="prog-loading"><CalendarCheck size={18} /> جارٍ تحميل الأداة…</div>}>
          {renderTool()}
        </Suspense>
      </section>
    </div>
  );
}
