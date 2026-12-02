// a-r05: 병무청 메인 더보기 카드 `입영시 유의사항`(A-R05) 페이지를 병무청 하위 페이지 공통 틀(../subpage)에 등록한다.
// 헤더·카드 배너·원래 화면 전환·오류 복원은 공통 틀이 하고, 여기서는 이 페이지에만 필요한 본문 꾸밈(a-r05.css)과
// 페이지 표식만 넘긴다(docs/a-r05.md).
import { registerSubpages } from '../subpage/pages';
import css from './a-r05.css?inline';

/** 새 화면일 때 <html>에 붙는 표식. a-r05.css가 이 페이지만 고를 때 쓴다. */
export const A_R05_ATTRIBUTE = 'data-bmgj-a-r05';

export function registerAR05(): void {
  registerSubpages([
    { mc: 'usr0000294', cardId: 'A-R05', docCss: css, rootAttrs: { [A_R05_ATTRIBUTE]: 'notice' } },
  ]);
}
