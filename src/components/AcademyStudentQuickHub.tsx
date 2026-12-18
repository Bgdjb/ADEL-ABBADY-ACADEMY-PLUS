import { ArrowLeft, CalendarClock, ClipboardList, PlayCircle, Sparkles, Target, Trophy } from 'lucide-react';
import type { SupabaseClient } from '@supabase/supabase-js';
import AcademyMinuteChallenge from './AcademyMinuteChallenge';

type Assignment = { id: string; title: string; due_at?: string | null; max_score?: number | null; course_id?: string | null };

type Props = {
  name?: string;
  coursesCount: number;
  assignments?: Assignment[];
  onNavigate: (tab: string) => void;
  studentId?: string | null;
  supabase?: SupabaseClient | null;
};

const CHOICES = [
  { id: 'practice', title: 'مراجعة هادية', hint: 'سؤال صعب؟ خُد نفسك واسأل.', art: './heroes/study-hero-a.webp?v=5', emoji: '🛡️' },
  { id: 'exam-bank', title: 'امتحن نفسك', hint: 'شوية أسئلة كل يوم وخلاص.', art: './heroes/study-hero-b.webp?v=5', emoji: '🧪' },
  { id: 'notes', title: 'اكتب ملاحظاتك', hint: 'اللي بتكتبه بيفضل معاك.', art: './heroes/study-hero-c.webp?v=5', emoji: '📝' },
];

const TILES = [
  { id: 'my-learning', title: 'كمّل الكورس', hint: 'فيديوهات ودروسك بالترتيب', emoji: '🎬', art: './heroes/ironman-hero.webp?v=5', Icon: PlayCircle },
  { id: 'my-assignments', title: 'واجباتي', hint: 'سلّم واجبك في دوسة', emoji: '📝', art: './heroes/deadpool-hero.webp?v=5', Icon: ClipboardList },
  { id: 'exams', title: 'الامتحانات', hint: 'امتحن نفسك واعرف درجتك', emoji: '🧪', art: './heroes/batman-hero.webp?v=5', Icon: Target },
  { id: 'practice', title: 'تدريب سريع', hint: '٣ دقايق مذاكرة لطيفة', emoji: '⚡', art: './heroes/hero-team.webp?v=5', Icon: Sparkles },
  { id: 'achievements', title: 'نقاطي', hint: 'شوف تقدمك ومكافآتك', emoji: '🏆', art: './heroes/hero-4.webp?v=5', Icon: Trophy },
];

function dueLabel(value?: string | null): { text: string; tone: 'soon' | 'late' | 'normal' | 'none' } {
  if (!value) return { text: 'من غير موعد', tone: 'none' };
  const due = new Date(value).getTime();
  if (Number.isNaN(due)) return { text: 'من غير موعد', tone: 'none' };
  const days = Math.ceil((due - Date.now()) / 86400000);
  if (days < 0) return { text: 'فات الموعد — سلّمه بسرعة', tone: 'late' };
  if (days === 0) return { text: 'النهاردة آخر يوم', tone: 'soon' };
  if (days === 1) return { text: 'باقي يوم واحد', tone: 'soon' };
  return { text: `باقي ${days.toLocaleString('ar-EG')} يوم`, tone: 'normal' };
}

/** 🏠 بداية الطالب — كل اللي محتاجه في صف واحد بالصور، والواجبات على بعد دوسة. */
export default function AcademyStudentQuickHub({ name, coursesCount, assignments = [], onNavigate, studentId, supabase }: Props) {
  const upcoming = [...assignments]
    .sort((a, b) => {
      const first = a.due_at ? new Date(a.due_at).getTime() : Number.MAX_SAFE_INTEGER;
      const second = b.due_at ? new Date(b.due_at).getTime() : Number.MAX_SAFE_INTEGER;
      return first - second;
    })
    .slice(0, 3);

  return (
    <section className="qh" dir="rtl" aria-label="ابدأ من هنا">
      <header className="qh-head">
        <div>
          <span className="eyebrow">START HERE</span>
          <h3>ابدأ من هنا{name ? ` يا ${name}` : ''} 👋</h3>
          <p>{coursesCount ? `عندك ${coursesCount.toLocaleString('ar-EG')} كورس جاهز — اختار اللي تحبه وابدأ.` : 'كل حاجتك هتظهر هنا أول ما المستر ينشر الكورسات.'}</p>
        </div>
        <span className="qh-badge">🎯 خطوة واحدة وتبدأ</span>
      </header>

      <div className="qh-tiles">
        {TILES.map((tile) => (
          <button type="button" key={tile.id} className="qh-tile" onClick={() => onNavigate(tile.id)}>
            <img src={tile.art} alt="" loading="lazy" />
            <span className="qh-tile-emoji">{tile.emoji}</span>
            <span className="qh-tile-copy">
              <b><tile.Icon size={15} /> {tile.title}</b>
              <small>{tile.hint}</small>
            </span>
            {tile.id === 'my-assignments' && assignments.length > 0 && <span className="qh-count">{assignments.length.toLocaleString('ar-EG')}</span>}
            <ArrowLeft className="qh-tile-arrow" size={16} />
          </button>
        ))}
      </div>

      <section className="qh-choose" aria-label="اختار مغامرتك">
        <header>
          <b>اختار مغامرتك 🦸‍♂️</b>
          <small>٣ طرق للمذاكرة — دوس على اللي يناسبك.</small>
        </header>
        <div className="qh-choose-grid">
          {CHOICES.map((choice) => (
            <button type="button" key={choice.id} className="qh-choose-card" onClick={() => onNavigate(choice.id)}>
              <img src={choice.art} alt="" loading="lazy" />
              <span className="qh-choose-copy">
                <b>{choice.emoji} {choice.title}</b>
                <small>{choice.hint}</small>
              </span>
              <span className="qh-choose-go" aria-hidden="true">يلا ←</span>
            </button>
          ))}
        </div>
      </section>

      <AcademyMinuteChallenge studentId={studentId} supabase={supabase} />

      <section className="qh-due">
        <header>
          <b><CalendarClock size={16} /> واجبات مستحقة</b>
          {assignments.length > 0 && <button type="button" onClick={() => onNavigate('my-assignments')}>كل الواجبات ({assignments.length.toLocaleString('ar-EG')})</button>}
        </header>
        {upcoming.length ? (
          <ul>
            {upcoming.map((assignment) => {
              const due = dueLabel(assignment.due_at);
              return (
                <li key={assignment.id}>
                  <button type="button" onClick={() => onNavigate('my-assignments')}>
                    <span className="qh-due-icon">📝</span>
                    <span className="qh-due-text">
                      <b>{assignment.title}</b>
                      <small className={`qh-chip ${due.tone}`}>{due.text}</small>
                    </span>
                    <span className="qh-due-cta">سلّم ←</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="qh-empty">مفيش واجبات مستحقة دلوقتي 👌 كمّل فيديو أو جرّب تدريب سريع.</p>
        )}
      </section>
    </section>
  );
}
