// b-m01-m03: 병무청 메인 B 그룹(전역·예비군) 위쪽 카드 중 병무청 페이지로 가는 3개(B-M01~B-M03)를
// 병무청 하위 페이지 공통 틀(../subpage)에 등록한다. B-M04(예비군 홈페이지)는 다른 사이트, B-M05는 병무민원 첫 화면이라 제외.
// 헤더·카드 배너·원래 화면 전환·오류 복원은 공통 틀이 하고, 여기서는 이 페이지들에만 필요한 본문 꾸밈(b-m01-m03.css)과
// 페이지 표식만 넘긴다(docs/b-m01-m03.md).
import { registerSubpageFamilies, registerSubpages, type SubpageEntry } from '../subpage/pages';
import css from './b-m01-m03.css?inline';

/** 새 화면일 때 <html>에 붙는 표식. 값으로 페이지를 고른다(certificate·training·faq). */
export const B_M01_M03_ATTRIBUTE = 'data-bmgj-b-m01-m03';

type PageKind = 'certificate' | 'training' | 'faq';

function page(mc: string, cardId: string, kind: PageKind): SubpageEntry {
  return { mc, cardId, docCss: css, rootAttrs: { [B_M01_M03_ATTRIBUTE]: kind } };
}

export function registerBM01M03(): void {
  registerSubpages([
    // B-M01 병적증명서 등 발급안내(탭 없음)
    page('usr0000146', 'B-M01', 'certificate'),
    // B-M02 병력동원훈련소집: 원본 탭(.tab_common)으로 이어진 페이지. 2026-12-18 확인.
    // 탭 `동원훈련 우대기관`은 contents.do가 아니라 /about/udgg/list.do?mc=mma0002456 으로 가서 아래 탭 묶음으로 등록한다.
    page('mma0002242', 'B-M02', 'training'), // 동원훈련 입영
    page('usr0000195', 'B-M02', 'training'), // 동원훈련 연기
    page('mma0002244', 'B-M02', 'training'), // 입영시 준비사항 및 권익보장
    page('usr0000208', 'B-M02', 'training'), // 지방청 상담 연락처
    // B-M03 예비군 FAQ: 원본 탭 3개. 게시판이 아니라 한 페이지에 목차 표 + 질문·답이 모두 있는 본문 페이지다.
    page('mma0003402', 'B-M03', 'faq'), // 예비군 편성 / 병적 관련 FAQ
    page('mma0003403', 'B-M03', 'faq'), // 병력동원지정 관련 FAQ
    page('mma0003404', 'B-M03', 'faq'), // 병력동원훈련소집 관련 FAQ
  ]);

  // B-M02 탭 `동원훈련 우대기관`(/about/udgg/list.do?mc=mma0002456, 우대기관 조회 목록·지도). 주소가 contents.do가 아니라
  // 위에서 mc로 찾을 수 없으므로, 원본 탭 줄에 `동원훈련 입영`(mma0002242)으로 가는 탭이 있으면 B-M02 페이지로 본다.
  registerSubpageFamilies([
    {
      id: 'b-m02-training', cardId: 'B-M02',
      match: () => document.querySelector('#colgroup .tab_common a[href*="mc=mma0002242"]') !== null,
      docCss: css, rootAttrs: { [B_M01_M03_ATTRIBUTE]: 'training' },
    },
  ]);
}
