import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  BookOpenText, Brain, FileText, Image as ImageIcon, Loader2, Save, Sparkles, Trash2, Upload, Video,
} from 'lucide-react';
import { chunkText, tokenize } from '../lib/knowledgeBase';
import { lessonsToSync, normalizeTranscript, syncSummary, videoKnowledgeTitle } from '../lib/autoKnowledge';
import type { VideoLesson } from '../lib/autoKnowledge';

type Props = {
  supabase: SupabaseClient | null;
  profileId?: string;
  onMessage?: (message: string) => void;
  onError?: (message: string) => void;
};

type Row = { id: string; title: string; kind: string; content: string; course_id: string | null; created_at: string };
type CourseRow = { id: string; title: string };

const KINDS = [
  { id: 'video', label: 'شرح فيديو', emoji: '🎬' },
  { id: 'image', label: 'صورة', emoji: '🖼️' },
  { id: 'pdf', label: 'PDF', emoji: '📄' },
  { id: 'text', label: 'نص/ملاحظات', emoji: '📝' },
];

/** 🧠 عقل الأكاديمية — المستر بيرفع شرحه (صور · PDF · ترانسكريبت · نص) والذكاء الاصطناعي يتعلم منه. */
export default function AcademyKnowledgeLab({ supabase, profileId, onMessage, onError }: Props) {
  const [rows, setRows] = useState<Row[]>([]);
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [courseId, setCourseId] = useState('');
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState('text');
  const [content, setContent] = useState('');
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [note, setNote] = useState('');
  const [filter, setFilter] = useState('');
  const [sync, setSync] = useState<{ running: boolean; done: number; total: number; note: string }>({ running: false, done: 0, total: 0, note: '' });
  const autoRan = useRef(false);

  const load = useCallback(async () => {
    if (!supabase) return;
    const [knowledge, courseList] = await Promise.all([
      supabase.from('academy_knowledge').select('id,title,kind,content,course_id,created_at').order('created_at', { ascending: false }).limit(60),
      supabase.from('courses').select('id,title').order('created_at', { ascending: false }).limit(200),
    ]);
    if (knowledge.error) onError?.('تعذر تحميل مكتبة المعرفة: ' + knowledge.error.message);
    else setRows((knowledge.data || []) as Row[]);
    if (!courseList.error) setCourses((courseList.data || []) as CourseRow[]);
  }, [supabase, onError]);

  useEffect(() => {
    void load();
  }, [load]);

  /** مزامنة تلقائية: بيسحب شرح فيديوهات يوتيوب ويعلّم البوت منه من غير أي زرار. */
  useEffect(() => {
    if (!supabase || !profileId || autoRan.current) return;
    autoRan.current = true;
    let cancelled = false;
    (async () => {
      const [lessonsResult, unitsResult, knownResult] = await Promise.all([
        supabase.from('lessons').select('id,title,unit_id,media_path,published').eq('published', true).not('media_path', 'is', null).limit(400),
        supabase.from('course_units').select('id,course_id').limit(400),
        supabase.from('academy_knowledge').select('lesson_id').not('lesson_id', 'is', null).limit(1000),
      ]);
      if (cancelled) return;
      const unitCourse = new Map<string, string>(((unitsResult.data || []) as any[]).map((row) => [String(row.id), String(row.course_id)]));
      const known = ((knownResult.data || []) as any[]).map((row) => String(row.lesson_id));
      const queue = lessonsToSync(((lessonsResult.data || []) as VideoLesson[]), known, 15);
      if (!queue.length) return;
      setSync({ running: true, done: 0, total: queue.length, note: 'بذاكر فيديوهات الكورس تلقائيًا…' });
      let saved = 0;
      let skipped = 0;
      for (const lesson of queue) {
        if (cancelled) break;
        try {
          const response = await supabase.functions.invoke('academy-video-knowledge', { body: { videoUrl: lesson.media_path } });
          let payload: any = response.data || null;
          const context: any = (response.error as any)?.context;
          if (!payload && context && typeof context.clone === 'function') {
            try {
              payload = await context.clone().json();
            } catch {
              payload = null;
            }
          }
          const text = normalizeTranscript(String(payload?.text || ''));
          if (text.length < 80) {
            skipped += 1;
          } else {
            const { error } = await supabase.from('academy_knowledge').insert({
              course_id: unitCourse.get(String(lesson.unit_id)) || null,
              lesson_id: lesson.id,
              title: videoKnowledgeTitle(lesson, String(payload?.title || '')),
              kind: 'video',
              content: text,
              created_by: profileId,
              published: true,
            });
            if (error) skipped += 1;
            else saved += 1;
          }
        } catch {
          skipped += 1;
        }
        if (!cancelled) setSync((current) => ({ ...current, done: current.done + 1, note: syncSummary(saved, skipped) }));
      }
      if (!cancelled) {
        setSync((current) => ({ ...current, running: false, note: syncSummary(saved, skipped) }));
        if (saved) {
          onMessage?.(`اتعلمت من ${saved} فيديو تلقائيًا 🎬`);
          await load();
        }
      }
    })().catch(() => {
      if (!cancelled) setSync((current) => ({ ...current, running: false, note: 'المزامنة التلقائية محتاجة اتصال بالسيرفر.' }));
    });
    return () => {
      cancelled = true;
    };
  }, [supabase, profileId, load, onMessage]);

  const stats = useMemo(() => {
    const chunks = rows.reduce((total, row) => total + chunkText(row.content).length, 0);
    const words = rows.reduce((total, row) => total + tokenize(row.content).length, 0);
    return { chunks, words, docs: rows.length };
  }, [rows]);

  const visible = useMemo(() => {
    const needle = filter.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((row) => `${row.title} ${row.content}`.toLowerCase().includes(needle));
  }, [rows, filter]);

  function fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('تعذر قراءة الملف.'));
      reader.readAsDataURL(file);
    });
  }

  async function readFiles(files: FileList | null) {
    if (!files || !files.length) return;
    if (!supabase) {
      onError?.('محتاج اتصال بالسيرفر لقراءة الملفات.');
      return;
    }
    setReading(true);
    setNote('');
    try {
      let collected = '';
      let lastKind = kind;
      for (const file of Array.from(files).slice(0, 5)) {
        const isPdf = file.type === 'application/pdf';
        if (!isPdf && !file.type.startsWith('image/')) continue;
        if (file.size > 5_500_000) {
          onError?.(`«${file.name}» أكبر من ٥ ميجا — صغّره وجرّب تاني.`);
          continue;
        }
        const dataUrl = await fileToDataUrl(file);
        const response = await supabase.functions.invoke('academy-ocr', { body: { image: dataUrl, mode: 'text' } });
        let payload: any = response.data || null;
        const context: any = (response.error as any)?.context;
        if (!payload && context && typeof context.clone === 'function') {
          try {
            payload = await context.clone().json();
          } catch {
            payload = null;
          }
        }
        const text = typeof payload?.text === 'string' ? payload.text.trim() : '';
        if (!text) {
          onError?.(payload?.error || `مقدرتش أقرأ «${file.name}» — جرّب ملف أوضح.`);
          continue;
        }
        collected += `${collected ? '\n\n' : ''}${text}`;
        lastKind = isPdf ? 'pdf' : 'image';
        if (!title.trim()) setTitle(file.name.replace(/\.[a-z0-9]+$/i, '').slice(0, 90));
      }
      if (collected) {
        setContent((current) => (current.trim() ? `${current}\n\n${collected}` : collected));
        setKind(lastKind);
        setNote('✅ اتقرأ الملف وحطّيت النص — راجع وعدّل قبل الحفظ.');
      }
    } catch (error) {
      onError?.(error instanceof Error ? error.message : 'تعذر قراءة الملف.');
    } finally {
      setReading(false);
    }
  }

  async function save() {
    if (!supabase || !profileId) return;
    if (!title.trim() || content.trim().length < 30) {
      onError?.('اكتب عنوان ومحتوى كافي (٣٠ حرف على الأقل) قبل الحفظ.');
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.from('academy_knowledge').insert({
        course_id: courseId || null,
        title: title.trim().slice(0, 120),
        kind,
        content: content.trim().slice(0, 60000),
        created_by: profileId,
        published: true,
      });
      if (error) throw new Error(error.message);
      setTitle('');
      setContent('');
      setNote('✅ الشرح اتحفظ — العبادي بوت بقى يستخدمه في إجاباته.');
      onMessage?.('اتعلمت من الشرح الجديد 🧠');
      await load();
    } catch (error) {
      onError?.(error instanceof Error ? error.message : 'تعذر حفظ الشرح.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: Row) {
    if (!supabase) return;
    if (!window.confirm(`حذف «${row.title}» من عقل الأكاديمية؟`)) return;
    const { error } = await supabase.from('academy_knowledge').delete().eq('id', row.id);
    if (error) onError?.('تعذر الحذف: ' + error.message);
    else {
      setRows((current) => current.filter((item) => item.id !== row.id));
      onMessage?.('اتحذف من عقل الأكاديمية.');
    }
  }

  return (
    <section className="knowledge-lab" dir="rtl">
      <header className="kl-hero">
        <div>
          <span className="eyebrow">ACADEMY BRAIN · LEARN FROM THE TEACHER</span>
          <h2><Brain size={22} /> عقل الأكاديمية</h2>
          <p>ارفع شرحك — صور، PDF، ترانسكريبت فيديو، أو نص — والعبادي بوت هيتعلم منه ويجاوب الطلاب بأسلوبك، ويستخدمه في توليد الأسئلة.</p>
        </div>
        <div className="kl-stats">
          <b>{stats.docs}</b><small>مصدر</small>
          <b>{stats.chunks}</b><small>جزء متعلم</small>
        </div>
      </header>

      {(sync.running || sync.note) && (
        <div className={'kl-sync' + (sync.running ? ' running' : '')} role="status">
          {sync.running ? <Loader2 size={15} className="img2text-spin" /> : <Sparkles size={15} />}
          <span>{sync.note}</span>
          {sync.total > 0 && <b>{sync.done}/{sync.total}</b>}
        </div>
      )}

      <div className="kl-grid">
        <section className="kl-form">
          <div className="kl-kinds">
            {KINDS.map((item) => (
              <button type="button" key={item.id} className={kind === item.id ? 'active' : ''} onClick={() => setKind(item.id)}>
                {item.emoji} {item.label}
              </button>
            ))}
          </div>

          <label>العنوان
            <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="مثال: شرح Present Perfect — الحصة ٣" maxLength={120} />
          </label>

          <label>الكورس (اختياري)
            <select value={courseId} onChange={(event) => setCourseId(event.target.value)}>
              <option value="">كل المنصة</option>
              {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
            </select>
          </label>

          <label className="kl-upload">
            <input type="file" accept="image/*,application/pdf" multiple onChange={(event) => { void readFiles(event.target.files); event.currentTarget.value = ''; }} hidden />
            <span>{reading ? <Loader2 size={16} className="img2text-spin" /> : <Upload size={16} />} {reading ? 'بقرأ الملف…' : 'ارفع صور أو PDF (٥ ملفات)'}</span>
          </label>

          <label className="kl-content">الشرح
            <textarea
              rows={9}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder={'الصق شرحك أو ترانسكريبت الفيديو، أو ارفع صورة/PDF فوق والنص هيمتلأ تلقائيًا…\nمثال: Present Perfect بنستخدمه لما الفعل بدأ في الماضي وله نتيجة في الحاضر.'}
            />
          </label>

          <div className="kl-actions">
            <button type="button" className="primary" disabled={busy} onClick={() => void save()}>
              {busy ? <Loader2 size={16} className="img2text-spin" /> : <Save size={16} />} علّم البوت من الشرح
            </button>
            <small><Sparkles size={13} /> بيتعلم الكلمات والمصطلحات وأسلوب الشرح.</small>
          </div>
          {note && <p className="kl-note">{note}</p>}
        </section>

        <section className="kl-list">
          <div className="kl-list-head">
            <b>اللي البوت اتعلمه</b>
            <input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="ابحث في الشرح…" />
          </div>
          {!visible.length && <p className="kl-empty"><BookOpenText size={20} /> لسه مفيش شرح محفوظ — ابدأ برفع حصة أو قاعدة.</p>}
          {visible.map((row) => (
            <article key={row.id} className="kl-row">
              <header>
                <b>{row.kind === 'video' ? <Video size={14} /> : row.kind === 'pdf' ? <FileText size={14} /> : row.kind === 'image' ? <ImageIcon size={14} /> : <BookOpenText size={14} />} {row.title}</b>
                <button type="button" onClick={() => void remove(row)} aria-label={`حذف ${row.title}`}><Trash2 size={14} /></button>
              </header>
              <p>{row.content.replace(/\s+/g, ' ').slice(0, 150)}…</p>
              <small>{new Date(row.created_at).toLocaleDateString('ar-EG')} · {chunkText(row.content).length} جزء</small>
            </article>
          ))}
        </section>
      </div>
    </section>
  );
}
