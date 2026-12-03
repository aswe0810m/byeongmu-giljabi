// p-a-r08-r11: 병무민원 입영 준비 더보기의 네 메뉴를 기존 세부 화면 공통 틀에 등록한다.
// 원본 본문·입력·신청 동작은 유지하고 배너·헤더·본문 꾸밈·원래 화면 전환을 공통 틀에 맡긴다.
import { getPortalCard } from '../../catalog/portalCards';
import { registerPortalPages } from '../page/registry';
import cancelConfirmCss from './cancelConfirm.css?inline';

const CARD_IDS = ['P-A-R08', 'P-A-R09', 'P-A-R10', 'P-A-R11'] as const;

export function registerPAR08R11(): void {
  try {
    registerPortalPages(CARD_IDS.map((id) => ({
      card: getPortalCard(id),
      frameCss: id === 'P-A-R08' ? cancelConfirmCss : undefined,
    })));
  } catch (error) {
    // 카드가 사라지는 등 등록에 실패하면 기존 원본 화면을 유지한다.
    console.error('[bmgj] p-a-r08-r11 register failed', error);
  }
}
