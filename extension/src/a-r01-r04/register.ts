// a-r01-r04: 병무청 메인 A 그룹 더보기 카드 4개(A-R01~A-R04)가 여는 페이지를 병무청 하위 페이지 공통 틀(../subpage)에 등록한다.
// 헤더·카드 배너·원래 화면 전환·오류 복원은 공통 틀이 하고, 여기서는 이 페이지들에만 필요한 본문 꾸밈(a-r01-r04.css)과
// 페이지 표식만 넘긴다(docs/a-r01-r04.md).
import { registerSubpageFamilies, registerSubpages } from '../subpage/pages';
import css from './a-r01-r04.css?inline';
import { startScheduleSummary } from './schedule';

/** 새 화면일 때 <html>에 붙는 표식. 값으로 페이지를 고른다(schedule·hospital·faq·customer). */
export const A_R01_R04_ATTRIBUTE = 'data-bmgj-a-r01-r04';

/** FAQ 게시판 탭 6개(각 군 공통 317, 육군 118, 해군 119, 해병대 120, 공군 121, 취업맞춤특기병 314). 2026-12-02 확인 */
const FAQ_BOARDS = new Set(['317', '118', '119', '120', '121', '314']);

/** 지금 문서가 FAQ 게시판(목록·검색 결과·다른 쪽·글 보기)이면 true. 원본을 숨기기 전에 불린다. */
function isFaqBoard(): boolean {
  if (location.pathname !== '/board/boardList.do' && location.pathname !== '/board/boardView.do') return false;
  // 검색·쪽 이동은 POST라 주소에 게시판 번호가 없을 수 있어 검색 양식의 값도 본다(subpage/pages.ts와 같은 방식).
  const fromUrl = new URLSearchParams(location.search).get('gesipan_id');
  const fromForm = document.querySelector<HTMLInputElement>('#contents [name="gesipan_id"]')?.value;
  const id = (fromUrl || fromForm || '').trim();
  return FAQ_BOARDS.has(id);
}

export function registerAR01R04(): void {
  registerSubpages([
    { mc: 'usr0000042', cardId: 'A-R01', docCss: css, rootAttrs: { [A_R01_R04_ATTRIBUTE]: 'schedule' } },
    { mc: 'usr0000147', cardId: 'A-R02', docCss: css, rootAttrs: { [A_R01_R04_ATTRIBUTE]: 'hospital' } },
    // B 그룹 더보기의 고객센터안내(B-R04)도 같은 페이지다. 두 카드의 이름·설명·아이콘이 같아 A-R04로 등록한다.
    { mc: 'usr0000281', cardId: 'A-R04', docCss: css, rootAttrs: { [A_R01_R04_ATTRIBUTE]: 'customer' } },
  ]);
  // A-R01: 그림 대체 글로 일정표를 만들어 둔다(처음에는 숨김, 새 화면일 때만 CSS가 보이게 함. schedule.ts)
  const params = new URLSearchParams(location.search);
  if (location.hostname === 'www.mma.go.kr' && location.pathname === '/contents.do' && params.getAll('mc').join() === 'usr0000042') {
    try { startScheduleSummary(); } catch (error) { console.error('[bmgj] a-r01-r04 schedule summary failed', error); }
  }
  // FAQ는 게시판이라 주소(mc) 하나가 아니라 탭 6개로 이어진 묶음으로 등록한다.
  registerSubpageFamilies([
    { id: 'a-r03-faq', cardId: 'A-R03', docCss: css, rootAttrs: { [A_R01_R04_ATTRIBUTE]: 'faq' }, match: isFaqBoard },
  ]);
}
