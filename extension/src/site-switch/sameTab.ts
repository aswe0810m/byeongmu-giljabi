// site-switch: 병무청 누리집(www.mma.go.kr) ↔ 병무민원(mwpt.mma.go.kr) 이동을 같은 탭에서 하게 한다(사용자 결정 2026-12-12).
// 병무민원 → 병무청은 원래 같은 탭이었고, 병무청 → 병무민원만 새 탭으로 열려 두 방향이 달랐다.
// 카드·전체 메뉴·바로가기 데이터의 newTab 값은 그대로 두고, 링크를 그릴 때 이 함수로 판단한다.
// 두 사이트 밖(예: 예비군 홈페이지)으로 가는 링크는 원래 값대로 새 탭이다.

const SITE_HOSTS = new Set(['www.mma.go.kr', 'mwpt.mma.go.kr']);

/** 이 링크를 새 탭으로 열지. 병무청·병무민원 사이를 오가는 링크면 false(같은 탭). */
export function opensInNewTab(href: string, newTab: boolean): boolean {
  if (!newTab) return false;
  try {
    const url = new URL(href, location.href);
    if (SITE_HOSTS.has(url.hostname) && SITE_HOSTS.has(location.hostname)) return false;
  } catch {
    /* 주소를 읽지 못하면 원래 값대로 */
  }
  return newTab;
}

/** <a>에 펼쳐 넣을 속성. 새 탭이면 target·rel, 아니면 빈 객체. */
export function newTabProps(href: string, newTab: boolean): { target?: string; rel?: string } {
  return opensInNewTab(href, newTab) ? { target: '_blank', rel: 'noopener noreferrer' } : {};
}
