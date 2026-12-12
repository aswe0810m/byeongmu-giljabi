// preload: 확장 화면 준비가 끝나면 preload.css가 숨겨 둔 화면을 보이게 한다.
// React가 첫 화면을 그리고(원본 숨기기 포함) 브라우저가 한 번 그린 뒤에 보이도록 두 프레임 기다린다.

export const PRELOAD_READY_CLASS = 'bmgj-preload-ready';

export function revealPage(): void {
  const show = () => document.documentElement.classList.add(PRELOAD_READY_CLASS);
  try {
    requestAnimationFrame(() => requestAnimationFrame(show));
  } catch {
    show();
  }
  // 탭이 뒤에 있어 requestAnimationFrame이 멈춰도 늦게나마 보이게 한다.
  window.setTimeout(show, 500);
}
