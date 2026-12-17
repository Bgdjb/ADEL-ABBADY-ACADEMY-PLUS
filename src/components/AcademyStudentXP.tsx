import { useEffect, useMemo, useState } from 'react';
import { Award, Flame, Lock, Sparkles, Star, Trophy } from 'lucide-react';
import { addXp, badgeList, getXpState, levelOf, nextBadge, streakOf, touchDay } from '../lib/studentXp';
import type { XpState } from '../lib/studentXp';

/**
 * لوحة نقاط الطالب 🏅 — مستويات + شارات + سلسلة أيام.
 * كل حاجة على جهاز الطالب، فمفيش أي بيانات شخصية بتطلع للسيرفر.
 */
export default function AcademyStudentXP({ name, compact = false }: { name?: string; compact?: boolean }) {
  const [state, setState] = useState<XpState>(() => getXpState());
  const [toast, setToast] = useState('');

  useEffect(() => {
    touchDay();
    setState(getXpState());
    const onXp = (event: Event) => {
      const detail = (event as CustomEvent<{ gained: number; reason?: string; levelUp?: boolean; newBadges?: string[] }>).detail;
      setState(getXpState());
      const messages: string[] = [];
      if (detail?.gained) messages.push(`+${detail.gained} نقطة ✨`);
      if (detail?.levelUp) messages.push('طلعت مستوى جديد! 🏆');
      if (detail?.newBadges?.length) messages.push(`شارة جديدة: ${badgeList(getXpState()).filter((b) => detail.newBadges?.includes(b.id)).map((b) => `${b.emoji} ${b.name}`).join(' · ')}`);
      if (!messages.length) return;
      setToast(messages.join(' — '));
      window.setTimeout(() => setToast(''), 5200);
    };
    window.addEventListener('adel-student-xp', onXp);
    return () => window.removeEventListener('adel-student-xp', onXp);
  }, []);

  const level = useMemo(() => levelOf(state.xp), [state.xp]);
  const streak = useMemo(() => streakOf(state.days), [state.days]);
  const badges = useMemo(() => badgeList(state), [state]);
  const next = useMemo(() => nextBadge(state), [state]);
  const unlocked = badges.filter((badge) => badge.unlocked).length;
  const ring = 2 * Math.PI * 34;

  if (compact) {
    return (
      <div className="xp-compact" dir="rtl" title={`مستوى ${level.level} · ${state.xp} نقطة`}>
        <span className="xp-compact-rank">L{level.level}</span>
        <div className="xp-compact-bar"><i style={{ width: level.percent + '%' }} /></div>
        <span className="xp-compact-streak">🔥 {streak}</span>
        {toast && <span className="xp-toast" role="status">{toast}</span>}
      </div>
    );
  }

  return (
    <section className="xp-card" dir="rtl" aria-label="نقاطك ومستواك">
      {toast && <div className="xp-toast" role="status">{toast}</div>}
      <div className="xp-head">
        <div className="xp-ring">
          <svg viewBox="0 0 80 80" aria-hidden="true">
            <circle cx="40" cy="40" r="34" className="xp-ring-track" />
            <circle
              cx="40"
              cy="40"
              r="34"
              className="xp-ring-fill"
              strokeDasharray={ring}
              strokeDashoffset={ring - (ring * level.percent) / 100}
              transform="rotate(-90 40 40)"
            />
          </svg>
          <div className="xp-ring-copy">
            <b>{level.level}</b>
            <small>مستوى</small>
          </div>
        </div>
        <div className="xp-head-copy">
          <span className="eyebrow">YOUR PROGRESS</span>
          <h3>{name ? `برافو يا ${name} 👏` : 'تقدمك في الأكاديمية 🏅'}</h3>
          <p>
            إنت في مستوى <b>{level.name}</b> — فاضلك <b>{level.needed - level.inLevel}</b> نقطة وتطلع للمستوى اللي بعده.
          </p>
          <div className="xp-stats">
            <span><b>{state.xp}</b><small>نقطة</small></span>
            <span><b>🔥 {streak}</b><small>أيام ورا بعض</small></span>
            <span><b>{state.lessons}</b><small>درس</small></span>
            <span><b>{unlocked}/{badges.length}</b><small>شارة</small></span>
          </div>
        </div>
      </div>

      <div className="xp-bar">
        <i style={{ width: level.percent + '%' }} />
        <span>{level.percent}%</span>
      </div>

      {next ? (
        <div className="xp-next">
          <Sparkles size={16} />
          <div>
            <b>الشارة الجاية: {next.emoji} {next.name}</b>
            <small>{next.hint}</small>
          </div>
          <Flame size={18} className="xp-next-flame" />
        </div>
      ) : (
        <div className="xp-next done">
          <Trophy size={16} />
          <div>
            <b>جمعت كل الشارات! 🎉</b>
            <small>كمّل دروسك عشان تحافظ على مستواك.</small>
          </div>
        </div>
      )}

      <div className="xp-badges">
        {badges.map((badge) => (
          <div key={badge.id} className={badge.unlocked ? 'xp-badge unlocked' : 'xp-badge'} title={badge.unlocked ? badge.name : `مقفولة — ${badge.hint}`}>
            <span className="xp-badge-emoji" aria-hidden="true">{badge.unlocked ? badge.emoji : <Lock size={15} />}</span>
            <b>{badge.name}</b>
            <small>{badge.unlocked ? 'اتفتحت ✅' : badge.hint}</small>
          </div>
        ))}
      </div>

      <div className="xp-actions">
        <button type="button" className="ws-action" onClick={() => addXp(5, 'bonus')}>
          <Star size={15} /> خُد ٥ نقاط لمراجعتك النهاردة
        </button>
        <span className="xp-note"><Award size={14} /> النقاط بتتجمع لما تخلص درس (+١٠) أو تسلّم واجب (+٣٠) أو تنجح في امتحان (+٥٠).</span>
      </div>
    </section>
  );
}
