// 내 정보 — 통합지원서에서 인적사항 불러오기(사용자 결정 2026-12-19).
// 내 정보 창의 버튼을 누르면 병무민원 통합지원서 메뉴를 보이지 않는 프레임으로 연다. 메뉴는 먼저 안내 화면을 보여 주므로
// 그 프레임의 병무길잡이가 사용자 대신 '예'를 눌러 기본정보 화면으로 간다(원본의 자격 확인·접속 대기열은 그대로 거침).
// 기본정보 화면이 열리면 그 프레임의 병무길잡이(profileSync.ts)가 지원서 '내 정보에 가져오기'와 같은 방법으로 읽어 내 정보에 저장하고,
// 결과 문구만 저장소에 남기면 이 쪽이 받아서 보여 준다. 저장·다음·제출 버튼은 누르지 않는다.
// 로그인은 사용자가 직접 한다. 로그인 전에는 버튼을 쓰지 못하게 한다(LoginBox와 같은 bmgj.portalLogin.v1을 본다).
import { PORTAL_ORIGIN } from '../catalog/portalCards';

/** 숨은 프레임의 이름 앞부분. 프레임 안에서는 window.name으로 '불러오기용 프레임'인지 안다(다른 화면으로 옮겨도 유지됨). */
export const IMPORT_FRAME_PREFIX = 'bmgj-my-info-import:';
/** 프레임이 결과를 남기는 저장 키. 개인 정보 값은 넣지 않고 결과 문구만 넣는다. */
export const IMPORT_RESULT_KEY = 'bmgj.myInfoImport.v1';
/** 병무민원 바깥 틀이 #main 프레임에 여는 통합지원서 작성 주소(menuNo 22041) */
const IMPORT_URL = `${PORTAL_ORIGIN}/caisBMHS/indexMwps.do?menuNo=22041`;
/** 이 시간 안에 지원서를 읽지 못하면 그만둔다. 안내 화면 '예' → 자격 확인 → 접속 대기열을 거치므로 넉넉히 둔다. */
export const IMPORT_TIMEOUT_MS = 45000;

export interface ImportResult {
  id: string;
  ok: boolean;
  message: string;
}

export function cleanImportResult(data: unknown): ImportResult | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  if (typeof d.id !== 'string' || typeof d.ok !== 'boolean' || typeof d.message !== 'string') return null;
  return { id: d.id, ok: d.ok, message: d.message };
}

const FAILED = '통합지원서를 읽지 못했어요. 병무민원에서 통합지원서 작성 화면이 열리는지 확인한 뒤 다시 눌러 주세요. '
  + '지원서 위쪽의 ‘내 정보에 가져오기’ 버튼으로도 가져올 수 있어요.';

/** 숨은 프레임으로 통합지원서를 열어 내 정보에 불러오고, 결과 문구를 돌려준다. */
export function importFromApplication(): Promise<ImportResult> {
  const id = [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const frame = document.createElement('iframe');
  frame.name = IMPORT_FRAME_PREFIX + id;
  frame.title = '병무길잡이 통합지원서 불러오기(보이지 않음)';
  frame.tabIndex = -1;
  frame.setAttribute('aria-hidden', 'true');
  // 지원서 표가 그려져야(크기가 있어야) 읽을 수 있으므로 display:none 대신 화면 밖에 둔다.
  frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:1280px;height:900px;border:0;opacity:0;pointer-events:none;';
  frame.src = IMPORT_URL;

  // 숨은 프레임의 원본 화면이 탭 제목을 '통합지원서 작성'으로 바꾸므로, 끝나면 원래 제목으로 되돌린다.
  const title = document.title;
  return new Promise((resolve) => {
    let done = false;
    const finish = (result: ImportResult) => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      chrome.storage.onChanged.removeListener(onChange);
      frame.remove();
      document.title = title;
      chrome.storage.local.remove(IMPORT_RESULT_KEY).catch(() => { /* 다음 불러오기 때 덮어씀 */ });
      resolve(result);
    };
    const onChange = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area !== 'local' || !changes[IMPORT_RESULT_KEY]) return;
      const result = cleanImportResult(changes[IMPORT_RESULT_KEY].newValue);
      if (result?.id === id) finish(result);
    };
    const timer = window.setTimeout(() => finish({ id, ok: false, message: FAILED }), IMPORT_TIMEOUT_MS);
    chrome.storage.onChanged.addListener(onChange);
    document.body.append(frame);
  });
}
