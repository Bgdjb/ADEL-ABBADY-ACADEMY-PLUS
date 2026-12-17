import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { BookOpen, CheckCircle2, Edit3, Pin, Plus, Save, Search, Trash2 } from 'lucide-react';

type Note = { id: string; text: string; color: string; pinned: boolean; updatedAt: string };
type Props = { studentId: string; supabase: SupabaseClient };
const colors = ['#5eead4', '#a78bfa', '#38bdf8', '#fbbf24', '#f472b6'];

export default function AcademyNotes({ studentId, supabase }: Props) {
  const key = 'adel-notes-' + studentId;
  const [notes, setNotes] = useState<Note[]>([]), [draft, setDraft] = useState(''), [editing, setEditing] = useState(''), [query, setQuery] = useState(''), [loaded, setLoaded] = useState(false), [status, setStatus] = useState('');
  useEffect(() => {
    let active = true;
    (async () => {
      let next: Note[] = [];
      try { const raw = localStorage.getItem(key); if (raw) next = JSON.parse(raw); } catch {}
      if (supabase) {
        try {
          const result = await supabase.from('academy_personal_workspaces').select('payload').eq('user_id', studentId).maybeSingle();
          if (result.data?.payload?.notes) next = result.data.payload.notes;
        } catch {}
      }
      if (active) { setNotes(Array.isArray(next) ? next : []); setLoaded(true); }
    })();
    return () => { active = false; };
  }, [key, studentId, supabase]);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(key, JSON.stringify(notes)); } catch {}
    const timer = window.setTimeout(async () => {
      if (!supabase) return;
      try {
        const current = await supabase.from('academy_personal_workspaces').select('payload').eq('user_id', studentId).maybeSingle();
        const payload = { ...(current.data?.payload || {}), notes };
        const result = await supabase.from('academy_personal_workspaces').upsert({ user_id: studentId, payload, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
        if (result.error) setStatus('الملاحظات محفوظة على الجهاز؛ تعذرت المزامنة.');
        else setStatus('تم حفظ الملاحظات ومزامنتها.');
      } catch { setStatus('الملاحظات محفوظة على الجهاز؛ تعذرت المزامنة.'); }
    }, 700);
    return () => window.clearTimeout(timer);
  }, [notes, loaded, key, studentId, supabase]);

  function add() {
    const text = draft.trim(); if (!text) return;
    const note: Note = { id: crypto.randomUUID(), text, color: colors[notes.length % colors.length], pinned: false, updatedAt: new Date().toISOString() };
    setNotes(current => [note, ...current]); setDraft('');
  }
  function update(id: string, text: string) {
    setNotes(current => current.map(note => note.id === id ? { ...note, text, updatedAt: new Date().toISOString() } : note)); setEditing('');
  }
  const visible = useMemo(() => notes.filter(note => note.text.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt)), [notes, query]);

  return <section className="academy-notes" dir="rtl">
    <header className="academy-notes-hero"><div><span className="eyebrow">MY NOTES</span><h2><BookOpen size={22} /> الملاحظات</h2><p>اكتب أفكارك ومراجعتك ونقاطك المهمة، وثبّتها عند الحاجة.</p></div><CheckCircle2 size={30} /></header>
    <form className="academy-notes-add" onSubmit={event => { event.preventDefault(); add(); }}><input value={draft} onChange={event => setDraft(event.target.value)} placeholder="اكتب ملاحظة جديدة..." maxLength={500} required /><button className="primary" disabled={!draft.trim()}><Plus size={16} /> إضافة</button></form>
    <label className="academy-notes-search"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="ابحث في الملاحظات..." /></label>
    <small className="academy-notes-status" role="status">{status}</small>
    <div className="academy-notes-list">{visible.length ? visible.map(note => <article key={note.id} className="academy-note" style={{ borderColor: note.color }}>
      <div className="academy-note-top"><button type="button" className={note.pinned ? 'active' : ''} onClick={() => setNotes(current => current.map(item => item.id === note.id ? { ...item, pinned: !item.pinned } : item))} aria-label={note.pinned ? 'إلغاء التثبيت' : 'تثبيت الملاحظة'}><Pin size={15} /></button><button type="button" onClick={() => setEditing(note.id)} aria-label="تعديل الملاحظة"><Edit3 size={15} /></button><button type="button" onClick={() => setNotes(current => current.filter(item => item.id !== note.id))} aria-label="حذف الملاحظة"><Trash2 size={15} /></button></div>
      {editing === note.id ? <form onSubmit={event => { event.preventDefault(); update(note.id, (event.currentTarget.elements.namedItem('note') as HTMLTextAreaElement).value); }}><textarea name="note" defaultValue={note.text} rows={3} maxLength={500} required /><button className="primary"><Save size={14} /> حفظ</button></form> : <p>{note.text}</p>}
      <small>{new Date(note.updatedAt).toLocaleDateString('ar-EG')}{note.pinned ? ' · مثبتة' : ''}</small>
    </article>) : <div className="academy-notes-empty"><BookOpen size={28} /><b>لسه مفيش ملاحظات</b><p>أضف أول ملاحظة ليك وابدأ تنظيم مراجعتك.</p></div>}
    </div>
  </section>;
}
