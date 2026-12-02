// A-R02 병무청 지정병원: 병무청 페이지(www.mma.go.kr) 안에 iframe으로 들어 있는 병무민원 "지정병원 조회" 화면을
// 새 화면일 때만 초록 양식으로 다듬는다. 원본은 옛 파란 표·회색 버튼이라 바깥의 새 화면과 어울리지 않는다.
// - 이 iframe은 다른 출처(mwpt.mma.go.kr)라 바깥 페이지 CSS가 닿지 않는다. 확장 프로그램이 모든 프레임에서 돌므로
//   iframe 안에서 직접 CSS를 넣는다(content/main.tsx의 병무민원 프레임 쪽에서 부른다).
// - 바깥 페이지와 같은 화면 설정(bmgj.prefs의 viewMode)을 따른다. 원래 화면 보기면 CSS를 빼고 표식을 뗀다.
// - 입력값·조회 동작·이벤트는 원본 그대로이고 모양만 바꾼다.
import { loadPrefs, subscribePrefs, type Prefs } from '../storage/prefs';

const FRAME_PATH = '/caisBMHS/dmem/dmem/mwgr/gont/selectJJByeongWonJH_P.do';
const FRAME_ATTRIBUTE = 'data-bmgj-a-r01-r04-frame';
const STYLE_ID = 'bmgj-a-r01-r04-hospital-frame';

