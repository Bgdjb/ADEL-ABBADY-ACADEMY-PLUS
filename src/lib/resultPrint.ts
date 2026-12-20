/**
 * resultPrint — «اطبع أو احفظ النتيجة PDF» 🖨️
 * بيبني صفحة نتيجة بسيطة بالعربي وبيفتحها للطباعة (منها المستخدم
 * بيختار «حفظ كـ PDF» من المتصفح، من غير أي مكتبة خارجية).
 */

export type ReportRow = {
  title: string;
  score: string;
  date: string;
  note?: string;
};

export type ReportOptions = {
  studentName: string;
  title?: string;
  rows: ReportRow[];
  summary?: string;
};

function escapeHtml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildResultHtml(options: ReportOptions): string {
  const title = options.title || 'تقرير النتائج';
  const rows = options.rows
    .map(
      (row) => `<tr>
        <td>${escapeHtml(row.title)}</td>
        <td class="score">${escapeHtml(row.score)}</td>
        <td>${escapeHtml(row.date)}</td>
        <td>${escapeHtml(row.note || '')}</td>
      </tr>`,
    )
    .join('');
  return `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8" />
<title>${escapeHtml(title)} — Academy ELABBADY</title>
<style>
  *{box-sizing:border-box}
  body{font-family:"Cairo","Tajawal",system-ui,sans-serif;margin:28px;color:#123c47}
  header{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #0f7d74;padding-bottom:12px;margin-bottom:18px}
  header b{font-size:20px}
  header span{font-size:11px;color:#6b8f8b;font-weight:700}
  .meta{display:flex;gap:18px;flex-wrap:wrap;font-size:12px;margin-bottom:14px}
  .meta div{background:#f1f7f6;border-radius:10px;padding:8px 12px}
  table{width:100%;border-collapse:collapse;font-size:12px}
  th,td{border-bottom:1px solid #e2ecef;padding:9px;text-align:right}
  th{background:#f4faf9;font-size:11px;color:#3d5673}
  td.score{font-weight:900;color:#0b6b63}
  footer{margin-top:22px;font-size:10.5px;color:#8aa4b1;display:flex;justify-content:space-between}
  @media print{ body{margin:12mm} header{border-color:#0f7d74} }
</style></head>
<body>
  <header>
    <div><b>Academy ELABBADY</b><br /><span>أكاديمية العبادي · تقارير الطالب</span></div>
    <span>${new Date().toLocaleDateString('ar-EG')}</span>
  </header>
  <div class="meta">
    <div><b>${escapeHtml(options.studentName || 'الطالب')}</b></div>
    <div>${escapeHtml(title)}</div>
    ${options.summary ? `<div>${escapeHtml(options.summary)}</div>` : ''}
  </div>
  <table>
    <thead><tr><th>الواجب / الامتحان</th><th>الدرجة</th><th>التاريخ</th><th>ملاحظة المستر</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="4">مفيش نتائج مسجلة لسه.</td></tr>'}</tbody>
  </table>
  <footer><span>Academy ELABBADY · LEARN WITH PURPOSE.</span><span>النتائج محفوظة في حساب الطالب على المنصة</span></footer>
</body></html>`;
}

/** بيفتح صفحة النتيجة ويطلب الطباعة. بيرجع false لو المتصفح منع النافذة. */
export function printResultReport(options: ReportOptions): boolean {
  if (typeof window === 'undefined') return false;
  const html = buildResultHtml(options);
  const win = window.open('', '_blank', 'width=880,height=900');
  if (!win) return false;
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => {
    try { win.print(); } catch { /* المتصفح ممكن يمنع الطباعة التلقائية */ }
  }, 350);
  return true;
}
