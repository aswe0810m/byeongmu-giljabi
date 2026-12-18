// b-r01-r05: 병무청 메인 B 그룹(전역·예비군) 더보기 카드 5개(B-R01~B-R05)가 여는 병무청 페이지를 병무청 하위 페이지 공통 틀(../subpage)에 등록한다.
// 헤더·카드 배너·원래 화면 전환·오류 복원은 공통 틀이 하고, 여기서는 이 페이지들에만 필요한 본문 꾸밈(b-r01-r05.css)과
// 페이지 표식만 넘긴다(docs/b-r01-r05.md).
// B-R01 예비군 보류(해소) 신청은 예비군 홈페이지의 보류·해소 안내 페이지 2개(보류란?·보류해소란?)를 등록한다.
// 보류 신청·해소 신청·신청결과는 로그인 화면이라 원래 화면 그대로 둔다.
// B-R04 고객센터안내는 A-R04와 같은 페이지라 a-r01-r04에서 이미 등록했다.
import { registerSitePages, registerSubpageFamilies, registerSubpages } from '../subpage/pages';
import { YEBIGUN_HOST } from '../subpage/subpageDom';
import css from './b-r01-r05.css?inline';

/** 새 화면일 때 <html>에 붙는 표식. 값으로 페이지를 고른다(hold·service-number·field·shop). */
export const B_R01_R05_ATTRIBUTE = 'data-bmgj-b-r01-r05';

/** 원본 탭 줄(#colgroup .tab_common)에 이 주소로 가는 탭이 있으면 그 묶음의 페이지다. 원본을 숨기기 전에 불린다. */
function hasTabTo(mc: string): boolean {
  return document.querySelector(`#colgroup .tab_common a[href*="mc=${mc}"]`) !== null;
}

export function registerBR01R05(): void {
  // B-R01: 예비군 홈페이지. 두 페이지 모두 왼쪽 메뉴(보류란?·보류 신청·보류해소란?·해소 신청·신청결과)가 같다.
  registerSitePages([
    { host: YEBIGUN_HOST, path: '/dmobis/rfh/rrm/holdpsn/reservetraining.jsp', cardId: 'B-R01', eyebrow: '예비군 홈페이지', docCss: css, rootAttrs: { [B_R01_R05_ATTRIBUTE]: 'hold' } },
    { host: YEBIGUN_HOST, path: '/dmobis/rfh/rrm/holdpsn/reservetraining2.jsp', cardId: 'B-R01', eyebrow: '예비군 홈페이지', docCss: css, rootAttrs: { [B_R01_R05_ATTRIBUTE]: 'hold' } },
  ]);

  registerSubpages([
    { mc: 'mma0003365', cardId: 'B-R02', docCss: css, rootAttrs: { [B_R01_R05_ATTRIBUTE]: 'service-number' } }, // 군번찾기 안내
    // 나라사랑 가게조회 탭: 원본 본문이 비어 있고 탭 줄도 없어(2026-12-18 확인) 탭 묶음으로 찾을 수 없으므로 주소로 등록한다.
    { mc: 'mma0003357', cardId: 'B-R05', docCss: css, rootAttrs: { [B_R01_R05_ATTRIBUTE]: 'shop' } },
  ]);

  // 첫 페이지 위쪽 탭(.tab_common)으로 다른 mc 페이지로 넘어가는 카드는 탭 묶음으로 등록한다(2026-12-18 확인한 탭).
  registerSubpageFamilies([
    {
      // 동원 표준훈련장 가는길: 훈련장(사단)별 탭 36개
      id: 'b-r03-field', cardId: 'B-R03', match: () => hasTabTo('mma0002096'),
      docCss: css, rootAttrs: { [B_R01_R05_ATTRIBUTE]: 'field' },
    },
    {
      // 나라사랑 가게: 나라사랑 가게란?·가게조회·신청 안내
      id: 'b-r05-shop', cardId: 'B-R05', match: () => hasTabTo('mma0003356'),
      docCss: css, rootAttrs: { [B_R01_R05_ATTRIBUTE]: 'shop' },
    },
  ]);
}
