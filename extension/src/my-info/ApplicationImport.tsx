// 내 정보 — 인적사항 칸의 '통합지원서에서 불러오기' 버튼(사용자 결정 2026-12-19).
// 병무민원에 로그인돼 있을 때만 쓸 수 있다. 로그인 전에는 버튼을 흐리게 두고, 마우스를 올리거나 키보드로 가면 이유를 보여 준다.
// 누르면 한 번 더 묻고(내 정보의 학력·자격/면허가 지원서 내용으로 바뀌므로), '불러오기'를 눌러야 움직인다.
import { useEffect, useState } from 'react';
import { importFromApplication } from './importFromApplication';
import type { PortalLogin } from './portalLogin';
import { PORTAL_LOGIN_KEY, cleanPortalLogin, loginRemainingMs } from './portalLogin';

const TIP_ID = 'bmgj-my-info-import-tip';

interface ApplicationImportProps {
  /** 불러오기가 끝나면(성공·실패 모두) 결과 문구와 함께 부른다. */
  onDone: (message: string, ok: boolean) => void;
}

export function ApplicationImport({ onDone }: ApplicationImportProps) {
  const [login, setLogin] = useState<PortalLogin | null>(null);
  const [now, setNow] = useState(Date.now);
  const [asking, setAsking] = useState(false);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    let live = true;
    chrome.storage.local.get(PORTAL_LOGIN_KEY)
      .then((data) => { if (live) setLogin(cleanPortalLogin(data[PORTAL_LOGIN_KEY])); })
      .catch(() => { /* 읽지 못하면 로그인 전으로 본다 */ });
    const onChange = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === 'local' && changes[PORTAL_LOGIN_KEY]) setLogin(cleanPortalLogin(changes[PORTAL_LOGIN_KEY].newValue));
    };
    chrome.storage.onChanged.addListener(onChange);
    // 로그인 시간이 끝나면 버튼도 바로 막히도록 가끔 다시 본다.
    const timer = window.setInterval(() => setNow(Date.now()), 5000);
    return () => {
      live = false;
      chrome.storage.onChanged.removeListener(onChange);
      window.clearInterval(timer);
    };
  }, []);

  const loggedIn = loginRemainingMs(login, now) !== null;
  useEffect(() => { if (!loggedIn) setAsking(false); }, [loggedIn]);

  const run = async () => {
    setAsking(false);
    setRunning(true);
    try {
      const result = await importFromApplication();
      onDone(result.message, result.ok);
    } catch {
      onDone('통합지원서를 읽지 못했어요. 잠시 뒤 다시 시도해 주세요.', false);
    } finally {
      setRunning(false);
    }
  };

  const blocked = !loggedIn || running;
  return (
    <div className="bmgj-my-info-import">
      <div className="bmgj-my-info-import-wrap">
        {/* disabled 대신 aria-disabled: 로그인 전에도 키보드로 가서 이유를 읽을 수 있게 */}
        <button
          type="button"
          className="bmgj-profile-secondary bmgj-my-info-import-button"
          aria-disabled={blocked}
          aria-describedby={loggedIn ? undefined : TIP_ID}
          onClick={() => { if (!blocked) setAsking(!asking); }}
        >
          {running ? '통합지원서 읽는 중…' : '통합지원서에서 불러오기'}
        </button>
        {!loggedIn && (
          <span id={TIP_ID} role="tooltip" className="bmgj-my-info-import-tip">
            병무민원에 로그인해야 쓸 수 있어요
          </span>
        )}
      </div>
      {asking && (
        <div className="bmgj-profile-confirm">
          <p>통합지원서에 적힌 연락처·학력·자격/면허를 내 정보로 불러올까요? 내 정보의 학력·자격/면허는 지원서 내용으로 바뀌어요.</p>
          <div>
            <button type="button" onClick={run}>불러오기</button>
            <button type="button" onClick={() => setAsking(false)}>취소</button>
          </div>
        </div>
      )}
    </div>
  );
}
