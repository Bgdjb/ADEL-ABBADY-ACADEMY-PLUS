/**
 * نافذة الشهادة 🏅 — بتفتح تلقائي أول ما الطالب يخلّص امتحان أو ينجح.
 * فيها ٣ أشكال بهوية الأكاديمية (كلاسيكي · ذهبي · كوميك)، الاسم قابل للتعديل،
 * وطباعة/حفظ PDF بنفس الشكل المختار.
 */
import { useEffect, useState } from 'react';
import { BadgeCheck, Crown, PenTool, Printer, Sparkles } from 'lucide-react';
import type { CertificateData } from '../lib/localCertificates';

const STYLES = [
  { id: 'classic', label: 'كلاسيكي', emoji: '🏛️', hint: 'فخم وهادئ — منهي لون الفيروز والذهبي' },
  { id: 'gold', label: 'ذهبي', emoji: '👑', hint: 'لمعة ذهب وإطار مزدوج' },
  { id: 'comic', label: 'كوميك', emoji: '⚡', hint: 'ستايل أبطال الأكاديمية' },
] as const;

type StyleId = (typeof STYLES)[number]['id'];

export default function AcademyCertificateModal({ data, onClose }: { data: CertificateData | null; onClose: () => void }) {
  const [name, setName] = useState('');
  const [style, setStyle] = useState<StyleId>('classic');

  useEffect(() => {
    setName(data?.student || '');
  }, [data]);

  useEffect(() => {
    if (!data) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [data, onClose]);

  if (!data) return null;

  const shown = name.trim() || 'طالب الأكاديمية';
  const detail = data.score !== undefined && data.total
    ? `بنتيجة ${data.score} من ${data.total}${data.percent !== undefined ? ` (${data.percent}%)` : ''}`
    : 'بانتظامه واجتهاده';

  const card = (
    <div className={'cert-sheet cert-style-' + style}>
      <svg className="cert-frame" viewBox="0 0 600 380" preserveAspectRatio="none" aria-hidden="true">
        <rect x="6" y="6" width="588" height="368" rx="18" className="cert-frame-line" />
        <rect x="16" y="16" width="568" height="348" rx="13" className="cert-frame-inner" />
        <path d="M6 96 q 44 -44 88 -88" className="cert-corner" />
        <path d="M594 96 q -44 -44 -88 -88" className="cert-corner" />
        <path d="M6 284 q 44 44 88 88" className="cert-corner" />
        <path d="M594 284 q -44 44 -88 88" className="cert-corner" />
      </svg>

      <div className="cert-seal" aria-hidden="true">
        <span className="cert-seal-star">✦</span>
        <b>ADEL</b>
        <small>ACADEMY</small>
      </div>

      <img className="cert-logo" src="./academy-icon.webp?v=3" alt="" width={64} height={64} decoding="async" />
      <span className="cert-eyebrow">Academy ELABBADY</span>
      <h3><Sparkles size={17} /> شهادة {data.kind}</h3>
      <p className="cert-name">{shown}</p>
      <p className="cert-body">
        تُمنح هذه الشهادة تقديرًا للطالب/ة على {detail} في «{data.title}»،
        ضمن أكاديمية عادل العبادي للغة الإنجليزية.
      </p>

      <div className="cert-meta">
        <span>التاريخ: {data.date}</span>
        <span>رقم الشهادة: {data.code}</span>
      </div>

      <div className="cert-foot">
        <div className="cert-sign-line">
          <b>أ. عادل العبادي</b>
          <small>مؤسس الأكاديمية</small>
        </div>
        <span className="cert-stamp"><BadgeCheck size={16} /> معتمدة</span>
        <div className="cert-sign-line">
          <b>{data.percent !== undefined && data.percent >= 90 ? 'بامتياز 🏆' : data.percent !== undefined && data.percent >= 75 ? 'جيد جدًا 🥈' : 'تقدير ✅'}</b>
          <small>التقدير</small>
        </div>
      </div>
      <p className="cert-sign"><Crown size={13} /> تعلم، تفهم، تتفوق · LEARN WITH PURPOSE</p>
    </div>
  );

  return (
    <>
      <div className="certificate-modal" role="dialog" aria-modal="true" aria-label="شهادة إنجاز">
        <div className="certificate-modal-card">
          {card}
          <div className="cert-style-picker" role="group" aria-label="اختار شكل الشهادة">
            {STYLES.map((item) => (
              <button
                type="button"
                key={item.id}
                className={style === item.id ? 'active' : ''}
                onClick={() => setStyle(item.id)}
                title={item.hint}
              >
                <span aria-hidden="true">{item.emoji}</span> {item.label}
              </button>
            ))}
          </div>
          <label className="certificate-modal-name">
            <span><PenTool size={14} /> الاسم على الشهادة</span>
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="اكتب اسمك" />
          </label>
          <div className="certificate-modal-actions">
            <button type="button" className="primary" onClick={() => window.print()}><Printer size={16} /> اطبع / حفظ PDF</button>
            <button type="button" className="secondary" onClick={onClose}>تم ✅</button>
          </div>
        </div>
      </div>
      <div className="exam-certificate" aria-hidden="true">
        <div className="exam-certificate-card">{card}</div>
      </div>
    </>
  );
}
