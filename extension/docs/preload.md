# preload: 처음 로딩 때 원본 화면 가리기

병무청·병무민원 페이지를 열 때 확장 화면이 준비되기 전에 원본 화면이 잠깐 보이지 않게 한다(사용자 결정 2026-12-12).

## 폴더

| 파일 | 내용 |
| --- | --- |
| `src/preload/preload.css` | 맨 위 문서의 `body`를 숨긴다. `manifest.json`의 `content_scripts`에서 `document_start`(화면을 그리기 전), `all_frames: false`로 넣는다. 빌드 때 `dist/preload.css`로 복사(`vite.config.ts`) |
| `src/preload/reveal.ts` | `revealPage()`: `<html>`에 `bmgj-preload-ready`를 붙여 다시 보이게 한다. `content/main.tsx`가 시작을 마치면(오류로 끝나도) 부른다 |

## 결정과 이유

- 콘텐츠 스크립트(`content.js`)는 DOM이 다 만들어진 직후(`document_end`, `DOMContentLoaded` 때)에 돈다. 그보다 일찍 돌리면 원본 DOM이 없어 기존 코드가 동작하지 않으므로, CSS만 일찍 넣어 가린다.
- `content.js`를 `document_idle`이 아니라 `document_end`에 돌리는 것은 가려진 시간을 줄이기 위해서다. `document_idle`은 `DOMContentLoaded` 뒤 최대 200ms 또는 페이지 로딩이 끝날 때까지 늦어질 수 있다. 원본 이미지·프레임이 다 받아지기 전에 돌므로, 프레임 안 문서는 지금처럼 프레임의 `load`를 기다려 읽는다.
- 확장이 바꾸지 않는 페이지나 `원래 화면 보기`에서도 시작이 끝나는 즉시(화면 설정을 읽는 데 걸리는 시간만큼) 보인다.
- React가 첫 화면을 그리고 원본을 숨긴 다음 보이도록 두 프레임(`requestAnimationFrame` 두 번) 기다린다. 탭이 뒤에 있어 프레임이 멈추면 0.5초 뒤에 보인다.
- 확장 스크립트가 아예 돌지 못해도 화면이 비어 있지 않게, 3초 뒤에는 CSS 애니메이션으로 저절로 보인다. 그래서 `visibility`에 `!important`를 쓰지 않는다(쓰면 애니메이션이 덮지 못함).
- iframe 안(병무민원 본문 프레임 등)은 가리지 않는다. 바깥 문서가 보일 때 프레임 안이 늦게 다듬어지면 그 부분은 잠깐 원본이 보일 수 있다.
