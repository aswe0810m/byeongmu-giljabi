// p-a-r01-r03: 병무민원 첫 화면 A 그룹 더보기 카드 3개의 세부 화면을 공통 틀(../page)에 등록한다.
// 카드: 검사 희망일정 조회, 검사 일자·장소 조회, 검사 출석확인서 — 화면 3개(탭 없음).
// 배너·`민원 첫 화면`·화면 판별·본문 꾸밈은 모두 공통 틀이 한다(docs/p-a-r01-r03.md).
import { getPortalCard } from '../../catalog/portalCards';
import { registerPortalPages } from '../page/registry';
import certificateCss from './certificate.css?inline';
import hopeScheduleCss from './hopeSchedule.css?inline';

const CARD_IDS = ['P-A-R01', 'P-A-R02', 'P-A-R03'] as const;

/** 카드별 프레임 CSS. 희망일정 조회: 조회 조건 표를 한 줄로, 출석확인서: 확인서 표의 머리 칸이 꺾이지 않게. */
const FRAME_CSS: Partial<Record<(typeof CARD_IDS)[number], string>> = {
  'P-A-R01': hopeScheduleCss,
  'P-A-R03': certificateCss,
};

export function registerPAR01R03(): void {
  try {
    registerPortalPages(CARD_IDS.map((id) => ({ card: getPortalCard(id), frameCss: FRAME_CSS[id] })));
  } catch (error) {
    // 카드 ID가 portalCards.ts 에서 사라졌을 때 등: 등록하지 않으면 그 화면들은 원본 그대로 보인다.
    console.error('[bmgj] p-a-r01-r03 register failed', error);
  }
}
