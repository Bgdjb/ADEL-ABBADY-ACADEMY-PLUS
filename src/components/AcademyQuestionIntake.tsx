import { useEffect, useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { CheckCircle2, FileText, ImagePlus, Loader2, Plus, Trash2, Wand2 } from 'lucide-react';
import { isImageLike, isPdfLike } from '../lib/media';

/**
 * AcademyQuestionIntake — «صوّر الورقة… وإحنا نفكّها لك أسئلة».
 *
 * المستر بيرفع صورة أو PDF (أكتر من ملف لو عايز)، النظام بيقرأ الأسئلة
 * والإجابات منها، بيعرضها قابلة للتعديل، وبعد ما المستر يدوس
 * «أأكد التفريغ» بس — الأسئلة تتحوّل لاختيار من متعدد للطلاب.
 */

export type ExtractedQuestion = {
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
  /** باتش 63: نوع السؤال — اختيار من متعدد أو مقالي (بيكتب أو يبعت صورة) */
  kind?: 'mcq' | 'essay';
};

const EMPTY_QUESTION: ExtractedQuestion = { prompt: '', options: ['', '', '', ''], answer: '', explanation: '', kind: 'mcq' };

type Props = {
  supabase: SupabaseClient | null;
  onConfirm: (questions: ExtractedQuestion[]) => Promise<boolean | void> | boolean | void;
  onMessage?: (message: string) => void;
  onError?: (message: string) => void;
  confirmLabel?: string;
  hint?: string;
  compact?: boolean;
  /** أسئلة جاهزة (من فيديو/مصدر تاني) تتحط في المراجعة على طول. */
  seed?: ExtractedQuestion[];
  /** بيتغير لما نوصل بأسئلة جديدة — مش بنستخدم seed لوحده عشان الريفريش ما يمسحش تعديلات المستر. */
  seedKey?: number | string;
  /** نخفي زرار رفع الصور/PDF لما الأسئلة جايه من الفيديو. */
  showUpload?: boolean;
};

function dataUrlOf(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('تعذر قراءة الملف من الجهاز.'));
    reader.readAsDataURL(file);
  });
}

function normalizeOptions(options: string[]): string[] {
  return options.map((option) => String(option || '').trim()).filter(Boolean);
}

