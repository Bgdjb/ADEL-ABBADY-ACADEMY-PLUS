import { useRef, useState } from 'react';
import { AlertTriangle, Camera, Check, ImagePlus, Loader2, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';
import type { SupabaseClient } from '@supabase/supabase-js';

export type OcrQuestion = { prompt: string; options: string[]; answer: string; explanation: string };

type Mode = 'text' | 'questions';

/**
 * 📷 من صورة إلى نص — الطالب/المدرس يرفع صورة، السيرفر يقرأها بـGemini،
 * والنص بيرجع قابل للتعديل، ومش بيتحفظ غير لما صاحب الحساب يضغط «تمام».
 */
export default function AcademyImageText({
  supabase,
  mode = 'text',
  label,
  onText,
  onQuestions,
}: {
  supabase: SupabaseClient | null;
  mode?: Mode;
  label?: string;
  onText?: (text: string) => void;
  onQuestions?: (rows: OcrQuestion[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [rows, setRows] = useState<OcrQuestion[]>([]);
  const [picked, setPicked] = useState<boolean[]>([]);

  async function shrink(file: File): Promise<string> {
    const raw = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('تعذر قراءة الملف.'));
      reader.readAsDataURL(file);
    });
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('الملف مش صورة صالحة.'));
      element.src = raw;
    });
    const max = 1600;
    const scale = Math.min(1, max / Math.max(image.width, image.height));
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return raw;
    context.drawImage(image, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', 0.86);
  }

  async function handleFile(file: File | null) {
    if (!file) return;
    setError('');
    setText('');
    setRows([]);
    setPicked([]);
    if (file.size > 9 * 1024 * 1024) {
      setError('الصورة كبيرة جدًا — أقصى حجم ٩ ميجا.');
      return;
    }
    setBusy(true);
    try {
      const dataUrl = await shrink(file);
      setPreview(dataUrl);
      if (!supabase) {
        setError('سجّل الدخول الأول عشان نقدر نقرأ الصورة.');
        return;
      }
      const response = await supabase.functions.invoke('academy-ocr', { body: { image: dataUrl, mode } });
      if (response.error) {
        const status = Number((response.error as { context?: { status?: number } }).context?.status || 0);
        if (status === 503) setError('قراءة الصور محتاجة مفتاح GEMINI_API_KEY في أسرار Supabase (نفس مفتاح المساعد الذكي).');
        else if (status === 401) setError('محتاج تسجيل دخول تاني عشان نقرأ الصورة.');
        else if (status === 502) setError('جوجل رفض المفتاح — اتأكد إن مفتاح Gemini صالح من زرار اختبار المفتاح.');
        else if (status === 413) setError('الصورة كبيرة — صوّرها بحجم أصغر وجرّب تاني.');
        else if (status === 422) setError('مفيش نص واضح في الصورة — جرّب صورة أوضح وبإضاءة أحسن.');
        else setError('تعذر قراءة الصورة دلوقتي. جرّب تاني أو اكتب النص بنفسك.');
        return;
      }
      const data = response.data as { text?: string; questions?: OcrQuestion[] };
      if (mode === 'questions') {
        const list = data.questions || [];
        if (!list.length) {
          setError('مقدرتش أطلع أسئلة من الصورة — جرّب صورة أوضح.');
          return;
        }
        setRows(list);
        setPicked(list.map(() => true));
      } else {
        if (!data.text) {
          setError('مفيش نص واضح في الصورة — جرّب صورة أوضح.');
          return;
        }
        setText(data.text);
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'حصل خطأ أثناء قراءة الصورة.');
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setPreview('');
    setText('');
    setRows([]);
    setPicked([]);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  }

  const chosenCount = picked.filter(Boolean).length;

  return (
    <div className="img2text" dir="rtl">
      <div className="img2text-head">
        <b><ImagePlus size={16} /> {label || (mode === 'questions' ? '📷 استخرج الأسئلة من صورة' : '📷 اكتب الإجابة من صورة')}</b>
        <small>صوّر الورقة أو صفحة الكتاب — بنقرأ النص، وإنت بتراجع وتوافق قبل أي حفظ.</small>
      </div>

      <div className="img2text-actions">
        <button type="button" className="ws-action" disabled={busy} onClick={() => inputRef.current?.click()}>
          {busy ? <Loader2 size={15} className="img2text-spin" /> : <Camera size={15} />}
          {busy ? 'بنقرأ الصورة…' : preview ? 'صورة تانية' : 'اختار صورة / صوّر'}
        </button>
        {preview && <button type="button" className="img2text-reset" onClick={reset}><RotateCcw size={14} /> إعادة</button>}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={(event) => void handleFile(event.target.files?.[0] || null)}
        />
      </div>

      {error && <p className="img2text-error" role="alert"><AlertTriangle size={14} /> {error}</p>}

      {preview && (
        <div className="img2text-body">
          <img src={preview} alt="الصورة المرفوعة" className="img2text-preview" loading="lazy" />

          {mode === 'text' && text && (
            <div className="img2text-review">
              <label>
                النص اللي طلع من الصورة — عدّل أي حاجة قبل الموافقة
                <textarea rows={7} value={text} onChange={(event) => setText(event.target.value)} />
              </label>
              <div className="img2text-confirm">
                <button
                  type="button"
                  className="primary"
                  onClick={() => {
                    onText?.(text.trim());
                    reset();
                  }}
                >
                  <Check size={16} /> تمام، استخدم النص ده
                </button>
                <small><ShieldCheck size={13} /> مش هيتحفظ غير لما توافق.</small>
              </div>
            </div>
          )}

          {mode === 'questions' && rows.length > 0 && (
            <div className="img2text-review">
              <p className="img2text-count"><Sparkles size={14} /> لقيت <b>{rows.length}</b> سؤال — اختار اللي تحبه:</p>
              <div className="img2text-questions">
                {rows.map((row, index) => (
                  <label key={index} className={'img2text-q' + (picked[index] ? ' picked' : '')}>
                    <input
                      type="checkbox"
                      checked={Boolean(picked[index])}
                      onChange={(event) => setPicked((current) => current.map((value, position) => (position === index ? event.target.checked : value)))}
                    />
                    <span>
                      <b>{index + 1}. {row.prompt}</b>
                      {row.options.length > 0 && <small className="img2text-options">{row.options.join(' · ')}</small>}
                      {row.answer && <small className="img2text-answer">الإجابة: {row.answer}</small>}
                      {row.explanation && <small className="img2text-explain">{row.explanation}</small>}
                    </span>
                  </label>
                ))}
              </div>
              <div className="img2text-confirm">
                <button
                  type="button"
                  className="primary"
                  disabled={!chosenCount}
                  onClick={() => {
                    onQuestions?.(rows.filter((_, index) => picked[index]));
                    reset();
                  }}
                >
                  <Check size={16} /> تمام، اعتمد {chosenCount} سؤال
                </button>
                <small><ShieldCheck size={13} /> راجع كل سؤال قبل الاعتماد.</small>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
