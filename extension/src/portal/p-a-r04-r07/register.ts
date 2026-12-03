// p-a-r04-r07: 병무민원 첫 화면 A 그룹 더보기 카드 4개의 세부 화면을 공통 틀(../page)에 등록한다.
// 카드: 입영판정검사 일정 변경, 입영일자 연기포기, 취업맞춤특기병 지원, 지원서 수정(지원서수정·희망순위변경)
//       — 화면 5개.
// 배너·`민원 첫 화면`·탭·화면 판별·본문 꾸밈은 모두 공통 틀이 한다(docs/p-a-r04-r07.md).
import { getPortalCard } from '../../catalog/portalCards';
import { registerPortalPages } from '../page/registry';

const CARD_IDS = ['P-A-R04', 'P-A-R05', 'P-A-R06', 'P-A-R07'] as const;

export function registerPAR04R07(): void {
  try {
    registerPortalPages(CARD_IDS.map((id) => ({ card: getPortalCard(id) })));
  } catch (error) {
    // 카드 ID가 portalCards.ts 에서 사라졌을 때 등: 등록하지 않으면 그 화면들은 원본 그대로 보인다.
    console.error('[bmgj] p-a-r04-r07 register failed', error);
  }
}
