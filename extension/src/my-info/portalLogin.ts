// 내 정보 — 병무민원 로그인 남은 시간(사용자 결정 2026-11-26).
// 병무민원 탭이 원본 #counter(남은 시간)와 나가기/로그인 버튼을 읽어 "언제까지 로그인돼 있는지"만 저장하고,
// 병무청·병무민원 어느 화면의 내 정보에서나 그 시각까지 남은 시간을 보여 준다.
// 저장하는 것은 만료 시각과 확인 시각뿐이다(쿠키·세션 값·개인 정보는 읽지 않음).
import { readSession } from '../portal/portalDom';

export const PORTAL_LOGIN_KEY = 'bmgj.portalLogin.v1';
/**
 * 원본 남은 시간은 1초 단위라, 자주 읽어야 만료 시각을 1초 안쪽으로 맞출 수 있다(바깥 틀의 DOM만 읽음).
 * 예전에는 1초마다 읽고 4초 차이까지 같은 시각으로 봐서, 내 정보의 남은 시간이 원본보다 몇 초 어긋났다(2026-12-19 사용자 제보).
 */
const POLL_MS = 250;
/** 읽는 시점에 따라 생기는 1초 안쪽 차이는 같은 만료 시각으로 본다(같은 값을 계속 저장하지 않게). 연장하면 몇 분 차이라 바로 저장된다. */
const SAME_EXPIRY_MS = 1000;
/**
 * 원본이 '27:41'로 바뀐 순간의 남은 시간이 정확히 27분 41초다. 그래서 숫자가 바뀌는 순간을 보면 만료 시각을 0.25초 안쪽으로 알 수 있다.
 * 바뀌는 순간을 아직 못 봤을 때(화면을 막 열었을 때)는 그 1초의 가운데로 어림한다.
 */
const COUNTER_GUESS_MS = 500;

export interface PortalLogin {
  loggedIn: boolean;
  /** 로그인이 끝나는 시각(ms). loggedIn일 때만 의미가 있다. */
  expiresAt: number;
  checkedAt: number;
}

export function cleanPortalLogin(data: unknown): PortalLogin | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  if (typeof d.loggedIn !== 'boolean' || typeof d.expiresAt !== 'number' || typeof d.checkedAt !== 'number') return null;
  return { loggedIn: d.loggedIn, expiresAt: d.expiresAt, checkedAt: d.checkedAt };
}

/** 지금 로그인돼 있으면 남은 밀리초, 아니면 null. */
export function loginRemainingMs(login: PortalLogin | null, now = Date.now()): number | null {
  if (!login?.loggedIn) return null;
  const left = login.expiresAt - now;
  return left > 0 ? left : null;
}

/** 1234000 → '20:34'. 원본처럼 '20:34'로 바뀐 순간부터 1초 동안 '20:34'로 보이도록 올림한다. */
export function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function parseCounter(text: string | null): number | null {
  const m = /^(\d{1,3}):(\d{2})$/.exec(text ?? '');
  return m ? (Number(m[1]) * 60 + Number(m[2])) * 1000 : null;
}

/**
 * 로그아웃 상태의 원본 위쪽 링크(#util_layout2)는 '로그인'이 아니라 '접속하기'로 보인다(2026-11-26 확인).
 * readSession().canLogin은 '로그인' 글자만 찾으므로 여기서 '접속하기'도 함께 본다.
 */
function loginLinkShown(frame: HTMLIFrameElement): boolean {
  try {
    const util = frame.contentDocument?.getElementById('util_layout2');
    if (!util) return false;
    return [...util.querySelectorAll('a')].some((a) => /^(로그인|접속하기)$/.test((a.textContent ?? '').replace(/\s+/g, '')));
  } catch {
    return false;
  }
}

/** 병무민원 바깥 틀에서 한 번 호출. 로그인 상태가 바뀌거나 연장되면 저장한다. */
export function startPortalLoginWatch(frame: HTMLIFrameElement): void {
  let last: PortalLogin | null = null;
  /** 바로 전에 읽은 원본 남은 시간 글자 */
  let lastText: string | null = null;
  /** 숫자가 바뀌는 순간을 보고 정한 만료 시각인지 */
  let exact = false;

  const write = (next: PortalLogin) => {
    last = next;
    chrome.storage.local.set({ [PORTAL_LOGIN_KEY]: next }).catch(() => { /* 다음 확인 때 다시 시도 */ last = null; });
  };

  /**
   * 원본 '나가기'(헤더의 '로그아웃')를 누르면 바로 로그아웃으로 저장한다(사용자 제보 2026-12-19).
   * 원본은 확인창 → 서버 요청 → 첫 화면 새로 열기 순서라, 새 화면에 '접속하기'가 보일 때까지 몇 초 동안 내 정보가 로그인으로 보였고,
   * 그 사이 탭을 닫으면 남은 시간이 끝날 때까지 로그인으로 남았다. 확인창에서 취소하면 다음 확인(0.25초 뒤)에서 다시 로그인으로 저장된다.
   */
  const watched = new WeakSet<Element>();
  const watchLogout = () => {
    let link: HTMLAnchorElement | null = null;
    try {
      link = frame.contentDocument?.getElementById('util_layout2')
        ?.querySelector<HTMLAnchorElement>('a[onclick*="gf_moveLogout_ID"]') ?? null;
    } catch { return; }
    if (!link || watched.has(link)) return;
    watched.add(link);
    link.addEventListener('click', () => {
      lastText = null;
      exact = false;
      write({ loggedIn: false, expiresAt: 0, checkedAt: Date.now() });
    });
  };

  const check = () => {
    watchLogout();
    const session = readSession(frame);
    const left = parseCounter(session.remaining);
    const now = Date.now();
    const ticked = lastText !== null && session.remaining !== lastText;
    lastText = session.remaining;
    if (session.canLogout && left !== null) {
      // 정확한 값을 한 번 잡은 뒤에는 숫자가 바뀔 때(1초마다, 연장하면 바로)만 다시 본다. 그 사이의 어림값으로 덮어쓰지 않게.
      if (exact && !ticked && last?.loggedIn) return;
      const expiresAt = ticked ? now + left : now + left + COUNTER_GUESS_MS;
      const firstExact = ticked && !exact;
      if (ticked) exact = true;
      if (!last?.loggedIn || firstExact || Math.abs(last.expiresAt - expiresAt) > SAME_EXPIRY_MS) {
        write({ loggedIn: true, expiresAt, checkedAt: now });
      }
    } else if ((session.canLogin || (!session.canLogout && loginLinkShown(frame))) && last?.loggedIn !== false) {
      // 로그인 버튼이 보일 때만 로그아웃으로 본다(화면을 옮기는 중이라 버튼을 못 읽는 순간은 건너뜀).
      write({ loggedIn: false, expiresAt: 0, checkedAt: now });
    }
  };

  window.setInterval(check, POLL_MS);
  frame.addEventListener('load', check);
  check();
}
