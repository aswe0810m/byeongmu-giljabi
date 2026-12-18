// 시작과 적용 조건(명세 2절, 7절).
import { Component, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { cards, layouts } from '../catalog/cards';
import { PORTAL_EXPECTED_COUNTS, portalCards, portalLayouts } from '../catalog/portalCards';
import { validateCatalog } from '../catalog/validate';
import { readAllMenu } from '../menu/readAllMenu';
import { readNews } from '../news/readNews';
import { loadPrefs } from '../storage/prefs';
import { App } from '../ui/App';
import { PortalApp } from '../portal/PortalApp';
import { registerPALeft } from '../portal/p-a-left/register';
import { registerPARight } from '../portal/p-a-right/register';
import { registerPAR01R03 } from '../portal/p-a-r01-r03/register';
import { registerPAR04R07 } from '../portal/p-a-r04-r07/register';
import { registerPAR08R11 } from '../portal/p-a-r08-r11/register';
import { registerPBR01R04 } from '../portal/p-b-r01-r04/register';
import { openProfileGuideAfterLogin, startProfileSync } from '../profile/profileSync';
import { findPortalFrame, readPortalMenu, restoreFrame } from '../portal/portalDom';
import { MyInfoWidget } from '../ui/MyInfoButton';
import { startPortalLoginWatch } from '../my-info/portalLogin';
import { startSubpage } from '../subpage/start';
import { YEBIGUN_HOST } from '../subpage/subpageDom';
import { registerAM01M05 } from '../a-m01-m05/register';
import { registerAR05 } from '../a-r05/register';
import { registerAR01R04 } from '../a-r01-r04/register';
import { registerBM01M03 } from '../b-m01-m03/register';
import { registerBR01R05 } from '../b-r01-r05/register';
import { startHospitalFrame } from '../a-r01-r04/hospitalFrame';
import styles from '../ui/styles.css?inline';
import { ROOT_ID, ensureRoot, findOriginalDom, removeRoot, restoreOriginal } from './mount';
import { revealPage } from '../preload/reveal';

function isMainPage(): boolean {
  return location.pathname === '/' || location.pathname === '/index.do';
}

/** 숨김·렌더링에 쓰는 Shadow DOM 루트를 준비하고 React 루트를 만든다. */
function createShadowRoot(host: HTMLElement): Root {
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: 'open' });
  shadow.replaceChildren();
  const style = document.createElement('style');
  style.textContent = styles;
  const container = document.createElement('div');
  shadow.append(style, container);
  return createRoot(container);
}

/**
 * 메인이 아닌 병무청 페이지(사용자 결정 2026-11-05): 화면은 바꾸지 않고
 * 오른쪽 아래의 `내 정보` 버튼과 떠 있는 내 정보 창만 덧붙인다.
 */
function startWidgetOnly(): void {
  let host = document.getElementById(ROOT_ID);
  if (!host) {
    host = document.createElement('div');
    host.id = ROOT_ID;
    document.body.append(host);
  }
  reactRoot = createShadowRoot(host);
  reactRoot.render(
    <ErrorBoundary>
      <MyInfoWidget isMainPage={false} />
    </ErrorBoundary>,
  );
}

let reactRoot: Root | null = null;

/** 렌더링 중 예외: 확장 루트 제거 + 원본 복원. */
function fail(error: unknown): void {
  console.error('[bmgj] render failed', error);
  try { reactRoot?.unmount(); } catch { /* 이미 정리됨 */ }
  reactRoot = null;
  removeRoot();
  restoreOriginal();
  restoreFrame();
}

class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { queueMicrotask(() => fail(error)); }
  render() { return this.state.failed ? null : this.props.children; }
}

/**
 * 병무민원 화면이 병무청 첫 화면과 같은 글꼴로 보이도록 확장에 넣은 Pretendard GOV를 등록한다.
 * (병무청 누리집의 글꼴 파일은 다른 출처라 포털에서 불러올 수 없음.) Shadow DOM 안에서도 쓰이도록 문서에 등록.
 */
function ensurePortalFont(): void {
  if (document.getElementById('bmgj-font')) return;
  const style = document.createElement('style');
  style.id = 'bmgj-font';
  const url = chrome.runtime.getURL('fonts/PretendardGOV-Medium.subset.woff2');
  style.textContent = `@font-face{font-family:"Pretendard GOV";src:url("${url}") format("woff2");font-display:swap;}`;
  (document.head ?? document.documentElement).append(style);
}

/**
 * 병무민원포털(사용자 결정 2026-11-12): 메인의 `병무민원`으로 가면 열리는 포털 첫 화면을
 * 메인과 같은 디자인으로 바꾼다. 포털은 바깥 틀 + iframe#main 구조라 바깥 틀에 그리고,
 * 프레임에 첫 화면이 열려 있을 때만 프레임을 숨긴다(PortalApp).
 */
