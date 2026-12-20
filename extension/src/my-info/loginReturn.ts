// 내 정보 — 로그인한 뒤 원래 화면으로 돌아오기(사용자 결정 2026-12-19).
// 내 정보 창의 로그인 버튼을 누르면 지금 보던 화면 주소를 기억하고 병무민원 로그인 화면을 연다.
// 로그인(본인인증)은 사용자가 직접 하고, 로그인이 확인되면 기억해 둔 화면으로 같은 탭에서 돌아간다.
// 예전(2026-11-26)에는 로그인 뒤 통합지원서 작성 화면으로 보냈고, 2026-12-12에는 병무민원 첫 화면만 열었다.
// 저장하는 것은 돌아갈 주소와 기한뿐이다(로그인 정보·쿠키·세션 값은 읽지 않음).
import { PORTAL_HOME, PORTAL_ORIGIN, portalMenuUrl } from '../catalog/portalCards';
import { findPortalFrame, isPortalMain, readSession } from '../portal/portalDom';

const LOGIN_RETURN_KEY = 'bmgj.myInfoLoginReturn.v1';
/** 병무민원 바깥 틀을 이 표시와 함께 열면 #main 프레임에 로그인 화면을 연다. */
const LOGIN_HASH = '#bmgj-my-info-login';
/** 내 정보 창의 로그인 버튼 주소(스크립트가 막혀도 병무민원 첫 화면은 열림) */
export const MY_INFO_LOGIN_URL = `${PORTAL_HOME}${LOGIN_HASH}`;
/** 원본 위쪽 '접속하기'(gf_moveLogin_ID)가 #main에 여는 로그인 화면 */
const LOGIN_PAGE = `${PORTAL_ORIGIN}/caisBMHS/dmem/dmem/mwgr/logn/moveRoGeuIn_M.do`;
/** 이 시간 안에 로그인하지 않으면 돌아가지 않는다(나중에 따로 로그인했을 때 엉뚱하게 옮기지 않게). */
const RETURN_WINDOW_MS = 15 * 60 * 1000;

interface LoginReturn {
  url: string;
  expiresAt: number;
}

function cleanLoginReturn(data: unknown): LoginReturn | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  if (typeof d.url !== 'string' || typeof d.expiresAt !== 'number') return null;
  try {
    // 병무청·병무민원 화면으로만 돌아간다.
    const url = new URL(d.url);
    if (url.protocol !== 'https:' || !/^(www|mwpt)\.mma\.go\.kr$/.test(url.hostname)) return null;
  } catch {
    return null;
  }
  return { url: d.url, expiresAt: d.expiresAt };
}

/**
 * 페이지 쪽(원본 스크립트와 같은 곳)에서 짧은 코드를 실행한다. 콘텐츠 스크립트가 넣은 inline <script>는 확장 CSP에 막히므로,
 * 원본 버튼과 같은 onclick 속성을 가진 임시 요소를 눌러 실행한다.
 */
function runInPage(code: string): void {
  const runner = document.createElement('span');
  runner.hidden = true;
  runner.setAttribute('onclick', code);
  document.documentElement.append(runner);
  runner.click();
  runner.remove();
}

/** 병무민원 바깥 틀이 지금 메뉴 번호를 적어 두는 표시(잠깐 쓰고 지움) */
const MENU_ATTR = 'data-bmgj-my-info-login-menu';

/**
 * 병무민원 바깥 틀에서 지금 #main에 열린 메뉴 번호. 원본은 화면 안 링크로 메뉴를 옮겨도 바깥 주소(?menuNo=)는 그대로 두고
 * 바깥 틀의 `curMenuNo` 변수만 바꾼다(2026-12-19 확인). 콘텐츠 스크립트는 페이지 변수를 읽을 수 없어서,
 * 원본 버튼과 같은 onclick 속성을 가진 임시 요소를 눌러 페이지 쪽에서 그 값을 속성에 적게 한다.
 */
function portalCurrentMenu(): string | null {
  const root = document.documentElement;
  runInPage(`document.documentElement.setAttribute('${MENU_ATTR}', String(window.curMenuNo == null ? '' : window.curMenuNo));`);
  const menu = root.getAttribute(MENU_ATTR) ?? '';
  root.removeAttribute(MENU_ATTR);
  return /^\d{3,6}$/.test(menu) ? menu : null;
}

/** 로그인 버튼을 누르기 직전의 화면 주소 */
function returnUrl(): string {
  if (location.hostname === 'mwpt.mma.go.kr' && window.top === window) {
    const frame = findPortalFrame();
    if (frame && isPortalMain(frame)) return PORTAL_HOME;
    const menu = portalCurrentMenu();
    if (menu) return portalMenuUrl(menu);
  }
  return currentUrl();
}

/** 지금 화면 주소(로그인 표시 빼고) */
function currentUrl(): string {
  const url = new URL(location.href);
  if (url.hash === LOGIN_HASH) url.hash = '';
  return url.href;
}

/**
 * 원본 바깥 틀은 #main이 열릴 때(onload) frameReLoad()로 프레임 높이를 '내용 높이 + 100'으로 맞춘다.
 * 병무길잡이 첫 화면은 원본 첫 화면이 열린 #main을 숨겨 두므로, 그 상태에서 로그인 화면이 열리면 내용 높이가 0으로 읽혀
 * 프레임이 100px로 줄고 본인인증 화면이 잘려 빈 화면처럼 보인다(2026-12-19 사용자 제보).
 * 그래서 로그인 화면이 열린 뒤 프레임이 다시 보이면 원본 frameReLoad()를 한 번 더 부른다.
 */
