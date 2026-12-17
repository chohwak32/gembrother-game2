import { useEffect, useState } from 'react';
import {
  KeyRound,
  MailCheck,
  RefreshCw,
  Shield,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import type { UserAccount } from '../types/game';
import { generateRandomPassword } from '../utils/password';
import { adminAuthHeaders } from '../utils/apiAuth';

interface UserManagementPanelProps {
  isAdmin: boolean;
}

const USERS_LOCAL_KEY = 'gembrother_users_v1';

function readFallbackUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem(USERS_LOCAL_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((u) => ({
      id: u.id,
      username: u.username,
      nickname: u.nickname,
      email: u.email,
      role: u.role === 'admin' ? 'admin' : 'user',
      status: u.status === 'suspended' ? 'suspended' : 'active',
      createdAt: u.createdAt || new Date().toISOString(),
      lastLoginAt: u.lastLoginAt,
    }));
  } catch {
    return [];
  }
}

function updateLocalFallbackPassword(userId: string, newPassword: string, email?: string) {
  try {
    const raw = localStorage.getItem(USERS_LOCAL_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return;
    const updated = parsed.map((u) =>
      u.id === userId
        ? { ...u, password: newPassword, email: email || u.email }
        : u
    );
    localStorage.setItem(USERS_LOCAL_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage error
  }
}

export function UserManagementPanel({ isAdmin }: UserManagementPanelProps) {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [resettingUserId, setResettingUserId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [resendKeyInput, setResendKeyInput] = useState('');
  const [mailFromInput, setMailFromInput] = useState('GemBrother <onboarding@resend.dev>');
  const [mailStatus, setMailStatus] = useState<{
    hasApiKey: boolean;
    maskedApiKey: string;
    apiKeySource: string;
    mailFrom: string;
  } | null>(null);
  const [testEmailTo, setTestEmailTo] = useState('');
  const [isSavingMail, setIsSavingMail] = useState(false);
  const [isTestingMail, setIsTestingMail] = useState(false);

  const loadMailSettings = async () => {
    try {
      const res = await fetch('/api/admin/settings', { headers: adminAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        if (data && data.ok) {
          setMailStatus({
            hasApiKey: Boolean(data.hasApiKey),
            maskedApiKey: data.maskedApiKey || '',
            apiKeySource: data.apiKeySource || 'none',
            mailFrom: data.mailFrom || 'GemBrother <onboarding@resend.dev>',
          });
          if (data.mailFrom) setMailFromInput(data.mailFrom);
        }
      }
    } catch {
      // Ignore error
    }
  };

  const handleSaveMailSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingMail(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: adminAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          resendApiKey: resendKeyInput.trim(),
          mailFrom: mailFromInput.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setResendKeyInput('');
        await loadMailSettings();
        setNotice({ type: 'success', text: 'Resend 메일 설정이 서버(D1)에 저장되었습니다.' });
      } else {
        setNotice({ type: 'error', text: data.error || '메일 설정 저장에 실패했습니다.' });
      }
    } catch {
      setNotice({ type: 'error', text: '서버 통신 중 오류가 발생했습니다.' });
    } finally {
      setIsSavingMail(false);
    }
  };

  const handleSendTestEmail = async () => {
    if (!testEmailTo.trim()) {
      setNotice({ type: 'error', text: '테스트 메일을 받을 이메일 주소를 입력해 주세요.' });
      return;
    }
    setIsTestingMail(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/test-email', {
        method: 'POST',
        headers: adminAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ to: testEmailTo.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setNotice({ type: 'success', text: data.message || '테스트 메일을 발송했습니다.' });
      } else {
        setNotice({ type: 'error', text: data.error || '테스트 메일 발송 실패' });
      }
    } catch {
      setNotice({ type: 'error', text: '테스트 메일 요청 중 오류가 발생했습니다.' });
    } finally {
      setIsTestingMail(false);
    }
  };

  const mergeUserLists = (primaryList: UserAccount[], secondaryList: UserAccount[]): UserAccount[] => {
    const map = new Map<string, UserAccount>();
    for (const u of [...primaryList, ...secondaryList]) {
      if (!u) continue;
      const key = (u.username || u.email || u.id || '').trim().toLowerCase();
      if (!key) continue;
      const existing = map.get(key);
      if (!existing) {
        map.set(key, u);
      } else {
        map.set(key, {
          ...existing,
          ...u,
          id: existing.id || u.id,
          username: existing.username || u.username,
          nickname: u.nickname || existing.nickname,
          email: u.email || existing.email,
          role: existing.role === 'admin' || u.role === 'admin' ? 'admin' : u.role || existing.role,
          status: existing.status === 'suspended' || u.status === 'suspended' ? 'suspended' : u.status || existing.status,
          createdAt: existing.createdAt || u.createdAt,
          lastLoginAt: u.lastLoginAt || existing.lastLoginAt,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
    );
  };

  const loadUsers = async () => {
    if (!isAdmin) return;
    setIsLoading(true);
    const fallback = readFallbackUsers();
    setUsers(fallback);

    try {
      const headers = adminAuthHeaders();
      const [adminRes, d1Res] = await Promise.allSettled([
        fetch('/api/admin/users', { headers }),
        fetch('/api/db/data?table=users&allDbs=1&limit=1000', { headers }),
      ]);

      let merged: UserAccount[] = [...fallback];

      if (adminRes.status === 'fulfilled' && adminRes.value.ok) {
        const data = await adminRes.value.json().catch(() => ({}));
        if (Array.isArray(data.users)) {
          merged = mergeUserLists(data.users, merged);
        }
      }

      if (d1Res.status === 'fulfilled' && d1Res.value.ok) {
        const d1Data = await d1Res.value.json().catch(() => ({}));
        const rows = Array.isArray(d1Data.rows) ? d1Data.rows : Array.isArray(d1Data.users) ? d1Data.users : [];
        const mappedFromD1: UserAccount[] = rows.map((row: Record<string, unknown>) => ({
          id: String(row.id || row.username || Math.random().toString(36).slice(2)),
          username: String(row.username || ''),
          nickname: String(row.nickname || row.username || ''),
          email: String(row.email || ''),
          role: row.role === 'admin' ? 'admin' : 'user',
          status: row.status === 'suspended' ? 'suspended' : 'active',
          createdAt: row.created_at
            ? new Date(Number(row.created_at) || String(row.created_at)).toISOString()
            : new Date().toISOString(),
          lastLoginAt: row.last_login_at
            ? new Date(Number(row.last_login_at) || String(row.last_login_at)).toISOString()
            : undefined,
        }));
        merged = mergeUserLists(merged, mappedFromD1);
      }

      setUsers(merged);
    } catch {
      // Keep fallback list
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      void loadUsers();
      void loadMailSettings();
    }
  }, [isAdmin]);

  if (!isAdmin) return null;

  const handleToggleStatus = async (user: UserAccount) => {
    const previousStatus = user.status;
    const nextStatus = user.status === 'suspended' ? 'active' : 'suspended';
    setNotice(null);
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
    );
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(user.id)}`, {
        method: 'PATCH',
        headers: adminAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === user.id ? { ...u, status: previousStatus } : u))
        );
        setNotice({ type: 'error', text: data.error || '계정 상태 변경에 실패했습니다.' });
      }
    } catch {
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, status: previousStatus } : u))
      );
      setNotice({ type: 'error', text: '서버 통신 중 오류로 계정 상태를 변경하지 못했습니다.' });
    }
  };

  const handleToggleRole = async (user: UserAccount) => {
    const previousRole = user.role;
    const nextRole = user.role === 'admin' ? 'user' : 'admin';
    setNotice(null);
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, role: nextRole } : u))
    );
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(user.id)}`, {
        method: 'PATCH',
        headers: adminAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ role: nextRole }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === user.id ? { ...u, role: previousRole } : u))
        );
        setNotice({ type: 'error', text: data.error || '권한 변경에 실패했습니다.' });
      }
    } catch {
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, role: previousRole } : u))
      );
      setNotice({ type: 'error', text: '서버 통신 중 오류로 권한을 변경하지 못했습니다.' });
    }
  };

  const handleResetPassword = async (user: UserAccount) => {
    setNotice(null);
    let targetEmail = (user.email || '').trim();
    if (!targetEmail) {
      const prompted = window.prompt(
        `@${user.username} 회원의 등록된 이메일이 없습니다. 초기 비밀번호를 발송할 이메일 주소를 입력해 주세요.`
      );
      if (!prompted || !prompted.trim()) return;
      targetEmail = prompted.trim();
    }

    const tempPassword = generateRandomPassword(9);
    setResettingUserId(user.id);

    try {
      const res = await fetch(
        `/api/admin/users/${encodeURIComponent(user.id)}/reset-password`,
        {
          method: 'POST',
          headers: adminAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            email: targetEmail,
            tempPassword,
          }),
        }
      );
      const data = await res.json().catch(() => ({}));
      updateLocalFallbackPassword(user.id, tempPassword, targetEmail);

      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === user.id ? { ...u, email: targetEmail } : u))
        );
        setNotice({
          type: 'success',
          text:
            data.message ||
            `@${user.username} 회원의 비밀번호를 9자리 초기 비밀번호(${tempPassword})로 초기화하고 ${targetEmail} 주소로 발송했습니다.`,
        });
      } else {
        setNotice({
          type: 'error',
          text: data.error || '비밀번호 초기화 처리 중 오류가 발생했습니다.',
        });
      }
    } catch {
      updateLocalFallbackPassword(user.id, tempPassword, targetEmail);
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, email: targetEmail } : u))
      );
      setNotice({
        type: 'success',
        text: `로컬 환경에서 @${user.username} 회원의 9자리 초기 비밀번호(${tempPassword})가 갱신되었습니다. (수신 메일: ${targetEmail})`,
      });
    } finally {
      setResettingUserId(null);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    setNotice(null);
    const previousUsers = users;
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: 'DELETE',
        headers: adminAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setUsers(previousUsers);
        setNotice({ type: 'error', text: data.error || '계정 삭제에 실패했습니다.' });
      }
    } catch {
      setUsers(previousUsers);
      setNotice({ type: 'error', text: '서버 통신 중 오류로 계정을 삭제하지 못했습니다.' });
    }
  };

  return (
    <section
      id="users-admin"
      className="border-t border-white/8 bg-[#11151E] py-10 px-6"
      aria-label="데이터베이스 사용자 관리"
    >
      <div className="mx-auto max-w-6xl rounded-2xl border border-emerald-500/25 bg-[#0F131C] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-emerald-400" aria-hidden="true" />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                DB 사용자 관리 ({users.length}명)
              </h2>
              <p className="text-xs text-neutral-400">
                가입된 회원의 계정 상태(활성/정지), 권한(일반/관리자), 9자리 랜덤 초기 비밀번호 발송 및 계정을 관리합니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void loadUsers()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#171C28] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:text-white cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>새로고침</span>
          </button>
        </div>

        {notice && (
          <div
            role="status"
            className={`mb-4 flex items-start gap-2 rounded-xl border px-4 py-3 text-xs ${
              notice.type === 'success'
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/35 bg-rose-500/10 text-rose-200'
            }`}
          >
            <MailCheck className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{notice.text}</span>
          </div>
        )}

        {users.length === 0 ? (
          <p className="text-xs text-neutral-400 py-4">
            아직 DB에 등록된 일반 회원이 없습니다. 상단 &quot;회원가입&quot; 버튼으로 새 계정을 만들 수 있습니다.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 text-neutral-400">
                  <th className="py-2.5 pr-4">아이디</th>
                  <th className="py-2.5 pr-4">닉네임</th>
                  <th className="py-2.5 pr-4">이메일</th>
                  <th className="py-2.5 pr-4">권한</th>
                  <th className="py-2.5 pr-4">상태</th>
                  <th className="py-2.5 pr-4">가입일</th>
                  <th className="py-2.5 text-right">관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {users.map((u) => (
                  <tr key={u.id} className="text-neutral-200">
                    <td className="py-2.5 pr-4 font-mono text-[11px]">@{u.username}</td>
                    <td className="py-2.5 pr-4 font-semibold">{u.nickname}</td>
                    <td className="py-2.5 pr-4 text-neutral-400">{u.email || '-'}</td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold ${
                          u.role === 'admin'
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            : 'bg-white/5 text-neutral-300 border border-white/10'
                        }`}
                      >
                        <Shield className="h-3 w-3" aria-hidden="true" />
                        {u.role === 'admin' ? '관리자' : '회원'}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold ${
                          u.status === 'suspended'
                            ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                            : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        }`}
                      >
                        {u.status === 'suspended' ? '정지됨' : '정상'}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-neutral-400">
                      {new Date(u.createdAt).toLocaleDateString('ko-KR')}
                    </td>
                    <td className="py-2.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={resettingUserId === u.id}
                          onClick={() => void handleResetPassword(u)}
                          className="inline-flex items-center gap-1 rounded border border-amber-400/35 bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-500/20 disabled:opacity-50 cursor-pointer"
                          title="9자리 랜덤 초기 비밀번호 생성 및 회원 메일 발송"
                        >
                          <KeyRound className="h-3 w-3" aria-hidden="true" />
                          <span>
                            {resettingUserId === u.id ? '발송 중...' : 'PW 초기화'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleStatus(u)}
                          className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/5 px-2 py-1 text-[11px] hover:bg-white/10 cursor-pointer"
                          title={u.status === 'suspended' ? '계정 활성화' : '계정 정지'}
                        >
                          {u.status === 'suspended' ? (
                            <>
                              <UserCheck className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                              <span>활성화</span>
                            </>
                          ) : (
                            <>
                              <UserX className="h-3 w-3 text-amber-400" aria-hidden="true" />
                              <span>정지</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleRole(u)}
                          className="rounded border border-white/15 bg-white/5 px-2 py-1 text-[11px] hover:bg-white/10 cursor-pointer"
                        >
                          {u.role === 'admin' ? '회원 강등' : '관리자 승격'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteUser(u.id)}
                          className="inline-flex items-center gap-1 rounded border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-[11px] text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>삭제</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-8 rounded-xl border border-white/10 bg-[#1A1040] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Resend 메일 발송 설정 (비밀번호 찾기 · 가입 안내)</h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Resend 미인증 샌드박스에서는 계정 소유자 메일(예: bluse323@gmail.com)로만 테스트 발송되며, 외부 메일 발송은 resend.com/domains 인증이 필요합니다.
              </p>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                mailStatus?.hasApiKey
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                  : 'bg-amber-500/15 text-amber-300 border border-amber-400/30'
              }`}
            >
              {mailStatus?.hasApiKey
                ? `연결됨 (${mailStatus.maskedApiKey} · ${mailStatus.apiKeySource === 'worker_env' ? 'Cloudflare Secret' : 'DB 저장'})`
                : '미설정 (RESEND_API_KEY 필요)'}
            </span>
          </div>

          <form onSubmit={(e) => void handleSaveMailSettings(e)} className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5">
              <label className="block text-[11px] text-neutral-400 mb-1">Resend API Key (re_...)</label>
              <input
                type="password"
                value={resendKeyInput}
                onChange={(e) => setResendKeyInput(e.target.value)}
                placeholder={mailStatus?.hasApiKey ? '변경할 경우에만 새 re_... 키 입력' : 're_xxxxxxxxxxxxxxxxx'}
                className="w-full rounded-lg border border-white/12 bg-[#0E0826] px-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:border-[#FF2E88] focus:outline-none"
              />
            </div>
            <div className="md:col-span-5">
              <label className="block text-[11px] text-neutral-400 mb-1">발신자 주소 (MAIL_FROM)</label>
              <input
                type="text"
                value={mailFromInput}
                onChange={(e) => setMailFromInput(e.target.value)}
                placeholder="GemBrother <noreply@yourdomain.com>"
                className="w-full rounded-lg border border-white/12 bg-[#0E0826] px-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:border-[#FF2E88] focus:outline-none"
              />
            </div>
            <div className="md:col-span-2 flex items-end">
              <button
                type="submit"
                disabled={isSavingMail}
                className="w-full rounded-lg bg-[#FF2E88] px-3 py-2 text-xs font-semibold text-white hover:bg-[#E0176F] disabled:opacity-50 cursor-pointer"
              >
                {isSavingMail ? '저장 중...' : '메일 설정 저장'}
              </button>
            </div>
          </form>

          <div className="mt-4 pt-4 border-t border-white/8 flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              value={testEmailTo}
              onChange={(e) => setTestEmailTo(e.target.value)}
              placeholder="테스트 수신 이메일 주소 (예: my@email.com)"
              className="flex-1 rounded-lg border border-white/12 bg-[#0E0826] px-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:border-[#FF2E88] focus:outline-none"
            />
            <button
              type="button"
              disabled={isTestingMail}
              onClick={() => void handleSendTestEmail()}
              className="rounded-lg border border-white/15 bg-[#0E0826] px-4 py-2 text-xs font-semibold text-neutral-200 hover:bg-white/10 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {isTestingMail ? '발송 중...' : '테스트 메일 보내기'}
            </button>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-white/8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-xs font-bold text-white">스크린샷 R2 일괄 저장 및 이동</h4>
            <p className="text-[11px] text-neutral-400">
              브라우저(localStorage) 및 D1에 저장된 기존 스크린샷을 R2(screenshots/)로 이동하고 즉시 표시합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              setNotice(null);
              try {
                let localItems: Array<{ gameId: string; url: string }> = [];
                try {
                  const raw = localStorage.getItem('retrodeck_custom_screenshots_v1');
                  if (raw) {
                    const parsed = JSON.parse(raw) as Record<string, string>;
                    localItems = Object.entries(parsed)
                      .filter(([, u]) => typeof u === 'string' && u.trim().length > 0)
                      .map(([gameId, url]) => ({ gameId, url }));
                  }
                } catch {
                  // ignore
                }
                const res = await fetch('/api/screenshots/migrate', {
                  method: 'POST',
                  headers: adminAuthHeaders({ 'Content-Type': 'application/json' }),
                  body: JSON.stringify({ items: localItems.slice(0, 500) }),
                });
                const data = await res.json().catch(() => ({}));
                if (res.ok && data.ok) {
                  setNotice({
                    type: 'success',
                    text: `R2 이동 완료: ${data.migrated}개 저장, ${data.skipped}개 이미 R2/스킵, ${data.failed}개 실패`,
                  });
                } else {
                  setNotice({ type: 'error', text: data.error || 'R2 이동 실패' });
                }
              } catch {
                setNotice({ type: 'error', text: 'R2 이동 중 통신 오류가 발생했습니다.' });
              }
            }}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer whitespace-nowrap"
          >
            현재 스크린샷 R2로 이동
          </button>
        </div>
      </div>
    </section>
  );
}
