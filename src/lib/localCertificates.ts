/**
 * شهادات الطالب على الجهاز — بتتسجل تلقائي لما يخلّص امتحان أو يسلّم واجب،
 * وبتظهر في صفحة «حسابي» وتقدر تطبعها أو تحفظها PDF في أي وقت.
 */
export type CertificateKind = 'اجتياز امتحان' | 'تسليم واجب' | 'إتمام كورس' | 'تفوق';

export type CertificateData = {
  code: string;
  student: string;
  kind: CertificateKind;
  title: string;
  score?: number;
  total?: number;
  percent?: number;
  date: string;
  createdAt: number;
};

const KEY = 'adel-my-certificates-v1';

/** إشعار مزامنة التقدم — progressSync بيسمع الحدث ده ويرفع للسحابة. */
function notifyProgressChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('adel-progress-changed'));
  }
}

export function listCertificates(): CertificateData[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((row: any) => row && typeof row === 'object')
      .sort((a: any, b: any) => Number(b.createdAt || 0) - Number(a.createdAt || 0))
      .slice(0, 60) as CertificateData[];
  } catch {
    return [];
  }
}

export function makeCertificateCode(prefix = 'AEA') {
  const stamp = Date.now().toString(36).toUpperCase().slice(-4);
  const salt = Math.floor(Math.random() * 900 + 100);
  return `${prefix}-${stamp}${salt}`;
}

export function addCertificate(input: {
  student?: string;
  kind: CertificateKind;
  title: string;
  score?: number;
  total?: number;
}): CertificateData {
  const percent = input.total && input.total > 0 ? Math.round(((input.score || 0) / input.total) * 100) : undefined;
  const record: CertificateData = {
    code: makeCertificateCode(),
    student: (input.student || 'طالب الأكاديمية').trim(),
    kind: input.kind,
    title: input.title,
    score: input.score,
    total: input.total,
    percent,
    date: new Date().toLocaleDateString('ar-EG'),
    createdAt: Date.now(),
  };
  const next = [record, ...listCertificates()].slice(0, 60);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* التخزين مقفول — الشهادة بتتعرض وما بتتحفظش */
  }
  notifyProgressChanged();
  try {
    window.dispatchEvent(new CustomEvent('adel-certificate-added', { detail: record }));
  } catch {
    /* المتصفح مش بيدعم الأحداث المخصصة */
  }
  return record;
}

export function clearCertificates() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* التخزين مقفول */
  }
  notifyProgressChanged();
}
