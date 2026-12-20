import { lazy, Suspense, useEffect, useState } from 'react';
import { Check, Copy, Download, ExternalLink, LogIn, QrCode, X } from 'lucide-react';
import type { SupabaseClient } from '@supabase/supabase-js';
// الكاميرا ومكتبات المسح بتتحمّل بس لما المستخدم يفتح تاب الدخول السريع
const AcademyQuickLogin = lazy(() => import('./AcademyQuickLogin'));

const academyUrl = 'https://bgdjb.github.io/ADEL-ABBADY-ACADEMY-PLUS/';

/**
 * QR الأكاديمية + الدخول السريع 🔑
 * الرمز بيتولّد محليًا (من غير أي خدمة خارجية) عشان يشتغل حتى لو النت ضعيف.
 */
export default function AcademyQR({
  supabase,
  isStaff = false,
  onMessage,
  onError,
}: {
  supabase?: SupabaseClient | null;
  isStaff?: boolean;
  onMessage?: (message: string) => void;
  onError?: (message: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [qr, setQr] = useState('');
  const [tab, setTab] = useState<'link' | 'login'>('link');

  useEffect(() => {
    if (!open || qr) return;
    let alive = true;
    (async () => {
      try {
        const QR = await import('qrcode');
        const url = await QR.toDataURL(academyUrl, { width: 560, margin: 1, color: { dark: '#0b1e3a', light: '#ffffff' } });
        if (alive) setQr(url);
      } catch {
        if (alive) setQr('');
      }
    })();
    return () => {
      alive = false;
    };
  }, [open, qr]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(academyUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt('انسخ رابط الأكاديمية', academyUrl);
    }
  }

  return (
    <>
      <button className="academy-qr-fab" onClick={() => setOpen(true)} title="QR ودخول سريع">
        <QrCode size={19} />
        <span>QR / دخول سريع</span>
      </button>
      {open && (
        <div className="academy-qr-backdrop" role="presentation" onClick={() => setOpen(false)}>
          <section
            className="academy-qr-modal"
            role="dialog"
            aria-modal="true"
            aria-label="رمز QR والدخول السريع للأكاديمية"
            dir="rtl"
            onClick={(event) => event.stopPropagation()}
          >
            <button className="academy-qr-close" onClick={() => setOpen(false)} aria-label="إغلاق">
              <X size={19} />
            </button>
            <span className="academy-qr-kicker">ADEL ABBADY ACADEMY</span>
            <h2>{tab === 'link' ? 'امسح الرمز لفتح الأكاديمية' : 'الدخول السريع 🔑'}</h2>

            <div className="quick-login-tabs" role="tablist" style={{ justifyContent: 'center', marginBottom: 12 }}>
              <button type="button" role="tab" aria-selected={tab === 'link'} className={tab === 'link' ? 'active' : ''} onClick={() => setTab('link')}>
                <QrCode size={15} /> رابط الأكاديمية
              </button>
              <button type="button" role="tab" aria-selected={tab === 'login'} className={tab === 'login' ? 'active' : ''} onClick={() => setTab('login')}>
                <LogIn size={15} /> دخول بالكاميرا / كود
              </button>
            </div>

            {tab === 'link' ? (
              <>
                <p>الرمز بيتولّد من رابط الأكاديمية الحالي — امسحه بكاميرا الموبايل وافتح المنصة.</p>
                <div className="academy-qr-image">
                  {qr ? <img src={qr} alt="رمز QR لفتح الأكاديمية" width={200} height={200} loading="lazy" decoding="async" /> : <span className="academy-qr-loading">بنولّد الرمز…</span>}
                </div>
                <strong>رابط الأكاديمية</strong>
                <code>{academyUrl}</code>
                <div className="academy-qr-actions">
                  {qr && <a href={qr} download="adel-academy-qr.png"><Download size={16} /> حفظ QR</a>}
                  <button onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'تم النسخ' : 'نسخ الرابط'}</button>
                  <a href={academyUrl} target="_blank" rel="noreferrer"><ExternalLink size={16} /> فتح المنصة</a>
                </div>
                <small>الرمز متولّد داخل الموقع — مفيش أي خدمة خارجية بتشوف الرابط.</small>
              </>
            ) : (
              <Suspense fallback={<span className="academy-qr-loading">بنجهّز الكاميرا…</span>}>
                <AcademyQuickLogin supabase={supabase ?? null} isStaff={isStaff} onMessage={onMessage} onError={onError} />
              </Suspense>
            )}
          </section>
        </div>
      )}
    </>
  );
}
