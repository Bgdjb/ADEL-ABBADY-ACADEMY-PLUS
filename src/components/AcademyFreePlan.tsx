import { useMemo, useState } from 'react';
import { BadgeCheck, CloudUpload, Copy, HardDrive, Mail, MessageCircle, Send, TriangleAlert, Users } from 'lucide-react';

type Props = {
  onMessage?: (message: string) => void;
  onError?: (message: string) => void;
};

export type LinkCheck = {
  ok: boolean;
  kind: 'youtube' | 'drive' | 'r2' | 'b2' | 'pdf' | 'video' | 'link' | 'bad';
  label: string;
  hint: string;
  embed: string;
};

/** فحص رابط ميديا خارجي — بنستخدم الروابط بدل الرفع عشان التخزين يفضل مجاني. */
export function checkMediaLink(raw: string): LinkCheck {
  const url = String(raw || '').trim();
  if (!url) return { ok: false, kind: 'bad', label: 'فاضي', hint: 'الصق رابط الملف أو الفيديو الأول.', embed: '' };
  if (!/^https?:\/\//i.test(url)) {
    return { ok: false, kind: 'bad', label: 'رابط مش صحيح', hint: 'لازم يبدأ بـ https://', embed: '' };
  }
  const youtube = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,})/i);
  if (youtube) {
    return { ok: true, kind: 'youtube', label: 'فيديو يوتيوب', hint: 'خليه Unlisted — الطالب يشوفه من المنصة من غير ما يظهر في البحث.', embed: `https://www.youtube.com/embed/${youtube[1]}` };
  }
  if (/drive\.google\.com\/file\/d\/([\w-]+)/i.test(url)) {
    const id = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/i)?.[1];
    return { ok: true, kind: 'drive', label: 'ملف جوجل درايف', hint: 'اتأكد إن المشاركة «Anyone with the link» عشان الطالب يفتحه.', embed: `https://drive.google.com/file/d/${id}/preview` };
  }
  if (/r2\.dev|cloudflarestorage\.com/i.test(url)) {
    return { ok: true, kind: 'r2', label: 'ملف على Cloudflare R2', hint: 'R2 فيه ١٠ جيجا تخزين مجانًا وخروج مجاني للقراءة.', embed: url };
  }
  if (/backblazeb2\.com|b2-.*\.backblaze/i.test(url)) {
    return { ok: true, kind: 'b2', label: 'ملف على Backblaze B2', hint: 'B2 فيه ١٠ جيجا مجانًا — مناسب للـ PDF.', embed: url };
  }
  if (/\.pdf(?:$|\?)/i.test(url)) return { ok: true, kind: 'pdf', label: 'ملف PDF', hint: 'ممكن تحطه كدرس نوعه «ملف» أو في مكتبة الموارد.', embed: url };
  if (/\.(mp4|webm|m3u8)(?:$|\?)/i.test(url)) return { ok: true, kind: 'video', label: 'فيديو مباشر', hint: 'مناسب للاستضافة الرخيصة أو المجانية زي R2.', embed: url };
  return { ok: true, kind: 'link', label: 'رابط خارجي', hint: 'اتأكد إن الرابط مفتوح للجميع قبل ما تنشره.', embed: url };
}

const STORAGE_TABLE = [
  { name: 'Supabase Storage (الحالي)', free: '١ جيجا + ٥ جيجا نقل/شهر', use: 'صور وملفات صغيرة', tone: 'warn' as const },
  { name: 'Cloudflare R2', free: '١٠ جيجا تخزين + قراءة مجانية', use: 'فيديوهات و PDF كبير', tone: 'good' as const },
  { name: 'Backblaze B2', free: '١٠ جيجا تخزين', use: 'أرشيف PDF', tone: 'good' as const },
  { name: 'YouTube (Unlisted)', free: 'غير محدود عمليًا', use: 'كل الفيديوهات', tone: 'good' as const },
  { name: 'Google Drive', free: '١٥ جيجا', use: 'PDF وحلول ومراجعات', tone: 'good' as const },
];

const PINGS = [
  { name: 'Telegram Bot', free: 'مجاني بالكامل', use: 'إشعار فوري للطالب/ولي الأمر', tone: 'good' as const },
  { name: 'واتساب (رابط جاهز)', free: 'مجاني', use: 'المستر يبعت الدرجة بدوسة (موجود في المنصة)', tone: 'good' as const },
  { name: 'WhatsApp Cloud API', free: '١٠٠٠ محادثة خدمة/شهر', use: 'إرسال تلقائي بعد كده بفلوس', tone: 'warn' as const },
  { name: 'Resend (إيميل)', free: '٣٠٠٠ إيميل/شهر', use: 'تقرير أسبوعي لولي الأمر', tone: 'good' as const },
];

const SECRETS = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'RESEND_API_KEY', 'REPORT_FROM'];

