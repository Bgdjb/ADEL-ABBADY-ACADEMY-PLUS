import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Copy, Loader2, Save, Shuffle, Sparkles, WandSparkles } from 'lucide-react';
import CourseCoverArt from './CourseCoverArt';
import {
  COMIC_LAYOUTS, COMIC_PALETTES, COMIC_SCENES, comicSpecFor, coverPromptFor, normalizeSpec, paletteFor,
} from '../lib/comicCover';
import type { ComicSpec } from '../lib/comicCover';
import { coursesMissingCover } from '../lib/autoKnowledge';

type Props = {
  supabase: SupabaseClient | null;
  onMessage?: (message: string) => void;
  onError?: (message: string) => void;
};

type CourseRow = { id: string; title: string; description?: string | null; subject?: string | null; grade_level?: string | null; school_year?: string | null; academic_term?: string | null; cover_spec?: unknown };

/** 🎨 استوديو الأغلفة — المستر يولّد غلاف كوميكس بالذكاء الاصطناعي لكل كورس ويحفظه. */
export default function AcademyCoverStudio({ supabase, onMessage, onError }: Props) {
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [courseId, setCourseId] = useState('');
  const [spec, setSpec] = useState<ComicSpec | null>(null);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState('');
  const [direction, setDirection] = useState('');
  const [auto, setAuto] = useState<{ running: boolean; note: string }>({ running: false, note: '' });
  const autoRan = useRef(false);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    (async () => {
      const { data } = await supabase
        .from('courses')
        .select('id,title,description,subject,grade_level,school_year,academic_term,cover_spec')
        .order('created_at', { ascending: false })
        .limit(200);
      if (!alive) return;
      const list = (data || []) as CourseRow[];
      setCourses(list);
      setCourseId((current) => current || list[0]?.id || '');
    })();
    return () => {
      alive = false;
    };
  }, [supabase]);

  const course = useMemo(() => courses.find((row) => row.id === courseId) || null, [courses, courseId]);

  useEffect(() => {
    if (!course) {
      setSpec(null);
      return;
    }
    setSpec(comicSpecFor(course));
    setNote('');
  }, [course?.id]);

  /** بيطلب غلاف واحد بالذكاء الاصطناعي ويحفظه على الكورس. */
  const designCoverFor = useCallback(async (target: CourseRow): Promise<boolean> => {
    if (!supabase) return false;
    try {
      const response = await supabase.functions.invoke('academy-cover', {
        body: {
          title: target.title,
          subject: target.subject || 'English',
          grade: target.grade_level || '',
          description: target.description || '',
          topics: target.title,
        },
      });
      let payload: any = response.data || null;
      const context: any = (response.error as any)?.context;
      if (!payload && context && typeof context.clone === 'function') {
        try {
          payload = await context.clone().json();
        } catch {
          payload = null;
        }
      }
      if (!payload?.spec) return false;
      const generated = normalizeSpec(payload.spec, comicSpecFor(target));
      const { error } = await supabase.from('courses').update({ cover_spec: generated, cover_style: generated.layout }).eq('id', target.id);
      if (error) return false;
      setCourses((current) => current.map((row) => (row.id === target.id ? { ...row, cover_spec: generated } : row)));
      return true;
    } catch {
      return false;
    }
  }, [supabase]);

  /** تلقائي: أي كورس لسه من غير غلاف بيتولّد له غلاف كوميكس بالذكاء الاصطناعي لوحده. */
  useEffect(() => {
    if (!supabase || autoRan.current) return;
    const queue = coursesMissingCover(courses, 6);
    if (!queue.length) return;
    autoRan.current = true;
    let cancelled = false;
    (async () => {
      setAuto({ running: true, note: `بصمّم أغلفة ${queue.length} كورس تلقائيًا…` });
      let saved = 0;
      for (let index = 0; index < queue.length; index += 1) {
        if (cancelled) break;
        const target = queue[index];
        setAuto({ running: true, note: `بصمّم غلاف "${target.title}" (${index + 1}/${queue.length})…` });
        if (await designCoverFor(target)) saved += 1;
      }
      if (!cancelled) {
        setAuto({ running: false, note: saved ? `✅ اتولّد ${saved} غلاف بالذكاء الاصطناعي تلقائيًا.` : 'مقدرتش أولّد أغلفة جديدة دلوقتي — جرّب بعد شوية.' });
        if (saved) onMessage?.(`اتولّد ${saved} غلاف بالذكاء الاصطناعي تلقائيًا 🎨`);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [supabase, courses, onMessage, designCoverFor]);

  const patch = useCallback((next: Partial<ComicSpec>) => {
    setSpec((current) => (current ? { ...current, ...next } : current));
  }, []);

  /** ولّد أغلفة لكل الكورسات اللي لسه من غير غلاف — كل واحد مختلف حسب محتواه وسنته. */
  async function designAllMissing() {
    if (!supabase) return;
    const missing = courses.filter((row) => !row.cover_spec);
    if (!missing.length) {
      setAuto({ running: false, note: 'كل الكورسات عندها أغلفة — تمام كده ✅' });
      return;
    }
    setAuto({ running: true, note: `بصمّم أغلفة ${missing.length} كورس…` });
    let saved = 0;
    for (let index = 0; index < missing.length; index += 1) {
      const target = missing[index];
      setAuto({ running: true, note: `بصمّم غلاف «${target.title}» (${index + 1}/${missing.length})…` });
      if (await designCoverFor(target)) saved += 1;
    }
    setAuto({ running: false, note: saved ? `✅ اتولّد ${saved} غلاف مختلف بالذكاء الاصطناعي.` : 'مقدرتش أولّد أغلفة جديدة دلوقتي — جرّب بعد شوية.' });
    if (saved) onMessage?.(`اتولّد ${saved} غلاف مختلف بالذكاء الاصطناعي 🎨`);
  }

  function shuffle() {
    const layouts = COMIC_LAYOUTS.map((item) => item.id);
    const scenes = COMIC_SCENES.map((item) => item.id);
    setSpec((current) => {
      const base = current || (course ? comicSpecFor(course) : null);
      if (!base) return current;
      const nextLayout = layouts[(layouts.indexOf(base.layout) + 1) % layouts.length];
      const nextScene = scenes[(scenes.indexOf(base.scene) + 1) % scenes.length];
      const nextPalette = COMIC_PALETTES[(COMIC_PALETTES.findIndex((item) => item.id === base.palette) + 1) % COMIC_PALETTES.length];
      return { ...base, layout: nextLayout, scene: nextScene as ComicSpec['scene'], palette: nextPalette.id };
    });
    setNote('شكل جديد — كرر لحد ما تعجبك.');
  }

  async function generateWithAi() {
    if (!supabase || !course) return;
    setBusy(true);
    setNote('');
    try {
      const response = await supabase.functions.invoke('academy-cover', {
        body: {
          title: course.title,
          subject: course.subject || 'English',
          grade: course.grade_level || '',
          description: String(course.description || ''),
          ...(direction.trim() ? { direction: direction.trim() } : {}),
        },
      });
      let payload: any = response.data || null;
      const context: any = (response.error as any)?.context;
      if (!payload && context && typeof context.clone === 'function') {
        try {
          payload = await context.clone().json();
        } catch {
          payload = null;
        }
      }
      if (payload?.error || !payload?.spec) throw new Error(payload?.error || 'مقدرتش أولّد غلاف — جرّب تاني.');
      setSpec(normalizeSpec(payload.spec, comicSpecFor(course)));
      setNote('🎨 الغلاف اتولّد بالذكاء الاصطناعي — تقدر تعدّل أي حاجة قبل الحفظ.');
      onMessage?.('الغلاف الجديد جاهز 🎨');
    } catch (error) {
      onError?.(error instanceof Error ? error.message : 'تعذر توليد الغلاف.');
    } finally {
      setBusy(false);
    }
  }

  async function saveCover() {
    if (!supabase || !course || !spec) return;
    setSaving(true);
    try {
      const { error } = await supabase.from('courses').update({ cover_spec: spec, cover_style: spec.layout }).eq('id', course.id);
      if (error) throw new Error(error.message);
      setCourses((current) => current.map((row) => (row.id === course.id ? { ...row, cover_spec: spec } : row)));
      setNote('✅ الغلاف اتحفظ على الكورس وظهر لكل الطلاب.');
      onMessage?.('الغلاف اتحفظ ✅');
    } catch (error) {
      onError?.(error instanceof Error ? error.message : 'تعذر حفظ الغلاف.');
    } finally {
      setSaving(false);
    }
  }

  async function copyPrompt() {
    if (!course || !spec) return;
    try {
      await navigator.clipboard.writeText(coverPromptFor(course, spec, direction.trim()));
      onMessage?.('نسخت برومبت الصورة — تقدر تستخدمه في أي مولّد صور.');
    } catch {
      onError?.('المتصفح رفض النسخ.');
    }
  }

  const palette = paletteFor(spec?.palette);

  return (
    <section className="cover-studio" dir="rtl">
      <header className="cs-hero">
        <div>
          <span className="eyebrow">COMIC COVER STUDIO · AI ART</span>
          <h2><WandSparkles size={22} /> استوديو أغلفة الكوميكس</h2>
          <p>كل كورس ياخد غلاف كوميكس مختلف — البطل بيصارع القاعدة أو الامتحان — بهوية الأكاديمية (تركواز + دهبي)، وبيتحرك على الكارت.</p>
        </div>
        <div className="cs-hero-emoji">{spec?.emoji || '🦸'}</div>
      </header>

      {(auto.running || auto.note) && (
        <div className={'kl-sync' + (auto.running ? ' running' : '')} role="status">
          {auto.running ? <Loader2 size={15} className="img2text-spin" /> : <Sparkles size={15} />}
          <span>{auto.note}</span>
        </div>
      )}

      <div className="cs-picker">
        <label>الكورس
          <select value={courseId} onChange={(event) => setCourseId(event.target.value)}>
            {!courses.length && <option value="">مفيش كورسات</option>}
            {courses.map((row) => <option key={row.id} value={row.id}>{row.title}</option>)}
          </select>
        </label>
        <label>شكل من عندك (اختياري)
          <input type="text" value={direction} dir="auto" onChange={(event) => setDirection(event.target.value)} placeholder="مثال: بطل بيضحك وهو بيضرب كتاب قواعد عملاق…" />
        </label>
        <button type="button" className="primary" disabled={!course || busy} onClick={() => void generateWithAi()}>
          {busy ? <Loader2 size={16} className="img2text-spin" /> : <Sparkles size={16} />} غلاف بالذكاء الاصطناعي
        </button>
        <button type="button" disabled={!course} onClick={shuffle}><Shuffle size={15} /> شكل تاني</button>
        <button type="button" disabled={auto.running} onClick={() => void designAllMissing()}>
          {auto.running ? <Loader2 size={15} className="img2text-spin" /> : <Sparkles size={15} />} ولّد لكل الكورسات
        </button>
        <button type="button" disabled={!course || saving} onClick={() => void saveCover()}>
          {saving ? <Loader2 size={15} className="img2text-spin" /> : <Save size={15} />} احفظ الغلاف
        </button>
        <button type="button" disabled={!course} onClick={() => void copyPrompt()}><Copy size={15} /> برومبت الصورة</button>
      </div>

      {course && spec ? (
        <div className="cs-body">
          <div className="cs-preview">
            <CourseCoverArt course={course} spec={spec} />
            <small>ده اللي الطالب هيشوفه على كارت الكورس · {palette.id}</small>
          </div>

          <div className="cs-controls">
            <div className="cs-group">
              <b>التخطيط</b>
              <div className="cs-chips">
                {COMIC_LAYOUTS.map((item) => (
                  <button type="button" key={item.id} className={spec.layout === item.id ? 'active' : ''} title={item.hint} onClick={() => patch({ layout: item.id })}>{item.label}</button>
                ))}
              </div>
            </div>

            <div className="cs-group">
              <b>الألوان</b>
              <div className="cs-swatches">
                {COMIC_PALETTES.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className={spec.palette === item.id ? 'active' : ''}
                    aria-label={item.id}
                    onClick={() => patch({ palette: item.id })}
                    style={{ background: `linear-gradient(135deg,${item.base},${item.accent})` }}
                  />
                ))}
              </div>
            </div>

            <div className="cs-group">
              <b>المشهد</b>
              <div className="cs-chips">
                {COMIC_SCENES.map((item) => (
                  <button type="button" key={item.id} className={spec.scene === item.id ? 'active' : ''} onClick={() => patch({ scene: item.id })}>{item.label}</button>
                ))}
              </div>
            </div>

            <label>كلمة الأكشن (إنجليزي)
              <input value={spec.action} maxLength={34} onChange={(event) => patch({ action: event.target.value.toUpperCase() })} />
            </label>
            <label>سطر عربي تحت الغلاف
              <input value={spec.tagline} maxLength={60} onChange={(event) => patch({ tagline: event.target.value })} />
            </label>
            <label>عنوان عربي كبير على الغلاف (مستوحى من الوصف)
              <input value={spec.headline || ''} maxLength={46} onChange={(event) => patch({ headline: event.target.value })} />
            </label>
            <label>جملة في بالونة كوميكس
              <input value={spec.quote || ''} maxLength={70} onChange={(event) => patch({ quote: event.target.value })} />
            </label>
            <div className="cs-two">
              <label>البطل
                <input value={spec.hero} maxLength={22} onChange={(event) => patch({ hero: event.target.value })} />
              </label>
              <label>الخصم
                <input value={spec.villain} maxLength={22} onChange={(event) => patch({ villain: event.target.value })} />
              </label>
              <label>إيموجي
                <input value={spec.emoji} maxLength={4} onChange={(event) => patch({ emoji: event.target.value })} />
              </label>
              <label>شارة (UNIT 3)
                <input value={spec.badge || ''} maxLength={16} onChange={(event) => patch({ badge: event.target.value.toUpperCase() })} />
              </label>
            </div>
          </div>
        </div>
      ) : (
        <p className="cs-empty">اختار كورس عشان تشوف الغلاف وتعدّله.</p>
      )}

      {note && <p className="cs-note">{note}</p>}
    </section>
  );
}