function refitAfterLoad(frame: HTMLIFrameElement): void {
  frame.addEventListener('load', () => {
    const started = Date.now();
    const timer = window.setInterval(() => {
      const shown = getComputedStyle(frame).display !== 'none';
      if (!shown && Date.now() - started < 5000) return;
      window.clearInterval(timer);
      if (shown) runInPage("if (typeof frameReLoad === 'function') frameReLoad();");
    }, 100);
  }, { once: true });
}

/**
 * 원본 위쪽 '접속하기'를 대신 누른다. 원본은 topForm을 POST로 보내 본인인증 화면을 여는데,
 * 같은 주소를 GET으로 열면 본문(사용자 구분 선택)이 비어 보인다(2026-12-19 확인). 링크를 못 찾으면 그 주소만 연다.
 */
function openLoginPage(frame: HTMLIFrameElement): void {
  refitAfterLoad(frame);
  let link: HTMLElement | null = null;
  try {
    link = frame.contentDocument?.getElementById('util_layout2')
      ?.querySelector<HTMLElement>('a[onclick*="gf_moveLogin_ID"]') ?? null;
  } catch { /* 읽지 못하면 주소로 연다 */ }
  if (link) link.click();
  else frame.src = LOGIN_PAGE;
}

/** 내 정보 창의 로그인 버튼: 지금 화면을 기억하고 병무민원 로그인 화면으로 간다. */
export async function startMyInfoLogin(): Promise<void> {
  const pending: LoginReturn = { url: returnUrl(), expiresAt: Date.now() + RETURN_WINDOW_MS };
  try {
    await chrome.storage.local.set({ [LOGIN_RETURN_KEY]: pending });
  } catch {
    // 기억하지 못해도 로그인 화면은 연다(로그인 뒤에는 병무민원에 머무름).
  }
  // 병무민원 바깥 틀에 있으면 주소를 바꾸지 않고(#만 바뀌면 새로 열리지 않으므로) 프레임에 로그인 화면을 연다.
  const frame = location.hostname === 'mwpt.mma.go.kr' && window.top === window ? findPortalFrame() : null;
  if (frame) openLoginPage(frame);
  else location.assign(MY_INFO_LOGIN_URL);
}

/** 병무민원 바깥 틀에서 한 번 호출. 로그인 표시로 열렸으면 로그인 화면을 열고, 로그인되면 기억한 화면으로 돌아간다. */
export function startLoginReturn(frame: HTMLIFrameElement): void {
  let pending: LoginReturn | null = null;
  let wantLoginPage = false;
  let moved = false;
  /** 저장된 돌아갈 주소를 읽었는지 */
  let ready = false;
  /** 원본이 #main에 첫 화면을 한 번 열었는지 */
  let frameLoaded = false;

  if (location.hash === LOGIN_HASH) {
    wantLoginPage = true;
    history.replaceState(history.state, '', currentUrl());
  }

  const check = () => {
    if (moved) return;
    const session = readSession(frame);
    if (pending && pending.expiresAt > Date.now() && session.canLogout) {
      moved = true;
      const target = pending.url;
      pending = null;
      chrome.storage.local.remove(LOGIN_RETURN_KEY).catch(() => { /* 기한이 지나면 쓰지 않음 */ });
      location.assign(target);
      return;
    }
    // 원본이 #main에 첫 화면을 연 뒤(첫 load) 한 번만 로그인 화면으로 바꾼다. 원본 스크립트가 src를 정하는 것과 겹치지 않게.
    if (wantLoginPage && ready && frameLoaded) {
      wantLoginPage = false;
      let onLoginPage = false;
      try { onLoginPage = frame.contentWindow?.location.pathname === new URL(LOGIN_PAGE).pathname; } catch { /* 읽지 못하면 연다 */ }
      if (pending && !session.canLogout && !onLoginPage) openLoginPage(frame);
    }
  };

  chrome.storage.local.get(LOGIN_RETURN_KEY)
    .then((data) => {
      const saved = cleanLoginReturn(data[LOGIN_RETURN_KEY]);
      if (saved && saved.expiresAt > Date.now()) pending = saved;
      else if (data[LOGIN_RETURN_KEY]) chrome.storage.local.remove(LOGIN_RETURN_KEY).catch(() => {});
      ready = true;
      check();
    })
    .catch(() => { ready = true; });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes[LOGIN_RETURN_KEY]) return;
    const next = cleanLoginReturn(changes[LOGIN_RETURN_KEY].newValue);
    pending = next && next.expiresAt > Date.now() ? next : null;
  });
  // 로그인은 #main 안에서 끝나므로 프레임이 새로 열릴 때와 1초마다 본다.
  frame.addEventListener('load', () => {
    frameLoaded = true;
    window.setTimeout(check, 300);
  });
  try {
    // 콘텐츠 스크립트가 늦게 시작해 첫 load를 놓쳤으면 이미 열린 것으로 본다.
    if (frame.contentDocument?.readyState === 'complete' && frame.contentWindow?.location.href !== 'about:blank') frameLoaded = true;
  } catch { /* 다음 load에서 알게 됨 */ }
  window.setInterval(check, 1000);
}
