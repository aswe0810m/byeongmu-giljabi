// A-R01 병역이행일정안내: 원본의 일정 그림(1장)과 단계 그림(4장)은 옛 파란·회색 그림에 작은 글자가 박혀 있어
// 읽기 어렵고 초록 새 화면과 어울리지 않는다. 그림의 대체 글(alt)에 같은 내용이 글로 들어 있어서(2026-12-02 확인),
// 그 글로 일정표와 단계 카드를 만들어 그림 자리에 보여 준다(A-R05가 숨은 글을 본문으로 쓴 것과 같은 방식).
// - 원본 요소는 바꾸지 않는다. 만든 화면은 Shadow DOM 호스트 하나이고, 처음에는 숨겨 둔다(style 속성).
//   새 화면일 때만 a-r01-r04.css가 호스트를 보이게 하고 원본 그림을 숨긴다. 원래 화면 보기에서는 원본 그림 그대로.
// - 대체 글 형식이 바뀌어 읽지 못하면 아무것도 만들지 않는다(원본 그림이 그대로 보인다).

export const SCHEDULE_HOST_ID = 'bmgj-a-r01-r04-schedule';

interface Milestone { age: string; label: string }
interface Stage { title: string; items: string[]; notes: string[]; services: string }

/** 대체 글은 "1년:28시간"처럼 쌍점 뒤를 붙여 써서 화면용으로 "1년: 28시간"으로 띄운다. */
const spaced = (text: string) => text.replace(/\s*:\s*/g, ': ').trim();

/** "20세:입대, 22세:전역, …" */
function readMilestones(alt: string): Milestone[] {
  return alt.split(',').map((part) => part.trim()).filter(Boolean).map((part) => {
    const m = /^(\d{1,2}세)\s*:\s*(.+)$/.exec(part);
    return m ? { age: m[1], label: m[2].trim() } : null;
  }).filter((m): m is Milestone => m !== null);
}

/** "동원훈련(4년) : 1년:28시간(2박3일)(관련서비스: 동원훈련·예비군)" */
function readStage(alt: string): Stage | null {
  const colon = alt.indexOf(' : ');
  if (colon < 1) return null;
  const title = alt.slice(0, colon).trim();
  let rest = alt.slice(colon + 3).trim();
  let services = '';
  const service = /\(\s*관련서비스\s*:\s*([^)]*)\)\s*$/.exec(rest);
  if (service) {
    services = service[1].trim();
    rest = rest.slice(0, service.index).trim();
  }
  // "1년:20시간 *전역5~6년차 병"처럼 '*'로 시작하는 대상 안내는 항목과 나눠 작은 글자로 보여 준다.
  const parts = rest.split(/,\s*|\s+(?=\*)/).map((part) => part.trim()).filter(Boolean);
  const items = parts.filter((part) => !part.startsWith('*')).map(spaced);
  const notes = parts.filter((part) => part.startsWith('*')).map((part) => `※ ${part.slice(1).trim()}`);
  return title && items.length ? { title, items, notes, services: services.replace(/,\s*/g, ', ') } : null;
}