async function startPortal(): Promise<void> {
  registerPALeft(); // 병무민원 세부 화면: 입영 준비 카드 6개(p-a-left)
  registerPARight(); // 병무민원 세부 화면: 입영 준비 카드 6개(p-a-right)
  registerPAR01R03(); // 병무민원 세부 화면: 입영 준비 더보기 카드 3개(p-a-r01-r03)
  registerPAR04R07(); // 병무민원 세부 화면: 입영 준비 더보기 카드 4개(p-a-r04-r07)
  registerPAR08R11(); // 병무민원 세부 화면: 접수취소·육군 추가모집·서류제출·선발취소
  registerPBR01R04(); // 병무민원 세부 화면: 전역·예비군 더보기 카드 4개(p-b-r01-r04)
  const frame = findPortalFrame();
  if (!frame) return; // 팝업 등 틀이 없는 포털 화면
  openProfileGuideAfterLogin(frame);
  startPortalLoginWatch(frame); // 내 정보: 로그인 남은 시간

  const check = validateCatalog(portalCards, portalLayouts, PORTAL_EXPECTED_COUNTS);
  if (!check.ok) {
    console.error('[bmgj] portal catalog invalid', check.errors);
    return;
  }

  ensurePortalFont();
  const menu = readPortalMenu();
  const prefs = await loadPrefs();

  let host = document.getElementById(ROOT_ID);
  if (!host) {
    host = document.createElement('div');
    host.id = ROOT_ID;
    frame.insertAdjacentElement('beforebegin', host);
  }
  host.classList.add('bmgj-theme-portal'); // 병무민원 화면 색(styles.css)
  reactRoot = createShadowRoot(host);
  reactRoot.render(
    <ErrorBoundary>
      <PortalApp frame={frame} initialPrefs={prefs} menu={menu} />
    </ErrorBoundary>,
  );
}

async function start(): Promise<void> {
  if (location.hostname === YEBIGUN_HOST) {
    // 예비군 홈페이지(2026-12-18): 보류·해소 안내 페이지만 공통 틀로 보여 준다(b-r01-r05). 그 밖의 페이지(보류 신청 등
    // 로그인 화면)는 그대로 두고 내 정보 버튼도 붙이지 않는다. manifest는 /dmobis/rfh/rrm/holdpsn/ 아래에서만 실행한다.
    if (window.top !== window) return;
    registerBR01R05();
    ensurePortalFont(); // 병무청과 같은 글꼴(Pretendard GOV)을 이 사이트에서도 쓰도록 등록
    await startSubpage();
    return;
  }
  if (location.hostname === 'mwpt.mma.go.kr') {
    // 내 정보(0.4.8): 통합지원서 화면은 포털 프레임 안에 열리므로 모든 프레임에서 인적사항 반영을 켠다.
    startProfileSync();
    startHospitalFrame(); // 병무청 지정병원 페이지(A-R02) 안의 지정병원 조회 iframe만 다듬음(a-r01-r04)
    if (window.top !== window) return;
    await startPortal();
    return;
  }
  // 원본 병무청 사이트의 프레임에는 추가 UI를 만들지 않는다.
  if (window.top !== window) return;
  if (!isMainPage()) {
    // 병무청 하위 페이지 공통 틀(A-M01~A-M10): 등록된 페이지가 아니면 기존처럼 내 정보 버튼만.
    registerAM01M05();
    registerAR05();
    registerAR01R04(); // 병무청 하위 페이지: A 더보기 카드 4개(a-r01-r04)
    registerBM01M03(); // 병무청 하위 페이지: B 위쪽 카드 중 병무청 페이지 3개(b-m01-m03)
    registerBR01R05(); // 병무청 하위 페이지: B 더보기 카드(b-r01-r05)
    if (await startSubpage()) return;
    startWidgetOnly();
    return;
  }

  const check = validateCatalog(cards, layouts);
  if (!check.ok) {
    console.error('[bmgj] catalog invalid', check.errors);
    return;
  }

  const dom = findOriginalDom();
  if (!dom) {
    console.error('[bmgj] DOM not found');
    return;
  }

  const news = readNews(); // 원본을 숨기기 전, 시작할 때 한 번 읽는다
  const allMenu = readAllMenu(); // 원본 전체 메뉴(#mobile-nav)
  const prefs = await loadPrefs();

  reactRoot = createShadowRoot(ensureRoot(dom.header));
  reactRoot.render(
    <ErrorBoundary>
      <App dom={dom} initialPrefs={prefs} news={news} allMenu={allMenu} />
    </ErrorBoundary>,
  );
}

// 시작을 마치면(오류로 끝나도) 처음 로딩 때 가려 둔 화면을 보이게 한다(preload, 사용자 결정 2026-12-12).
start().catch(fail).finally(revealPage);
