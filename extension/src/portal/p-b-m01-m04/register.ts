// p-b-m01-m04: 병무민원 첫 화면 B 그룹(전역·예비군) 메인 카드 4개의 세부 화면을 공통 틀(../page)에 등록한다.
// 카드: 동원훈련 연기, 소집통지서 출력, 훈련 일자·교통편 조회, 병적증명서 발급 — 화면 4개(탭 없음).
// 배너·`민원 첫 화면`·화면 판별·본문 꾸밈은 입영 준비(현역) 카드와 같은 공통 틀이 한다(docs/p-b-m01-m04.md).
import { getPortalCard } from '../../catalog/portalCards';
import { registerPortalPages } from '../page/registry';

const CARD_IDS = ['P-B-M01', 'P-B-M02', 'P-B-M03', 'P-B-M04'] as const;

export function registerPBM01M04(): void {
  try {
    registerPortalPages(CARD_IDS.map((id) => ({ card: getPortalCard(id) })));
  } catch (error) {
    // 카드 ID가 portalCards.ts 에서 사라졌을 때 등: 등록하지 않으면 그 화면들은 원본 그대로 보인다.
    console.error('[bmgj] p-b-m01-m04 register failed', error);
  }
}
