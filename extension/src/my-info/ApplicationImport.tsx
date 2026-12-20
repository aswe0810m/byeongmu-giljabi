// 내 정보 — 인적사항 칸의 '통합지원서에서 불러오기' 버튼(사용자 결정 2026-12-19).
// 로그인 전에도 누를 수 있다. 누르면 한 번 더 묻고(내 정보의 학력·자격/면허가 지원서 내용으로 바뀌므로), '불러오기'를 눌러야 움직인다.
// 움직이면 이 탭이 병무민원으로 옮겨 가 로그인(전이면) → 통합지원서 안내 화면('예'는 사용자가 누름) → 기본정보 화면에서 불러온다(importFromApplication.ts).
// 통합지원서 화면에 있을 때는 지원서 위쪽의 '내 정보에 가져오기'로도 같은 일을 한다.
import { useEffect, useState } from 'react';
import { startImportFromApplication, takeImportResult } from './importFromApplication';
import type { PortalLogin } from './portalLogin';
import { PORTAL_LOGIN_KEY, cleanPortalLogin, loginRemainingMs } from './portalLogin';

interface ApplicationImportProps {
  /** 불러오기 결과(성공·실패)나 이동 실패를 문구와 함께 알린다. */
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

  // 통합지원서로 옮겨 가 불러온 결과가 남아 있으면 내 정보 창을 열 때 한 번 보여 준다.
  useEffect(() => {
    takeImportResult()
      .then((result) => { if (result) onDone(result.message, result.ok); })
      .catch(() => { /* 결과 문구는 지원서 위쪽 박스에도 보였음 */ });
  }, []);

  const loggedIn = loginRemainingMs(login, now) !== null;

  const run = async () => {
    setAsking(false);
    setRunning(true);
    try {
      await startImportFromApplication(); // 이 탭이 통합지원서로 옮겨 간다
    } catch {
      setRunning(false);
      onDone('통합지원서로 가지 못했어요. 잠시 뒤 다시 시도해 주세요.', false);
    }
  };

  const blocked = running;
  return (
    <div className="bmgj-my-info-import">
      <div className="bmgj-my-info-import-wrap">
        {/* 이동하는 중에는 다시 누르지 않게 */}
        <button
          type="button"
          className="bmgj-profile-secondary bmgj-my-info-import-button"
          aria-disabled={blocked}
          onClick={() => { if (!blocked) setAsking(!asking); }}
        >
          {running ? '통합지원서로 가는 중…' : '통합지원서에서 불러오기'}
        </button>
      </div>
      {asking && (
        <div className="bmgj-profile-confirm">
          <p>통합지원서 화면으로 이동해서 지원서에 적힌 연락처·학력·자격/면허를 내 정보로 불러와요. 내 정보의 학력·자격/면허는 지원서 내용으로 바뀌어요.{loggedIn ? '' : ' 먼저 병무민원 로그인 화면으로 가요.'} 안내 화면이 나오면 ‘예’를 눌러 주세요. 기본정보 화면이 열리면 불러와요.</p>
          <div>
            <button type="button" onClick={run}>불러오기</button>
            <button type="button" onClick={() => setAsking(false)}>취소</button>
          </div>
        </div>
      )}
    </div>
  );
}
