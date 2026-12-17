/**
 * مركز المدير العام 👑 — تحكم كامل في الحسابات + تقرير حماية حقيقي من قاعدة البيانات.
 * الأدوار والصلاحيات محمية على مستوى السيرفر: ترقية/تنزيل «أدمن» وتجميد أي حساب
 * بيتنفذوا من دوال مؤمّنة، والمالك (صاحب الأكاديمية) بس اللي يقدر يستخدمها.
 */
import { useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';

type Role = 'admin' | 'teacher' | 'student' | 'parent';
type Status = 'active' | 'pending' | 'rejected';

type Account = {
  id: string;
  full_name: string;
  academy_role: Role;
  account_status: Status;
  phone?: string | null;
  grade_level?: string | null;
  created_at?: string | null;
  blocked?: boolean;
  block_reason?: string;
};

type Report = {
  tables_without_rls?: number;
  tables_without_policies?: number;
  total_policies?: number;
  profile_guards?: number;
  owners?: number;
  admins?: number;
  teachers?: number;
  students?: number;
  blocked?: number;
  audit_events?: number;
};

type AuditRow = { id?: string; action: string; entity_id?: string | null; created_at?: string; actor_id?: string | null };

const ROLE_LABEL: Record<Role, string> = { admin: 'مدير 👑', teacher: 'مدرّس 🎓', student: 'طالب 🎒', parent: 'ولي أمر 👨‍👩‍👧' };
const STATUS_LABEL: Record<Status, string> = { active: 'مفعّل ✅', pending: 'قيد المراجعة ⏳', rejected: 'مرفوض ⛔' };

const ERROR_TEXT: Record<string, string> = {
  platform_owner_only: 'الحاجة دي للمالك بس 👑',
  admin_only: 'مسموح للمدير بس.',
  cannot_change_own_role: 'مش مسموح تغيّر دورك بنفسك.',
  cannot_block_owner: 'مش مسموح تجمّد حساب المالك.',
  only_platform_owner_can_assign_admin: 'ترقية حد لمدير للمالك بس 👑',
  authentication_required: 'سجّل الدخول تاني.',
  account_not_found: 'الحساب مش موجود.',
  admin_target_protected: 'الحساب ده مدير — التعديل من مركز المالك.',
};

function friendly(message: string) {
  const key = Object.keys(ERROR_TEXT).find((code) => message.includes(code));
  return key ? ERROR_TEXT[key] : message;
}

export default function AcademyOwnerConsole({ supabase, myId }: { supabase: SupabaseClient | null; myId?: string }) {
  const [isOwner, setIsOwner] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [audit, setAudit] = useState<AuditRow[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | Role | 'blocked'>('all');
  const [busyId, setBusyId] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!supabase) {
      setLoading(false);
      setNote('مركز المالك بيشتغل بعد تسجيل الدخول بحساب المدير.');
      return;
    }
    setLoading(true);
    const ownerResult = await supabase.rpc('academy_is_platform_owner');
    setIsOwner(ownerResult.data === true);

    const reportResult = await supabase.rpc('academy_security_report');
    if (!reportResult.error && reportResult.data) setReport(reportResult.data as Report);

    const [profilesResult, controlsResult] = await Promise.all([
      supabase
        .from('academy_profiles')
        .select('id,full_name,academy_role,account_status,phone,grade_level,created_at')
        .order('created_at', { ascending: true })
        .limit(500),
      supabase.from('academy_account_controls').select('user_id,is_blocked,reason').limit(500),
    ]);

    const controls = new Map<string, { blocked: boolean; reason: string }>();
    if (!controlsResult.error && Array.isArray(controlsResult.data)) {
      controlsResult.data.forEach((row: any) => {
        controls.set(String(row.user_id), { blocked: row.is_blocked === true, reason: String(row.reason || '') });
      });
    }

    if (!profilesResult.error && Array.isArray(profilesResult.data)) {
      setAccounts(
        profilesResult.data.map((row: any) => ({
          id: String(row.id),
          full_name: String(row.full_name || 'بدون اسم'),
          academy_role: (row.academy_role || 'student') as Role,
          account_status: (row.account_status || 'pending') as Status,
          phone: row.phone || null,
          grade_level: row.grade_level || null,
          created_at: row.created_at || null,
          blocked: controls.get(String(row.id))?.blocked || false,
          block_reason: controls.get(String(row.id))?.reason || '',
        })),
      );
    }

    const auditResult = await supabase
      .from('academy_audit_log')
      .select('id,action,entity_id,actor_id,created_at')
      .order('created_at', { ascending: false })
      .limit(20);
    if (!auditResult.error && Array.isArray(auditResult.data)) setAudit(auditResult.data as AuditRow[]);

    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, [supabase]);

  const visible = useMemo(() => {
    const text = query.trim();
    return accounts.filter((account) => {
      if (filter === 'blocked' && !account.blocked) return false;
      if (filter !== 'all' && filter !== 'blocked' && account.academy_role !== filter) return false;
      if (!text) return true;
      return account.full_name.includes(text) || String(account.phone || '').includes(text);
    });
  }, [accounts, query, filter]);

  async function setRole(account: Account, role: Role) {
    if (!supabase) return;
    setBusyId(account.id);
    setNote('');
    const status: Status = account.account_status === 'pending' ? 'active' : account.account_status;
    const result = isOwner
      ? await supabase.rpc('owner_set_academy_role', { p_user_id: account.id, p_role: role, p_status: status })
      : await supabase.rpc('admin_review_academy_account', { p_user_id: account.id, p_role: role, p_status: status === 'rejected' ? 'rejected' : 'active' });
    setBusyId('');
    if (result.error) {
      setNote('⚠️ ' + friendly(result.error.message));
      return;
    }
    setNote(`✅ اتحدّث دور ${account.full_name}`);
    await load();
  }

  async function setStatus(account: Account, status: Status) {
    if (!supabase) return;
    setBusyId(account.id);
    setNote('');
    const result = isOwner
      ? await supabase.rpc('owner_set_academy_role', { p_user_id: account.id, p_role: account.academy_role, p_status: status })
      : await supabase.rpc('admin_review_academy_account', { p_user_id: account.id, p_role: account.academy_role, p_status: status === 'active' ? 'active' : 'rejected' });
    setBusyId('');
    if (result.error) {
      setNote('⚠️ ' + friendly(result.error.message));
      return;
    }
    setNote(`✅ اتحدّثت حالة ${account.full_name}`);
    await load();
  }

  async function toggleBlock(account: Account) {
    if (!supabase) return;
    setBusyId(account.id);
    setNote('');
    const result = await supabase.rpc('admin_block_academy_account', {
      p_user_id: account.id,
      p_blocked: !account.blocked,
      p_reason: account.blocked ? '' : 'قرار إداري من مالك الأكاديمية',
    });
    setBusyId('');
    if (result.error) {
      setNote('⚠️ ' + friendly(result.error.message));
      return;
    }
    setNote(account.blocked ? `✅ رجعنا حساب ${account.full_name}` : `🔒 تم تجميد ${account.full_name}`);
    await load();
  }

  const checks = [
    { label: 'جداول بدون حماية', value: report?.tables_without_rls ?? '—', ok: (report?.tables_without_rls ?? 1) === 0 },
    { label: 'جداول بدون سياسات', value: report?.tables_without_policies ?? '—', ok: (report?.tables_without_policies ?? 1) === 0 },
    { label: 'سياسات الحماية', value: report?.total_policies ?? '—', ok: (report?.total_policies ?? 0) > 0 },
    { label: 'حُمَاة بيانات الحساب', value: report?.profile_guards ?? '—', ok: (report?.profile_guards ?? 0) > 0 },
    { label: 'حسابات مجمّدة', value: report?.blocked ?? '—', ok: true },
    { label: 'أحداث مسجّلة', value: report?.audit_events ?? '—', ok: true },
  ];

  return (
    <div className="academy-owner" dir="rtl">
      <header className="ow-head">
        <div>
          <span className="eyebrow">OWNER CONTROL</span>
          <h2>مركز المدير العام 👑</h2>
          <p>{isOwner ? 'إنت المالك — كل الصلاحيات بيدك.' : 'مدير — تقدر تدير الحسابات، والصلاحيات الحسّاسة للمالك.'}</p>
        </div>
        <div className="ow-head-stats">
          <div><b>{report?.admins ?? '—'}</b><small>مدير</small></div>
          <div><b>{report?.teachers ?? '—'}</b><small>مدرّس</small></div>
          <div><b>{report?.students ?? '—'}</b><small>طالب</small></div>
        </div>
      </header>

      <section className="ow-security">
        <div className="ow-security-head">
          <b>🛡️ حالة الحماية</b>
          <button type="button" onClick={() => { void load(); }} disabled={loading}>{loading ? '⏳' : '🔄'} تحديث</button>
        </div>
        <div className="ow-checks">
          {checks.map((check) => (
            <div key={check.label} className={check.ok ? 'ow-check ok' : 'ow-check bad'}>
              <b>{check.value}</b>
              <small>{check.label}</small>
            </div>
          ))}
        </div>
        <p className="ow-note">🔒 مفيش حد يقدر يغيّر دور أو حالة حساب من برّه — التغييرات بتمر بدوال مؤمّنة وبتتسجّل في سجل العمليات.</p>
      </section>

      <section className="ow-accounts">
        <div className="ow-accounts-head">
          <b>👥 الحسابات ({visible.length})</b>
          <div className="ow-filters">
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="اسم أو تليفون" />
            {(['all', 'admin', 'teacher', 'student', 'parent', 'blocked'] as const).map((item) => (
              <button key={item} type="button" className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>
                {item === 'all' ? 'الكل' : item === 'blocked' ? 'مجمّد' : ROLE_LABEL[item as Role].split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {note && <p className="ow-message">{note}</p>}

        {visible.length === 0 ? (
          <p className="ow-empty">{loading ? 'جارٍ التحميل…' : 'مفيش حسابات مطابقة.'}</p>
        ) : (
          <ul className="ow-list">
            {visible.map((account) => (
              <li key={account.id} className={account.blocked ? 'is-blocked' : ''}>
                <div className="ow-who">
                  <b>{account.full_name}</b>
                  <small>
                    {ROLE_LABEL[account.academy_role]} · {STATUS_LABEL[account.account_status]}
                    {account.grade_level ? ` · ${account.grade_level}` : ''}
                    {account.blocked ? ' · 🔒 مجمّد' : ''}
                    {account.id === myId ? ' · (إنت)' : ''}
                  </small>
                </div>
                <div className="ow-actions">
                  <select
                    value={account.academy_role}
                    disabled={busyId === account.id || account.id === myId}
                    onChange={(event) => { void setRole(account, event.target.value as Role); }}
                    aria-label={`دور ${account.full_name}`}
                  >
                    <option value="student">طالب</option>
                    <option value="teacher">مدرّس</option>
                    <option value="parent">ولي أمر</option>
                    <option value="admin">مدير</option>
                  </select>
                  {account.account_status !== 'active' && (
                    <button type="button" disabled={busyId === account.id} onClick={() => { void setStatus(account, 'active'); }}>تفعيل</button>
                  )}
                  {isOwner && account.id !== myId && (
                    <button type="button" className={account.blocked ? '' : 'danger'} disabled={busyId === account.id} onClick={() => { void toggleBlock(account); }}>
                      {account.blocked ? 'فك التجميد' : 'تجميد'}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="ow-audit">
        <b>🧾 سجل العمليات (آخر ٢٠)</b>
        {audit.length === 0 ? (
          <p className="ow-empty">لسه مفيش عمليات مسجّلة.</p>
        ) : (
          <ul>
            {audit.map((row, index) => (
              <li key={`${row.action}-${index}`}>
                <span>{row.action}</span>
                <em>{row.created_at ? new Date(row.created_at).toLocaleString('ar-EG') : ''}</em>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
