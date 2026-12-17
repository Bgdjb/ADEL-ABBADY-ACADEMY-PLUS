/**
 * اقتراحاتي للمنصة 💡 — مكان مستقل عن ملاحظات المذاكرة: الطالب/المدرس يكتب
 * فكرة أو مشكلة أو تحسين للمنصة نفسها، وتتحفظ على الجهاز (وفالسحابة لو متاحة)
 * وبتظهر له في قائمة يتابعها.
 */
import { useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';

type Kind = 'فكرة' | 'مشكلة' | 'تحسين';
type Suggestion = {
  id: string;
  kind: Kind;
  title: string;
  body: string;
  date: string;
  status: 'جديد' | 'تم الاطلاع';
};

const KINDS: Kind[] = ['فكرة', 'مشكلة', 'تحسين'];
const KEY = 'adel-platform-suggestions-v1';
const KIND_EMOJI: Record<Kind, string> = { فكرة: '💡', مشكلة: '🐞', تحسين: '✨' };

function readLocal(): Suggestion[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as Suggestion[]) : [];
  } catch {
    return [];
  }
}

export default function AcademySuggestions({
  supabase,
  profileId,
  profileName,
}: {
  supabase: SupabaseClient | null;
  profileId?: string;
  profileName?: string;
}) {
  const [items, setItems] = useState<Suggestion[]>([]);
  const [kind, setKind] = useState<Kind>('فكرة');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setItems(readLocal());
    let alive = true;
    async function loadCloud() {
      if (!supabase || !profileId) return;
      const { data, error } = await supabase
        .from('academy_platform_suggestions')
        .select('id,kind,title,body,created_at,status')
        .eq('author_id', profileId)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error || !Array.isArray(data) || !alive) return;
      const cloud: Suggestion[] = data.map((row: any) => ({
        id: String(row.id),
        kind: (KINDS.includes(row.kind) ? row.kind : 'فكرة') as Kind,
        title: String(row.title || ''),
        body: String(row.body || ''),
        date: row.created_at ? new Date(row.created_at).toLocaleDateString('ar-EG') : '',
        status: row.status === 'reviewed' ? 'تم الاطلاع' : 'جديد',
      }));
      setItems((current) => {
        const localOnly = current.filter((item) => item.id.startsWith('local-'));
        return [...cloud, ...localOnly].slice(0, 60);
      });
    }
    void loadCloud();
    return () => {
      alive = false;
    };
  }, [supabase, profileId]);

  function persist(next: Suggestion[]) {
    setItems(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next.slice(0, 60)));
    } catch {
      /* التخزين مقفول */
    }
  }

  async function submit() {
    const cleanTitle = title.trim();
    if (cleanTitle.length < 4 || busy) return;
    setBusy(true);
    setNote('');
    const record: Suggestion = {
      id: `local-${Date.now()}`,
      kind,
      title: cleanTitle,
      body: body.trim(),
      date: new Date().toLocaleDateString('ar-EG'),
      status: 'جديد',
    };
    let savedOnCloud = false;
    if (supabase && profileId) {
      const { error } = await supabase.from('academy_platform_suggestions').insert({
        author_id: profileId,
        author_name: profileName || null,
        kind,
        title: cleanTitle,
        body: body.trim() || null,
      });
      savedOnCloud = !error;
    }
    if (!savedOnCloud) persist([record, ...items]);
    else setItems((current) => [record, ...current]);
    setBusy(false);
    setTitle('');
    setBody('');
    setKind('فكرة');
    setNote(savedOnCloud ? '✅ وصل اقتراحك للأكاديمية' : '✅ محفوظ على جهازك');
  }

  async function remove(item: Suggestion) {
    if (!item.id.startsWith('local-') && supabase) {
      const { error } = await supabase.from('academy_platform_suggestions').delete().eq('id', item.id);
      if (error) {
        setNote('⚠️ مش قادر أحذف الاقتراح دلوقتي.');
        return;
      }
    }
    persist(items.filter((row) => row.id !== item.id));
  }

  return (
    <div className="academy-suggestions" dir="rtl">
      <header className="sug-hero">
        <div>
          <span className="eyebrow">PLATFORM IDEAS</span>
          <h2>اقتراحاتي للمنصة 💡</h2>
          <p>اكتب فكرة أو مشكلة أو تحسين للمنصة نفسها — مش ملاحظات المذاكرة.</p>
        </div>
        <div className="sug-hero-stats">
          <b>{items.length}</b>
          <small>اقتراح مسجّل</small>
        </div>
      </header>

      <section className="sug-form">
        <div className="sug-kinds">
          {KINDS.map((item) => (
            <button
              type="button"
              key={item}
              className={kind === item ? 'active' : ''}
              onClick={() => setKind(item)}
            >
              {KIND_EMOJI[item]} {item}
            </button>
          ))}
        </div>
        <label className="sug-field">
          <span>عنوان الاقتراح</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="مثال: عايز زر يفتح الواجب مباشرة" />
        </label>
        <label className="sug-field">
          <span>التفاصيل (اختياري)</span>
          <textarea rows={3} value={body} onChange={(event) => setBody(event.target.value)} placeholder="اشرح الفكرة في سطرين…" />
        </label>
        <div className="sug-actions">
          <button type="button" className="primary" onClick={() => { void submit(); }} disabled={title.trim().length < 4 || busy}>
            {busy ? 'جارٍ الإرسال…' : '📨 ابعت الاقتراح'}
          </button>
          {note && <span className="sug-note">{note}</span>}
        </div>
      </section>

      <section className="sug-list">
        <b>اقتراحاتك</b>
        {items.length === 0 ? (
          <p className="sug-empty">لسه مفيش اقتراحات — أول فكرة تكتبها هتظهر هنا.</p>
        ) : (
          <ul>
            {items.map((item) => (
              <li key={item.id}>
                <span className="sug-kind">{KIND_EMOJI[item.kind]}</span>
                <div>
                  <b>{item.title}</b>
                  <small>{item.kind} · {item.date} · {item.status}</small>
                  {item.body && <p>{item.body}</p>}
                </div>
                <button type="button" onClick={() => { void remove(item); }} aria-label="حذف الاقتراح">×</button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
