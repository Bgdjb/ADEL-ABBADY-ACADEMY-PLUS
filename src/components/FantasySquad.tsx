import { useCallback, useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Crown, RefreshCw, ShieldCheck, Star, Trash2, TrendingUp, Trophy, Users } from 'lucide-react';

/**
 * FANTASY ELABBADY — Premier-League style squad game for the academy.
 *
 * Students pick a five-player squad inside a budget, nominate a captain (double
 * points) and score from real classroom activity:
 * exam > homework > class questions > attendance.
 */

export type FantasyKind = 'exam' | 'homework' | 'class-question' | 'attendance' | 'challenge' | 'bonus';

export type FantasyRule = { kind: FantasyKind; label: string; emoji: string; points: number; note: string };

export const FANTASY_RULES: FantasyRule[] = [
  { kind: 'exam', label: 'الامتحان', emoji: '📝', points: 25, note: 'أعلى وزن — امتحان مصحح' },
  { kind: 'homework', label: 'الواجب', emoji: '📚', points: 10, note: 'واجب مسلّم ومصحح' },
  { kind: 'class-question', label: 'أسئلة الحصة', emoji: '🙋', points: 6, note: 'إجابة صحيحة في الحصة' },
  { kind: 'attendance', label: 'الحضور', emoji: '✅', points: 4, note: 'حضور الحصة كاملة' },
  { kind: 'challenge', label: 'التحديات', emoji: '🎯', points: 8, note: 'تحدي تعليمي مكتمل' },
  { kind: 'bonus', label: 'مكافأة المدرّس', emoji: '⭐', points: 0, note: 'نقاط يدوية بسبب موثّق' },
];

export const SQUAD_SIZE = 5;
export const SQUAD_BUDGET = 100;
export const rulePoints = (kind: FantasyKind) => FANTASY_RULES.find((rule) => rule.kind === kind)?.points ?? 0;
export const priceOf = (points: number) => Math.min(13, Math.max(4.5, Math.round((4.5 + points / 20) * 10) / 10));

export type FantasyPlayer = { student_id: string; full_name: string; grade_level?: string; total_points: number };
export type FantasyEvent = {
  id: string;
  studentId: string;
  studentName: string;
  grade: string;
  kind: FantasyKind;
  amount: number;
  note?: string;
  at: string;
};

const demoRoster: FantasyPlayer[] = [
  { student_id: 'demo-1', full_name: 'يوسف عادل', total_points: 128 },
  { student_id: 'demo-2', full_name: 'مريم حسن', total_points: 141 },
  { student_id: 'demo-3', full_name: 'عمر خالد', total_points: 96 },
  { student_id: 'demo-4', full_name: 'سلمى إبراهيم', total_points: 118 },
  { student_id: 'demo-5', full_name: 'زياد مصطفى', total_points: 74 },
  { student_id: 'demo-6', full_name: 'نور الدين', total_points: 155 },
  { student_id: 'demo-7', full_name: 'حبيبة سامي', total_points: 88 },
  { student_id: 'demo-8', full_name: 'أحمد فتحي', total_points: 102 },
  { student_id: 'demo-9', full_name: 'جنى وليد', total_points: 66 },
  { student_id: 'demo-10', full_name: 'مالك أشرف', total_points: 134 },
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = typeof window === 'undefined' ? null : window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeJson(key: string, value: unknown) {
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage is optional */
  }
}

type Props = {
  grade: string;
  players: FantasyPlayer[];
  isTeacher: boolean;
  myId?: string;
  onMessage: (message: string) => void;
};