/** الحقيقة كاملة عن الخطة المجانية + الأدوات اللي بتفضل مجانية 💸 */
export default function AcademyFreePlan({ onMessage, onError }: Props) {
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState('');
  const check = useMemo(() => checkMediaLink(link), [link]);

  function copy(value: string) {
    if (!value) return;
    if (!navigator.clipboard) { onError?.('المتصفح مش بيسمح بالنسخ — انسخ يدوي.'); return; }
    navigator.clipboard.writeText(value).then(
      () => { setCopied(value); onMessage?.(`📋 اتنسخ: ${value.slice(0, 40)}…`); },
      () => onError?.('مقدرناش ننسخ — جرّب تاني.'),
    );
  }

  return (
    <div className="freeplan" dir="rtl">
      <header className="freeplan-head">
        <div>
          <b><HardDrive size={18} /> الخطة المجانية — إيه اللي ينفع ببلاش وإيه اللي لأ</b>
          <small>الأرقام دي حقيقية من صفحات الأسعار. اللي تحت «مجاني» مش محتاج كارت، واللي «بفلوس» مكتوب صريح.</small>
        </div>
      </header>

      <section className="freeplan-block">
        <h3><CloudUpload size={16} /> التخزين: من ١ جيجا لـ ٢٥+ جيجا ببلاش</h3>
        <div className="freeplan-grid">
          {STORAGE_TABLE.map((row) => (
            <article key={row.name} className={'freeplan-card ' + row.tone}>
              <b>{row.name}</b>
              <span>{row.free}</span>
              <small>{row.use}</small>
            </article>
          ))}
        </div>
        <p className="freeplan-note">
          <TriangleAlert size={14} /> التخزين في Supabase المجاني <b>١ جيجا</b> مش ٢ — الزيادة بقت بفلوس (Pro).
          الحل المجاني: الفيديوهات على <b>يوتيوب Unlisted</b>، والـ PDF على <b>R2</b> أو <b>Drive</b>، والمنصة بتعرضهم جوه الكورس عادي.
        </p>
        <div className="freeplan-link">
          <label>
            الصق رابط ملف أو فيديو وهنقولك شغال وبيتحط فين
            <input value={link} onChange={(event) => setLink(event.target.value)} placeholder="https://youtu.be/… أو https://drive.google.com/file/d/…" />
          </label>
          <div className={'freeplan-result ' + (check.ok ? 'ok' : 'bad')}>
            <b>{check.ok ? <BadgeCheck size={15} /> : <TriangleAlert size={15} />} {check.label}</b>
            <small>{check.hint}</small>
            {check.ok && (
              <button type="button" className="ws-action" onClick={() => copy(check.embed)}>
                <Copy size={13} /> {copied === check.embed ? 'اتنسخ ✓' : 'انسخ الرابط الجاهز للدرس'}
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="freeplan-block">
        <h3><Users size={16} /> عدد الطلاب في نفس الوقت</h3>
        <ul className="freeplan-list">
          <li><b>مفيش حد أقصى لعدد الطلاب المتزامنين</b> على GitHub Pages — الصفحة ثابتة وسريعة، والكاش (Service Worker) بيخليها تفتح أسرع.</li>
          <li>اللي بيتعب معاك هو <b>قاعدة البيانات المجانية</b>: عدد الاتصالات المتزامنة محدود (حوالي ٦٠ اتصال مباشر) — لكن المنصة بتستخدم REST فالاتصال بيتفتح ويقفل بسرعة.</li>
          <li>عمليًا: المنصة المجانية بتستحمل <b>عشرات الطلاب في نفس اللحظة</b> بقراءة عادية. الامتحانات الكبيرة جدًا أو الرفع المتزامن لملفات كبيرة هو اللي بيزوّد الضغط.</li>
          <li>لو زاد العدد: تحسين الكاش، وتقليل الاستعلامات، ويوتيوب للفيديو = تفضل مجاني. الترقية (٢٥$/شهر) بتحتاجها بس لو الداتابيز نفسها كبرت.</li>
        </ul>
      </section>

      <section className="freeplan-block">
        <h3><MessageCircle size={16} /> الإشعارات: واتساب وإيميل على قد ما تقدر مجانًا</h3>
        <div className="freeplan-grid">
          {PINGS.map((row) => (
            <article key={row.name} className={'freeplan-card ' + row.tone}>
              <b>{row.name}</b>
              <span>{row.free}</span>
              <small>{row.use}</small>
            </article>
          ))}
        </div>
        <p className="freeplan-note">
          <Send size={14} /> <b>واتساب التلقائي مش مجاني</b> بعد الحد المجاني (١٠٠٠ محادثة خدمة/شهر) وبيمرّ بمراجعة Meta ورقم بزنس.
          البديل المجاني ١٠٠٪ اللي شغال عندك دلوقتي: روابط <b>wa.me</b> جاهزة في تقارير الطالب — المستر يدوس فيتبعت للطالب/ولي الأمر.
          وتقدر تضيف <b>Telegram Bot</b> مجانًا لو عايز إرسال تلقائي من غير أي فلوس.
        </p>
      </section>

      <section className="freeplan-block">
        <h3><Mail size={16} /> التقرير الأسبوعي على الإيميل — شغال مجانًا</h3>
        <p className="freeplan-note">
          فيه Workflow جاهز في الريبو (`.github/workflows/weekly-parent-reports.yml`) بيشتغل كل سبت وبيبعت تقرير كل طالب لولي أمره.
          كل اللي محتاجه إنك تحط الأسرار دي في GitHub → Settings → Secrets → Actions:
        </p>
        <div className="freeplan-secrets">
          {SECRETS.map((name) => (
            <button type="button" key={name} onClick={() => copy(name)} className={copied === name ? 'copied' : ''}>
              <code>{name}</code> <Copy size={12} />
            </button>
          ))}
        </div>
        <small className="freeplan-hint">
          من غير الأسرار الـ Workflow بيشتغل في وضع «تجربة» ويطبع التقرير بدون إرسال — مفيش حاجة هتبوظ.
          و`RESEND_API_KEY` مجاني من resend.com (٣٠٠٠ إيميل/شهر).
        </small>
      </section>
    </div>
  );
}