const CSS = `
html[${FRAME_ATTRIBUTE}] body {
  background: #FFFFFF !important;
  color: #1D3530;
  font-family: "Pretendard GOV", Pretendard, -apple-system, "Malgun Gothic", sans-serif !important;
  font-size: 15px;
}
/* 원본 .contents_box에 이미 안쪽 여백(20px)이 있어 #contents에는 여백을 더하지 않는다(더하면 iframe보다 넓어져 가로 스크롤이 생김) */
html[${FRAME_ATTRIBUTE}] #contents .contents_box { padding: 16px 20px 20px !important; }
html[${FRAME_ATTRIBUTE}] #contents table.table_row { margin: 0 !important; }
html[${FRAME_ATTRIBUTE}] #contents table {
  width: 100% !important;
  border-collapse: separate !important;
  border-spacing: 0;
  border: 1px solid #E3EAE5 !important;
  border-radius: 14px;
  overflow: hidden;
  background: #FFFFFF;
}
html[${FRAME_ATTRIBUTE}] #contents caption {
  position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;
}
html[${FRAME_ATTRIBUTE}] #contents :is(th, td) {
  padding: 10px 14px !important;
  border: 0 !important;
  border-bottom: 1px solid #E3EAE5 !important;
  background-image: none !important;
  font-size: 14px !important;
  line-height: 1.55;
  color: #1D3530;
  vertical-align: middle;
}
html[${FRAME_ATTRIBUTE}] #contents tr:last-child > :is(th, td) { border-bottom: 0 !important; }
html[${FRAME_ATTRIBUTE}] #contents :is(th, thead td) {
  background: #FBFCFA !important;
  color: #5D7068 !important;
  font-weight: 600 !important;
}
html[${FRAME_ATTRIBUTE}] #contents table.table_row th { border-right: 1px solid #E3EAE5 !important; }
html[${FRAME_ATTRIBUTE}] #contents table.table_col thead th { border-bottom: 1px solid #E3EAE5 !important; }
/* 결과 줄은 줄 전체를 누르면 진료과목이 나온다(tr onclick). 누를 수 있게 보이도록 병원명을 초록 굵은 글자로, 마우스를 올리면 줄을 옅게 칠한다 */
html[${FRAME_ATTRIBUTE}] #contents table.table_col tbody tr[onclick] { cursor: pointer; }
html[${FRAME_ATTRIBUTE}] #contents table.table_col tbody tr[onclick]:hover > td { background: #F3FAF5 !important; }
html[${FRAME_ATTRIBUTE}] #contents table.table_col tbody tr[onclick] > td:first-child { color: #266D54 !important; font-weight: 700; }
/* 지정일(2026-12-02)이 좁은 칸에서 두 줄로 꺾이지 않게 */
html[${FRAME_ATTRIBUTE}] #contents table.table_col :is(th, td):last-child { white-space: nowrap; }
html[${FRAME_ATTRIBUTE}] #contents :is(select, input[type="text"]) {
  box-sizing: border-box;
  height: 38px !important;
  margin: 2px 4px 2px 0 !important;
  padding: 0 10px !important;
  border: 1px solid #D5E2DA !important;
  border-radius: 8px;
  background-color: #FFFFFF !important;
  font: inherit;
  font-size: 14px !important;
  color: #1D3530;
  vertical-align: middle;
}
html[${FRAME_ATTRIBUTE}] #contents :is(select, input[type="text"]):focus-visible { outline: 2px solid #298773; outline-offset: 1px; }
/* 원본 label은 위쪽 정렬이라 "병원주소(시군구 입력)" 글자가 입력칸보다 위로 뜬다 */
html[${FRAME_ATTRIBUTE}] #contents td label { vertical-align: middle; margin-right: 6px; font-size: 14px; color: #5D7068; }
html[${FRAME_ATTRIBUTE}] #contents span.button {
  display: inline-flex;
  margin: 2px 0 !important;
  padding: 0 !important;
  border: 0 !important;
  background: none !important;
  vertical-align: middle;
}
html[${FRAME_ATTRIBUTE}] #contents span.button a {
  display: inline-flex;
  align-items: center;
  height: 38px;
  padding: 0 20px !important;
  border: 0 !important;
  border-radius: 8px;
  background: #266D54 !important;
  color: #FFFFFF !important;
  font-size: 14px !important;
  font-weight: 700 !important;
  text-decoration: none;
}
/* 빨간 안내 3줄 → 주황 주의 상자(병무청 새 화면의 주의 상자와 같은 색) */
html[${FRAME_ATTRIBUTE}] #contents form > ul {
  margin: 14px 0 !important;
  padding: 12px 16px !important;
  list-style: none;
  border: 1px solid #EBC27F;
  border-left-width: 5px;
  border-radius: 12px;
  background: #FFF6E6;
}
html[${FRAME_ATTRIBUTE}] #contents form > ul > li { margin: 2px 0 !important; padding: 0 !important; background: none !important; }
html[${FRAME_ATTRIBUTE}] #contents em.em_red { font-style: normal; font-size: 14px; color: #6B4A12 !important; }
html[${FRAME_ATTRIBUTE}] #contents .scrollbar_x { margin: 0 !important; }
`;

function apply(prefs: Prefs): void {
  const on = prefs.viewMode !== 'original';
  const html = document.documentElement;
  let style = document.getElementById(STYLE_ID);
  if (on) {
    if (!style) {
      style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = CSS;
      (document.head ?? html).append(style);
    }
    html.setAttribute(FRAME_ATTRIBUTE, 'hospital');
  } else {
    style?.remove();
    html.removeAttribute(FRAME_ATTRIBUTE);
  }
}

/** 병무민원 프레임에서 부른다. 병무청 페이지 안에 들어간 지정병원 조회 화면일 때만 동작한다. */
export function startHospitalFrame(): void {
  if (location.hostname !== 'mwpt.mma.go.kr' || location.pathname !== FRAME_PATH || window.top === window) return;
  // 바깥 페이지가 병무청 누리집일 때만(다른 곳에 들어간 경우는 건드리지 않는다)
  const outer = location.ancestorOrigins?.[0] ?? '';
  if (outer && outer !== 'https://www.mma.go.kr') return;
  void loadPrefs().then(apply).catch((error) => console.error('[bmgj] a-r01-r04 hospital frame failed', error));
  subscribePrefs(apply);
}
