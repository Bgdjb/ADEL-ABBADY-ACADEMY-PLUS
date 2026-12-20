#!/usr/bin/env node
/**
 * weekly-reports.mjs — تقرير أسبوعي لولي الأمر على الإيميل (مجانًا) 📧
 *
 * بيشتغل من GitHub Actions (cron أسبوعي) — من غير أي سيرفر مدفوع:
 *  1. بيقرأ الطلاب المرتبطين بأولياء أمور معتمدين من Supabase REST.
 *  2. بيجمع آخر ٧ أيام: تسليمات + درجات + محاولات امتحانات + حضور.
 *  3. بيبعت إيميل عربي منسّق لكل ولي أمر عنده إيميل، عبر Resend (٣٠٠٠ إيميل/شهر مجانًا).
 *
 * لو الأسرار مش متحطّة، بيمشي في وضع «تجربة» (dry-run) وبيطبع التقرير بس — من غير أي فشل.
 *
 * الأسرار المطلوبة (Settings → Secrets → Actions):
 *   SUPABASE_URL              = https://<ref>.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY = مفتاح الخدمة (مش بيتنشر للمتصفح)
 *   RESEND_API_KEY            = من resend.com (مجاني)
 *   REPORT_FROM               = "Academy ELABBADY <reports@domain>" (نطاق موثّق في Resend)
 */
import { writeFileSync } from 'node:fs';

const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const RESEND_KEY = process.env.RESEND_API_KEY || '';
const FROM = process.env.REPORT_FROM || 'Academy ELABBADY <onboarding@resend.dev>';
const DRY_RUN = process.env.DRY_RUN === '1' || !SUPABASE_URL || !SERVICE_KEY;
const DAYS = Number(process.env.REPORT_DAYS || 7);

function log(...args) {
  console.log('[weekly-reports]', ...args);
}

async function rest(path, params = {}) {
  const url = new URL(`${SUPABASE_URL}/rest/v1/${path}`);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  const response = await fetch(url, {
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      Accept: 'application/json',
    },
  });
  if (!response.ok) throw new Error(`${path}: ${response.status} ${await response.text()}`);
  return response.json();
}

const since = new Date(Date.now() - DAYS * 86400000).toISOString();

function percentText(score, max) {
  const maxValue = Number(max) || 0;
  if (score == null || !maxValue) return 'قيد التصحيح';
  return `${Number(score)} / ${maxValue} (${Math.round((Number(score) / maxValue) * 100)}%)`;
}

function buildEmail({ parentName, studentName, courses, submissions, attempts, attendance }) {
  const rowsOf = (rows) => rows.map((row) => `<tr><td>${row.title}</td><td>${row.score}</td><td>${row.date}</td></tr>`).join('');
  const empty = (text) => `<tr><td colspan="3" style="color:#8aa4b1">${text}</td></tr>`;
  return `<!doctype html><html lang="ar" dir="rtl"><body style="font-family:Cairo,Tajawal,Arial,sans-serif;background:#f6fafc;padding:18px;color:#123c47">
  <div style="max-width:620px;margin:auto;background:#fff;border-radius:16px;padding:20px;border:1px solid #e2ecef">
    <h2 style="margin:0 0 4px">Academy ELABBADY</h2>
    <p style="margin:0 0 14px;color:#6b8f8b;font-size:12px">تقرير أسبوعي · ${new Date().toLocaleDateString('ar-EG')}</p>
    <p style="font-size:14px;line-height:1.7">أهلاً ${parentName || 'بولي الأمر'}، ده ملخص أسبوع <b>${studentName}</b> على المنصة.</p>
    <p style="font-size:13px"><b>الكورسات:</b> ${courses.length ? courses.join(' · ') : 'مفيش كورسات نشطة'}</p>
    <h3 style="font-size:13px;margin:16px 0 6px">التسليمات</h3>
    <table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr style="background:#f4faf9"><th align="right">الواجب</th><th align="right">الدرجة</th><th align="right">التاريخ</th></tr></thead>
    <tbody>${submissions.length ? rowsOf(submissions) : empty('مفيش تسليمات الأسبوع ده')}</tbody></table>
    <h3 style="font-size:13px;margin:16px 0 6px">الامتحانات</h3>
    <table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr style="background:#f4faf9"><th align="right">الامتحان</th><th align="right">الدرجة</th><th align="right">التاريخ</th></tr></thead>
    <tbody>${attempts.length ? rowsOf(attempts) : empty('مفيش امتحانات الأسبوع ده')}</tbody></table>
    <p style="font-size:12.5px;margin-top:16px"><b>الحضور:</b> حاضر ${attendance.present} · غايب ${attendance.absent} · متأخر ${attendance.late}</p>
    <p style="font-size:11px;color:#8aa4b1;margin-top:18px">التقرير بيتولّد تلقائيًا من بيانات المنصة. للاستفسار تواصل مع الأكاديمية.</p>
  </div></body></html>`;
}