export default function AcademyQuestionIntake({
  supabase,
  onConfirm,
  onMessage,
  onError,
  confirmLabel = '✅ أأكد التفريغ وأنشره للطلاب',
  hint = 'ارفع صورة الورقة أو PDF الأسئلة — هنقراها ونحوّلها اختيار من متعدد، وتقدر تعدّل قبل النشر.',
  compact = false,
  seed,
  seedKey,
  showUpload = true,
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [drafts, setDrafts] = useState<ExtractedQuestion[]>([]);
  const [files, setFiles] = useState<string[]>([]);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!seed?.length) return;
    setDrafts(seed.map((row) => ({
      prompt: String(row.prompt || ''),
      options: (row.options || []).map((option) => String(option || '')),
      answer: String(row.answer || ''),
      explanation: String(row.explanation || ''),
      kind: row.kind === 'essay' ? 'essay' as const : 'mcq' as const,
    })));
    setNote(`جاهز ${seed.length} سؤال — راجعهم وعدّل اللي تحبه، والنشر بعد التأكيد بس.`);
    // seedKey بس هو اللي بيشغّل التحديث — عشان ما نمسحش تعديلات المستر مع كل رندر.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedKey]);

  function patch(index: number, patchValue: Partial<ExtractedQuestion>) {
    setDrafts((current) => current.map((row, position) => (position === index ? { ...row, ...patchValue } : row)));
  }

  function patchOption(index: number, optionIndex: number, value: string) {
    setDrafts((current) => current.map((row, position) => {
      if (position !== index) return row;
      const options = row.options.map((option, i) => (i === optionIndex ? value : option));
      const previous = row.options[optionIndex];
      const answer = row.answer === previous ? value : row.answer;
      return { ...row, options, answer };
    }));
  }

  async function extract(list: FileList | null) {
    const chosen = Array.from(list || []);
    if (!chosen.length) return;
    if (!supabase) {
      onError?.('الاتصال بالسيرفر مش متاح دلوقتي.');
      return;
    }
    const supported = chosen.filter((file) => isImageLike(file) || isPdfLike(file));
    if (!supported.length) {
      onError?.('ارفع صورة أو ملف PDF بس.');
      return;
    }
    setBusy(true);
    setNote('');
    const collected: ExtractedQuestion[] = [];
    const names: string[] = [];
    for (const file of supported) {
      if (file.size > 12 * 1024 * 1024) {
        onError?.(`«${file.name}» أكبر من ١٢ ميجا — صغّره وجرّب.`);
        continue;
      }
      try {
        const dataUrl = await dataUrlOf(file);
        const response = await supabase.functions.invoke('academy-ocr', { body: { file: dataUrl, image: dataUrl, mode: 'questions' } });
        if (response.error) throw new Error(response.error.message);
        const payload = (response.data || {}) as { questions?: ExtractedQuestion[]; error?: string; needsKey?: boolean };
        if (payload.error) throw new Error(payload.error);
        const rows = (payload.questions || [])
          .map((row) => ({
            prompt: String(row.prompt || '').trim(),
            options: normalizeOptions(row.options || []),
            answer: String(row.answer || '').trim(),
            explanation: String(row.explanation || '').trim(),
          }))
          .filter((row) => row.prompt.length > 2);
        if (!rows.length) throw new Error('مفيش أسئلة واضحة في الملف ده.');
        collected.push(...rows);
        names.push(file.name);
      } catch (error) {
        onError?.(`«${file.name}»: ${(error as Error).message || 'تعذر التفريغ.'}`);
      }
    }
    setBusy(false);
    if (!collected.length) {
      setNote('مقدرتش أطلع أسئلة — جرّب صورة أوضح أو PDF فيه أسئلة مطبوعة.');
      return;
    }
    setDrafts((current) => [...current, ...collected]);
    setFiles((current) => [...current, ...names]);
    onMessage?.(`🔎 اتفرّغ ${collected.length} سؤال من ${names.length} ملف — راجعهم وعدّل اللي تحبه قبل التأكيد.`);
    if (inputRef.current) inputRef.current.value = '';
  }

  async function confirm() {
    const ready = drafts
      .map((row) => ({
        prompt: row.prompt.trim(),
        options: normalizeOptions(row.options),
        answer: row.answer.trim(),
        explanation: row.explanation.trim(),
        kind: row.kind === 'essay' ? 'essay' as const : 'mcq' as const,
      }))
      .filter((row) => row.prompt.length > 2);
    if (!ready.length) {
      onError?.('مفيش أسئلة جاهزة للتأكيد.');
      return;
    }
    const broken = ready.find((row) => row.kind === 'mcq' && (row.options.length < 2 || !row.options.includes(row.answer)));
    if (broken) {
      onError?.(`سؤال «${broken.prompt.slice(0, 40)}…» محتاج اختيارين على الأقل والإجابة تكون واحدة منهم.`);
      return;
    }
    const essayWithoutModel = ready.find((row) => row.kind === 'essay' && !row.answer);
    if (essayWithoutModel) {
      onError?.(`السؤال المقالي «${essayWithoutModel.prompt.slice(0, 40)}…» محتاج نموذج إجابة عشان يتصحح تلقائي — أو سيبه فاضي والمستر يصححه.`);
    }
    setSaving(true);
    try {
      const result = await onConfirm(ready);
      if (result === false) return;
      setDrafts([]);
      setFiles([]);
      setNote('');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className={'intake' + (compact ? ' compact' : '')} dir="rtl">
      <div className="intake-head">
        <b><Wand2 size={17} /> {showUpload ? 'تفريغ الأسئلة من صورة أو PDF' : 'مراجعة الأسئلة قبل النشر'}</b>
        <small>{hint}</small>
      </div>

      {showUpload && <div className="intake-upload">
        <label className="intake-pick">
          <ImagePlus size={18} />
          اختار صور أو PDF من التليفون
          <input
            ref={inputRef}
            type="file"
            accept="image/*,application/pdf"
            multiple
            onChange={(event) => { void extract(event.target.files); }}
          />
        </label>
        {busy && <span className="intake-busy"><Loader2 size={16} className="spin" /> بنقرا الملف… ثانية واحدة</span>}
      </div>}

      {files.length > 0 && (
        <div className="intake-files">
          {files.map((name, index) => (
            <span key={`${name}-${index}`}><FileText size={13} /> {name}</span>
          ))}
        </div>
      )}

      {note && <p className="intake-note">{note}</p>}

      {drafts.length > 0 && (
        <>
          <div className="intake-summary">
            <b>{drafts.length} سؤال مستني تأكيدك</b>
            <button type="button" className="ws-action" onClick={() => setDrafts((current) => [...current, { ...EMPTY_QUESTION, options: ['', '', '', ''], kind: 'mcq' }])}>
              <Plus size={14} /> ضيف سؤال فاضي
            </button>
          </div>

          <ol className="intake-list">
            {drafts.map((draft, index) => (
              <li key={index} className="intake-card">
                <div className="intake-card-head">
                  <b>سؤال {index + 1}</b>
                  <button type="button" className="intake-remove" onClick={() => setDrafts((current) => current.filter((_, position) => position !== index))} aria-label="احذف السؤال">
                    <Trash2 size={15} />
                  </button>
                </div>
                <label>
                  نص السؤال
                  <textarea rows={2} value={draft.prompt} onChange={(event) => patch(index, { prompt: event.target.value })} placeholder="نص السؤال بالإنجليزي كما هو" />
                </label>
                <div className="intake-kind" role="group" aria-label="نوع السؤال">
                  <button type="button" className={draft.kind !== 'essay' ? 'active' : ''} onClick={() => patch(index, { kind: 'mcq' })}>
                    🔤 اختيار من متعدد
                  </button>
                  <button type="button" className={draft.kind === 'essay' ? 'active' : ''} onClick={() => patch(index, { kind: 'essay' })}>
                    ✍️ مقالي (كتابة أو صورة)
                  </button>
                </div>
                {draft.kind === 'essay' && (
                  <label>
                    نموذج الإجابة (بيتصحح عليه تلقائي — سيبته فاضي؟ المستر يصحح)
                    <textarea rows={3} value={draft.answer} onChange={(event) => patch(index, { answer: event.target.value })} placeholder="نموذج إجابة المستر…" />
                  </label>
                )}
                {draft.kind !== 'essay' && <div className="intake-options">
                  {draft.options.map((option, optionIndex) => (
                    <label key={optionIndex} className={draft.answer && draft.answer === option ? 'is-answer' : ''}>
                      <span>اختيار {optionIndex + 1}</span>
                      <input
                        value={option}
                        onChange={(event) => patchOption(index, optionIndex, event.target.value)}
                        placeholder={'الاختيار ' + (optionIndex + 1)}
                      />
                    </label>
                  ))}
                </div>}
                <div className="intake-row">
                  {draft.kind !== 'essay' && (
                  <label>
                    الإجابة الصحيحة
                    <select value={draft.answer} onChange={(event) => patch(index, { answer: event.target.value })}>
                      <option value="">اختار الإجابة</option>
                      {normalizeOptions(draft.options).map((option, optionIndex) => (
                        <option key={`${option}-${optionIndex}`} value={option}>{option}</option>
                      ))}
                    </select>
                  </label>)}
                  {draft.kind === 'essay' && <label>تصحيح تلقائي ✨<small>بنقارن إجابة الطالب (مكتوبة أو متفّرغة من صورة) بنموذجك.</small></label>}
                  <label>
                    التعليل (اختياري)
                    <input value={draft.explanation} onChange={(event) => patch(index, { explanation: event.target.value })} placeholder="ليه دي الإجابة الصح؟" />
                  </label>
                </div>
              </li>
            ))}
          </ol>

          <div className="intake-actions">
            <button type="button" className="primary" disabled={saving} onClick={() => { void confirm(); }}>
              <CheckCircle2 size={17} /> {saving ? 'بنحفظ…' : confirmLabel}
            </button>
            <button type="button" className="ws-action" disabled={saving} onClick={() => { setDrafts([]); setFiles([]); }}>
              تجاهل التفريغ
            </button>
          </div>
        </>
      )}
    </section>
  );
}