const STYLE = `
:host { display: block; }
.wrap { color: var(--bmgj-text, #1D3530); font-size: 15px; line-height: 1.6; }
.timeline {
  position: relative; display: grid; grid-template-columns: repeat(var(--count), minmax(0, 1fr));
  margin: 0; padding: 22px 12px 18px; list-style: none;
  border: 1px solid var(--bmgj-border, #E3EAE5); border-radius: 16px; background: var(--bmgj-card, #FBFCFA);
}
.timeline::before {
  /* 첫 점의 가운데부터 마지막 점의 가운데까지(나이 줄 20px + 간격 6px + 점 16px의 절반 = 위 여백 22px에서 34px 아래) */
  content: ""; position: absolute; left: calc(12px + (100% - 24px) / var(--count) / 2); right: calc(12px + (100% - 24px) / var(--count) / 2);
  top: 54px; height: 4px; border-radius: 2px; background: var(--bmgj-highlight-border, #B5D2BF);
}
.timeline li { position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
.age { height: 20px; font-size: 14px; font-weight: 700; line-height: 20px; color: var(--bmgj-text-sub, #5D7068); }
.dot {
  position: relative; z-index: 1; box-sizing: border-box; width: 16px; height: 16px; border-radius: 50%;
  background: #FFFFFF; border: 4px solid var(--bmgj-brand, #266D54);
}
.timeline li:first-child .dot, .timeline li:last-child .dot { background: var(--bmgj-brand, #266D54); }
.label { font-size: 15px; font-weight: 700; word-break: keep-all; }
.stages {
  display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px;
  margin: 16px 0 0; padding: 0; list-style: none; counter-reset: stage;
}
.stage {
  display: flex; flex-direction: column; min-width: 0; padding: 16px 16px 14px;
  border: 1px solid var(--bmgj-border, #E3EAE5); border-radius: 16px; background: #FFFFFF; counter-increment: stage;
}
.stage h3 { display: flex; align-items: center; gap: 8px; margin: 0 0 10px; font-size: 16px; font-weight: 700; line-height: 1.4; }
.stage h3::before {
  content: counter(stage); flex: 0 0 auto; width: 22px; height: 22px; border-radius: 50%;
  background: var(--bmgj-brand, #266D54); color: #FFFFFF; font-size: 12px; line-height: 22px; text-align: center;
}
.stage ul { margin: 0 0 12px; padding: 0; list-style: none; }
.stage li { position: relative; margin: 4px 0 0; padding-left: 14px; font-size: 14px; line-height: 1.55; word-break: keep-all; }
.stage li::before {
  content: ""; position: absolute; left: 2px; top: 0.62em; width: 5px; height: 5px; border-radius: 50%;
  background: var(--bmgj-bullet, #527567);
}
.note { margin: -6px 0 12px; padding-left: 14px; font-size: 13px; line-height: 1.5; color: var(--bmgj-text-sub, #5D7068); }
.services {
  /* 카드 높이가 달라도 관련 서비스 칸은 카드 아래에 맞춘다 */
  margin: auto 0 0; padding: 8px 10px; border-radius: 10px; background: var(--bmgj-highlight-bg, #EEF6EE);
  font-size: 13px; line-height: 1.5; color: var(--bmgj-brand, #266D54); word-break: keep-all;
}
.services b { font-weight: 700; }
@media (max-width: 1023px) { .stages { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
`;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

/** 일정 그림 아래 단계 그림 4장이 있는 원본 본문에서 대체 글을 읽어 일정표를 만든다. */
export function startScheduleSummary(): void {
  if (document.getElementById(SCHEDULE_HOST_ID)) return;
  const block = document.querySelector<HTMLElement>('#contents > .layout_h3:first-child');
  const timelineImg = block?.querySelector<HTMLImageElement>(':scope > .table_scroll > img');
  const stageImgs = [...(block?.querySelectorAll<HTMLImageElement>('ul.usr_42 > li > img') ?? [])];
  if (!block || !timelineImg || stageImgs.length !== 4) return;

  const milestones = readMilestones(timelineImg.alt);
  const stages = stageImgs.map((img) => readStage(img.alt));
  if (milestones.length < 3 || stages.some((s) => s === null)) return;

  const host = el('div');
  host.id = SCHEDULE_HOST_ID;
  host.style.display = 'none'; // 새 화면일 때만 a-r01-r04.css가 보이게 한다
  const shadow = host.attachShadow({ mode: 'open' });
  const style = el('style');
  style.textContent = STYLE;
  const wrap = el('div', 'wrap');

  const timeline = el('ol', 'timeline');
  timeline.style.setProperty('--count', String(milestones.length));
  timeline.setAttribute('aria-label', '나이별 병역 일정');
  for (const m of milestones) {
    const li = el('li');
    li.append(el('span', 'age', m.age), el('span', 'dot'), el('span', 'label', m.label));
    timeline.append(li);
  }

  const list = el('ol', 'stages');
  list.setAttribute('aria-label', '병역 이행 단계');
  for (const stage of stages as Stage[]) {
    const item = el('li', 'stage');
    const items = el('ul');
    for (const text of stage.items) items.append(el('li', undefined, text));
    item.append(el('h3', undefined, stage.title), items);
    for (const note of stage.notes) item.append(el('p', 'note', note));
    if (stage.services) {
      const services = el('p', 'services');
      services.append(el('b', undefined, '관련 서비스 '), document.createTextNode(stage.services));
      item.append(services);
    }
    list.append(item);
  }

  wrap.append(timeline, list);
  shadow.append(style, wrap);
  // 일정 그림 자리(첫 .table_scroll) 앞에 둔다
  timelineImg.parentElement!.before(host);
}