async function sendEmail(to, subject, html) {
  if (DRY_RUN || !RESEND_KEY) {
    log(`(dry-run) كان هيتبعت لـ ${to}: ${subject}`);
    return { sent: false, dry: true };
  }
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [to], subject, html }),
  });
  if (!response.ok) {
    log(`فشل إرسال ${to}: ${response.status} ${await response.text()}`);
    return { sent: false, dry: false };
  }
  return { sent: true, dry: false };
}

async function main() {
  if (!DRY_RUN) log(`بنجمع بيانات آخر ${DAYS} يوم…`);
  else log('وضع تجربة (من غير مفاتيح) — هنطبع التقرير بس.');

  let links = [];
  let profiles = [];
  let submissions = [];
  let attempts = [];
  let attendance = [];
  let enrollments = [];
  let courses = [];

  if (!DRY_RUN) {
    links = await rest('parent_student_links', { select: 'parent_id,student_id', approved: 'eq.true' });
    const parentIds = [...new Set(links.map((row) => row.parent_id))];
    const studentIds = [...new Set(links.map((row) => row.student_id))];
    if (!parentIds.length) { log('مفيش أولياء أمور مرتبطين — خلصنا.'); return; }
    [profiles, submissions, attempts, attendance, enrollments, courses] = await Promise.all([
      rest('academy_profiles', { select: 'id,full_name,email,academy_role', id: `in.(${[...parentIds, ...studentIds].join(',')})` }),
      rest('submissions', { select: 'student_id,score,submitted_at,assignment_id', student_id: `in.(${studentIds.join(',')})`, submitted_at: `gte.${since}` }),
      rest('quiz_attempts', { select: 'student_id,title,score,max_score,submitted_at', student_id: `in.(${studentIds.join(',')})`, submitted_at: `gte.${since}` }),
      rest('attendance', { select: 'student_id,status,session_at', student_id: `in.(${studentIds.join(',')})`, session_at: `gte.${since}` }),
      rest('enrollments', { select: 'student_id,course_id', student_id: `in.(${studentIds.join(',')})`, status: 'eq.active' }),
      rest('courses', { select: 'id,title' }),
    ]);
  }

  const nameOf = (id) => profiles.find((row) => row.id === id)?.full_name || 'الطالب';
  const emailOf = (id) => profiles.find((row) => row.id === id)?.email || '';
  const assignments = DRY_RUN ? [] : await rest('assignments', { select: 'id,title,max_score' });
  const titleOf = (id) => assignments.find((row) => row.id === id)?.title || 'واجب';
  const maxOf = (id) => assignments.find((row) => row.id === id)?.max_score || 100;
  const courseTitle = (id) => courses.find((row) => row.id === id)?.title || 'كورس';

  const report = [];
  const parents = [...new Set(links.map((row) => row.parent_id))];

  if (!parents.length) {
    log('مفيش بيانات حقيقية — بنعمل تقرير تجريبي بالشكل النهائي.');
    parents.push('demo-parent');
  }

  for (const parentId of parents) {
    const children = links.filter((row) => row.parent_id === parentId).map((row) => row.student_id);
    if (!children.length && parentId === 'demo-parent') children.push('demo-student');
    for (const studentId of children) {
      const studentSubmissions = submissions
        .filter((row) => row.student_id === studentId)
        .map((row) => ({ title: titleOf(row.assignment_id), score: percentText(row.score, maxOf(row.assignment_id)), date: new Date(row.submitted_at).toLocaleDateString('ar-EG') }));
      const studentAttempts = attempts
        .filter((row) => row.student_id === studentId)
        .map((row) => ({ title: row.title || 'امتحان', score: percentText(row.score, row.max_score), date: new Date(row.submitted_at).toLocaleDateString('ar-EG') }));
      const own = attendance.filter((row) => row.student_id === studentId);
      const summary = {
        present: own.filter((row) => row.status === 'present').length,
        absent: own.filter((row) => row.status === 'absent').length,
        late: own.filter((row) => row.status === 'late').length,
      };
      const studentCourses = enrollments.filter((row) => row.student_id === studentId).map((row) => courseTitle(row.course_id));
      const html = buildEmail({
        parentName: nameOf(parentId),
        studentName: nameOf(studentId),
        courses: studentCourses,
        submissions: studentSubmissions,
        attempts: studentAttempts,
        attendance: summary,
      });
      const to = emailOf(parentId) || 'demo@example.com';
      const result = await sendEmail(to, `تقرير ${nameOf(studentId)} الأسبوعي — Academy ELABBADY`, html);
      report.push({ parent: nameOf(parentId), student: nameOf(studentId), to, ...result, submissions: studentSubmissions.length, attempts: studentAttempts.length });
    }
  }

  writeFileSync('weekly-reports.json', JSON.stringify({ generatedAt: new Date().toISOString(), days: DAYS, dryRun: DRY_RUN, report }, null, 2));
  log(`خلصنا: ${report.length} تقرير — اتبعت ${report.filter((row) => row.sent).length}.`);
}

main().catch((error) => {
  console.error('[weekly-reports] خطأ:', error.message);
  process.exitCode = 1;
});
