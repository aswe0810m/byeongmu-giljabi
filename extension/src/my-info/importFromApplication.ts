// 내 정보 — 통합지원서에서 인적사항 불러오기(사용자 결정 2026-12-19).
// 내 정보 창의 버튼을 누르면 '불러오기 요청'을 저장해 두고 이 탭을 병무민원으로 옮긴다.
// 옮기는 곳은 병무민원 통합지원서 메뉴(index_mwps.jsp?menuNo=22041, 사용자 결정 2026-12-19). 로그인 전이면 원본이 로그인을 요구하고
// (본인인증은 사용자가 직접), 로그인되면 안내 화면의 '예'를 한 번 눌러 기본정보 화면으로 간다(원본 자격 확인·접속 대기열은 그대로 거침).
// 기본정보 화면이 열리면 그 프레임의 병무길잡이(profileSync.ts)가 요청을 보고 지원서 내용을 내 정보에 한 번 저장한 뒤
// 결과 문구를 남긴다. 저장·다음·제출 버튼은 누르지 않는다.
// 처음 만든 방식(보이지 않는 프레임으로 지원서를 열기)은 원본 병무민원 화면이 바깥 틀(window.top)의 메뉴 정보를 읽어야
// 넘어가서, 병무청 화면에서는 바깥 틀이 다른 사이트라 멈췄다(2026-12-19 확인). 그래서 화면을 직접 옮기는 방식으로 바꿨다.
// 로그인은 사용자가 직접 한다. 로그인 전에는 버튼을 쓰지 못하게 한다(LoginBox와 같은 bmgj.portalLogin.v1을 본다).
import { portalMenuUrl } from '../catalog/portalCards';

/** 통합지원서 작성 메뉴 */
export const APPLICATION_MENU = '22041';
/** 불러오기 요청. 값은 요청한 시각뿐이고 개인 정보는 넣지 않는다. */
export const IMPORT_PENDING_KEY = 'bmgj.myInfoImport.pending.v1';
/** 불러오기 결과 문구. 개인 정보 값은 넣지 않는다. */
export const IMPORT_RESULT_KEY = 'bmgj.myInfoImport.v1';
/** 요청한 뒤 이 시간 안에 기본정보 화면이 열려야 불러온다(본인인증·안내 화면·접속 대기열을 거치는 시간). */
export const IMPORT_PENDING_MS = 15 * 60 * 1000;
/** 결과 문구는 이 시간 안에 내 정보 창을 열면 한 번 보여 준다. */
const RESULT_SHOW_MS = 30 * 60 * 1000;

export interface ImportResult {
  ok: boolean;
  message: string;
  at: number;
}

/** 아직 유효한 불러오기 요청이 있으면 true */
export function pendingIsFresh(data: unknown, now = Date.now()): boolean {
  const at = (data as { at?: unknown } | undefined)?.at;
  return typeof at === 'number' && at <= now && now - at < IMPORT_PENDING_MS;
}

export function cleanImportResult(data: unknown, now = Date.now()): ImportResult | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  if (typeof d.ok !== 'boolean' || typeof d.message !== 'string' || typeof d.at !== 'number') return null;
  if (now - d.at > RESULT_SHOW_MS) return null;
  return { ok: d.ok, message: d.message, at: d.at };
}

/** 불러오기 요청을 남기고 이 탭을 통합지원서 메뉴로 옮긴다(병무청 ↔ 병무민원은 같은 탭, site-switch). */
export async function startImportFromApplication(): Promise<void> {
  await chrome.storage.local.remove(IMPORT_RESULT_KEY);
  await chrome.storage.local.set({ [IMPORT_PENDING_KEY]: { at: Date.now() } });
  location.assign(portalMenuUrl(APPLICATION_MENU)); // https://mwpt.mma.go.kr/caisBMHS/index_mwps.jsp?menuNo=22041
}

/** 지난 불러오기의 결과 문구를 한 번 꺼낸다(꺼내면 지운다). */
export async function takeImportResult(): Promise<ImportResult | null> {
  const data = await chrome.storage.local.get(IMPORT_RESULT_KEY);
  const result = cleanImportResult(data[IMPORT_RESULT_KEY]);
  if (data[IMPORT_RESULT_KEY] !== undefined) await chrome.storage.local.remove(IMPORT_RESULT_KEY);
  return result;
}