export default function FantasySquad({ grade, players, isTeacher, myId, onMessage }: Props) {
  const eventsKey = 'adel-fantasy-events-' + grade;
  const squadKey = 'adel-fantasy-squad-' + grade + '-' + (myId || 'guest');

  const [events, setEvents] = useState<FantasyEvent[]>(() => readJson<FantasyEvent[]>(eventsKey, []));
  const [squad, setSquad] = useState<string[]>(() => readJson<string[]>(squadKey, []));
  const [captain, setCaptain] = useState<string>(() => readJson<string>(squadKey + '-captain', ''));
  const [kind, setKind] = useState<FantasyKind>('class-question');
  const [target, setTarget] = useState('');
  const [amount, setAmount] = useState('1');
  const [note, setNote] = useState('');
  const [showRecorder, setShowRecorder] = useState(false);
  const [toast, setToast] = useState('');

  const roster = useMemo<FantasyPlayer[]>(() => {
    const list = players.filter((player) => player && player.student_id);
    return list.length ? list : demoRoster;
  }, [players]);

  const localPoints = useMemo(() => {
    const map = new Map<string, number>();
    for (const event of events) {
      if (event.grade && event.grade !== grade) continue;
      map.set(event.studentId, (map.get(event.studentId) || 0) + rulePoints(event.kind) * Math.max(1, event.amount));
    }
    return map;
  }, [events, grade]);

  const board = useMemo(() => {
    return roster
      .map((player) => {
        const total = Number(player.total_points || 0) + (localPoints.get(player.student_id) || 0);
        return { ...player, total_points: total, price: priceOf(total) };
      })
      .sort((a, b) => b.total_points - a.total_points);
  }, [roster, localPoints]);

  const spent = useMemo(() => squad.reduce((sum, id) => sum + (board.find((player) => player.student_id === id)?.price || 0), 0), [squad, board]);
  const remaining = Math.round((SQUAD_BUDGET - spent) * 10) / 10;
  const squadPlayers = useMemo(() => squad.map((id) => board.find((player) => player.student_id === id)).filter(Boolean) as (FantasyPlayer & { price: number })[], [squad, board]);
  const squadPoints = useMemo(() => squadPlayers.reduce((sum, player) => sum + player.total_points + (player.student_id === captain ? player.total_points : 0), 0), [squadPlayers, captain]);

  useEffect(() => { writeJson(eventsKey, events); }, [eventsKey, events]);
  useEffect(() => { writeJson(squadKey, squad); writeJson(squadKey + '-captain', captain); }, [squadKey, squad, captain]);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(''), 1800); return () => window.clearTimeout(timer); }, [toast]);

  const refresh = useCallback(() => {
    setEvents(readJson<FantasyEvent[]>(eventsKey, []));
    setSquad(readJson<string[]>(squadKey, []));
    setCaptain(readJson<string>(squadKey + '-captain', ''));
    setToast('تم تحديث الفريق والنقاط');
  }, [eventsKey, squadKey]);

  const togglePlayer = (player: { student_id: string; price: number }) => {
    if (squad.includes(player.student_id)) {
      setSquad((current) => current.filter((id) => id !== player.student_id));
      if (captain === player.student_id) setCaptain('');
      return;
    }
    if (squad.length >= SQUAD_SIZE) { setToast('فريقك مكتمل — شيل لاعب الأول'); return; }
    if (player.price > remaining) { setToast('الميزانية مش كافية — شوف لاعب أرخص'); return; }
    setSquad((current) => [...current, player.student_id]);
    setToast('تمت إضافة اللاعب لفريقك');
  };

  const recordEvent = () => {
    if (!target) { setToast('اختار الطالب الأول'); return; }
    const student = board.find((player) => player.student_id === target);
    const count = Math.max(1, Math.min(20, Math.floor(Number(amount) || 1)));
    const event: FantasyEvent = {
      id: 'ev-' + Date.now(),
      studentId: target,
      studentName: student?.full_name || 'طالب',
      grade,
      kind,
      amount: count,
      note: note.trim(),
      at: new Date().toISOString(),
    };
    setEvents((current) => [event, ...current].slice(0, 400));
    setNote('');
    onMessage(`تم تسجيل نقاط ${FANTASY_RULES.find((rule) => rule.kind === kind)?.label} لـ ${event.studentName}`);
    setToast(`+${rulePoints(kind) * count} نقطة`);
  };

  return (
    <section className="fantasy-squad" dir="rtl">
      <div className="fantasy-section-title">
        <div><span className="fantasy-kicker">PICK YOUR TEAM</span><h2>أنت المدير الفني — اختار فريقك</h2></div>
        <span>٥ لاعبين · ميزانية {SQUAD_BUDGET} نقطة سعر · الكابتن ×٢</span>
      </div>

      <div className="fantasy-rule-cards">
        {FANTASY_RULES.map((rule) => (
          <div key={rule.kind} className={'fantasy-rule-card ' + rule.kind}>
            <span aria-hidden="true">{rule.emoji}</span>
            <b>{rule.label}</b>
            <strong>{rule.points ? '+' + rule.points : 'يدوي'}</strong>
            <small>{rule.note}</small>
          </div>
        ))}
      </div>

      <div className="fantasy-squad-bar">
        <div><Users size={16}/><b>{squad.length}/{SQUAD_SIZE}</b><small>لاعبين</small></div>
        <div><Award size={16}/><b>{Math.round(spent * 10) / 10}</b><small>مصروف</small></div>
        <div><TrendingUp size={16}/><b>{remaining}</b><small>متاح</small></div>
        <div><Trophy size={16}/><b>{squadPoints}</b><small>نقاط فريقي</small></div>
        <button type="button" className="fantasy-refresh" onClick={refresh}><RefreshCw size={15}/> تحديث</button>
      </div>

      {squadPlayers.length > 0 && (
        <div className="fantasy-squad-pitch">
          {squadPlayers.map((player) => (
            <article key={player.student_id} className={player.student_id === captain ? 'is-captain' : ''}>
              <div className="fantasy-shirt">{player.student_id === captain ? <Crown size={16}/> : <ShieldCheck size={16}/>}</div>
              <b>{player.full_name}</b>
              <small>{player.total_points} نقطة · {player.price}</small>
              <div className="fantasy-shirt-actions">
                <button type="button" onClick={() => setCaptain(player.student_id)} title="اجعله كابتن">{player.student_id === captain ? 'كابتن' : 'كابتن'}</button>
                <button type="button" onClick={() => togglePlayer(player)} title="شيله من الفريق"><Trash2 size={12}/></button>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="fantasy-market">
        {board.map((player) => {
          const picked = squad.includes(player.student_id);
          const tooExpensive = !picked && player.price > remaining;
          return (
            <button type="button" key={player.student_id} className={'fantasy-market-card' + (picked ? ' picked' : '') + (tooExpensive ? ' blocked' : '')} onClick={() => togglePlayer(player)}>
              <b>{player.full_name}</b>
              <small>{player.total_points} نقطة</small>
              <strong>{player.price}</strong>
              {picked && <em><CheckCircle2 size={13}/> في فريقك</em>}
            </button>
          );
        })}
      </div>

      {isTeacher && (
        <div className="fantasy-admin-panel">
          <div className="fantasy-admin-heading"><Star/><div><b>تسجيل نشاط الحصة</b><small>حضور، واجب، امتحان، أو سؤال في الحصة — كل نوع له وزن مختلف.</small></div><button type="button" className="fantasy-secondary" onClick={() => setShowRecorder((value) => !value)}>{showRecorder ? 'إغلاق' : 'تسجيل'}</button></div>
          {showRecorder && (
            <div className="fantasy-form">
              <select value={kind} onChange={(event) => setKind(event.target.value as FantasyKind)}>
                {FANTASY_RULES.map((rule) => <option key={rule.kind} value={rule.kind}>{rule.emoji} {rule.label} · {rule.points || 'يدوي'}</option>)}
              </select>
              <select value={target} onChange={(event) => setTarget(event.target.value)}>
                <option value="">اختار الطالب</option>
                {board.map((player) => <option key={player.student_id} value={player.student_id}>{player.full_name}</option>)}
              </select>
              <input type="number" min={1} max={20} value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="العدد" />
              <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="ملاحظة (اختياري)" />
              <button type="button" onClick={recordEvent}>سجّل النقاط</button>
            </div>
          )}
          {events.length > 0 && (
            <ul className="fantasy-events">
              {events.slice(0, 6).map((event) => (
                <li key={event.id}>
                  <span>{FANTASY_RULES.find((rule) => rule.kind === event.kind)?.emoji}</span>
                  <b>{event.studentName}</b>
                  <small>{FANTASY_RULES.find((rule) => rule.kind === event.kind)?.label} × {event.amount} = +{rulePoints(event.kind) * event.amount}</small>
                  <button type="button" onClick={() => setEvents((current) => current.filter((item) => item.id !== event.id))} title="حذف"><Trash2 size={12}/></button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {toast && <div className="funny-toast" role="status">{toast}</div>}
    </section>
  );
}
