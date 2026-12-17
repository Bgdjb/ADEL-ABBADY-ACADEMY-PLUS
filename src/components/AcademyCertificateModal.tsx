/**
 * نافذة الشهادة — بتفتح تلقائي أول ما الطالب يخلّص امتحان أو يسلّم واجب.
 * فيها زرار طباعة/حفظ PDF، والاسم قابل للتعديل قبل الطباعة.
 */
import { useEffect, useState } from 'react';
import type { CertificateData } from '../lib/localCertificates';

export default function AcademyCertificateModal({ data, onClose }: { data: CertificateData | null; onClose: () => void }) {
  const [name, setName] = useState('');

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
  const detail = data.score !== undefined && data.total ? `بنتيجة ${data.score} من ${data.total}${data.percent !== undefined ? ` (${data.percent}%)` : ''}` : 'بانتظامه واجتهاده';

  const card = (
    <>
      <img src="./academy-icon.webp?v=3" alt="" />
      <span className="cert-eyebrow">ADEL ABBADY ENGLISH ACADEMY</span>
      <h3>شهادة {data.kind}</h3>
      <p className="cert-name">{shown}</p>
      <p className="cert-body">
        تُمنح هذه الشهادة تقديرًا للطالب/ة على {detail} في «{data.title}»،
        ضمن أكاديمية عادل العبادي للغة الإنجليزية.
      </p>
      <div className="cert-meta">
        <span>التاريخ: {data.date}</span>
        <span>رقم الشهادة: {data.code}</span>
      </div>
      <p className="cert-sign">أكاديمية عادل العبادي · تعلم، تفهم، تتفوق</p>
    </>
  );

  return (
    <>
      <div className="certificate-modal" role="dialog" aria-modal="true" aria-label="شهادة إنجاز">
        <div className="certificate-modal-card">
          {card}
          <label className="certificate-modal-name">
            <span>الاسم على الشهادة</span>
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="اكتب اسمك" />
          </label>
          <div className="certificate-modal-actions">
            <button type="button" className="primary" onClick={() => window.print()}>🖨️ اطبع / حفظ PDF</button>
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
