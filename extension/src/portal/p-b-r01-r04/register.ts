// p-b-r01-r04: 병무민원 전역·예비군 더보기의 네 메뉴를 기존 세부 화면 공통 틀에 등록한다.
// 원본 본문·입력·신청 동작은 유지하고 배너·헤더·본문 꾸밈·원래 화면 전환을 공통 틀에 맡긴다.
import { getPortalCard } from '../../catalog/portalCards';
import { registerPortalPages } from '../page/registry';
import errorBackCss from './errorBack.css?inline';

const CARD_IDS = ['P-B-R01', 'P-B-R02', 'P-B-R03', 'P-B-R04'] as const;

export function registerPBR01R04(): void {
  try {
    // 신청 대상이 아니면 나오는 원본 안내 화면의 `돌아가기`를 다듬는 CSS(errorBack.css)를 네 화면에 같이 넣는다.
    registerPortalPages(CARD_IDS.map((id) => ({ card: getPortalCard(id), frameCss: errorBackCss })));
  } catch (error) {
    // 카드가 사라지는 등 등록에 실패하면 기존 원본 화면을 유지한다.
    console.error('[bmgj] p-b-r01-r04 register failed', error);
  }
}
