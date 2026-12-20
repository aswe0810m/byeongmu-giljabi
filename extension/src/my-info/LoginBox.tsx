// 내 정보 — 병무민원 로그인 칸(사용자 결정 2026-11-26).
// 병무민원에서 본인인증을 마쳤으면 "병무청 공식 로그인" 안내 대신 로그인 남은 시간을 보여 준다.
import { Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { startMyInfoLogin } from './loginReturn';
import type { PortalLogin } from './portalLogin';
import { PORTAL_LOGIN_KEY, cleanPortalLogin, formatRemaining, loginRemainingMs } from './portalLogin';

interface LoginBoxProps {
  connectUrl: string;
  syncedAt: string | null;
}

export function LoginBox({ connectUrl, syncedAt }: LoginBoxProps) {
  const [login, setLogin] = useState<PortalLogin | null>(null);
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    let live = true;
    chrome.storage.local.get(PORTAL_LOGIN_KEY)
      .then((data) => { if (live) setLogin(cleanPortalLogin(data[PORTAL_LOGIN_KEY])); })
      .catch(() => { /* 읽지 못하면 로그인 안내를 보여 줌 */ });
    const onChange = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === 'local' && changes[PORTAL_LOGIN_KEY]) setLogin(cleanPortalLogin(changes[PORTAL_LOGIN_KEY].newValue));
    };
    chrome.storage.onChanged.addListener(onChange);
    return () => { live = false; chrome.storage.onChanged.removeListener(onChange); };
  }, []);

  const left = loginRemainingMs(login, now);
  const loggedIn = left !== null;

  // 로그인 중일 때만 다시 그린다. 1초마다 그리면 원본 남은 시간과 최대 1초 어긋나므로 0.25초마다 그린다.
  useEffect(() => {
    if (!loggedIn) return;
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [loggedIn]);

  const syncNote = syncedAt && (
    <p className="bmgj-profile-sync-note" role="status">
      {`최근 통합지원서에서 가져온 때: ${new Date(syncedAt).toLocaleString('ko-KR')}`}
    </p>
  );

  if (loggedIn) {
    const soon = left < 5 * 60 * 1000;
    return (
      <div className={`bmgj-profile-login bmgj-login-on${soon ? ' bmgj-login-soon' : ''}`}>
        <strong>병무민원 로그인 중</strong>
        <p className="bmgj-login-time">
          <Clock size={20} strokeWidth={1.75} aria-hidden="true" />
          <span>로그인 남은 시간</span>
          <b aria-hidden="true">{formatRemaining(left)}</b>
          <span className="bmgj-sr-only">{`${Math.floor(left / 60000)}분 남음`}</span>
        </p>
        <p>
          {soon
            ? '곧 자동으로 로그아웃돼요. 병무민원 화면 위쪽의 ‘연장’을 눌러 시간을 늘려 주세요.'
            : '시간 연장과 로그아웃은 병무민원 화면 위쪽에서 할 수 있어요.'}
        </p>
        {syncNote}
      </div>
    );
  }

  return (
    <div className="bmgj-profile-login">
      <div>
        <strong>병무청 공식 로그인</strong>
        <p>병무민원 로그인 화면으로 이동해요. 본인인증을 마치면 지금 보던 화면으로 돌아와요.</p>
      </div>
      {/* 같은 탭에서 연다(사용자 결정 2026-12-12). 로그인 뒤 원래 화면으로 돌아오기(사용자 결정 2026-12-19) */}
      <a
        href={connectUrl}
        className="bmgj-profile-login-button"
        onClick={(event) => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          void startMyInfoLogin();
        }}
      >
        병무민원 로그인
      </a>
      <p className="bmgj-profile-login-note">
        버튼을 누를 때만 지원서와 내 정보 사이에 값을 옮기고, 내 정보는 이 브라우저에만 저장해요.
      </p>
      {syncNote}
    </div>
  );
}
