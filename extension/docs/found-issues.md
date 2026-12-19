# 발견한 문제

작업하다가 그 작업의 범위 밖에서 발견해서 아직 고치지 않은 문제를 적습니다([CONTRIBUTING.md 3절](../../CONTRIBUTING.md#3-작업-범위)).

- **버그**: 원래 의도대로 동작하지 않는 것. `fix/` 브랜치로 고칩니다.
- **고칠 만한 것**: 의도대로 동작하지만 바꾸면 더 나아지는 것. `feature/` 브랜치로 고칩니다.

항목 하나를 브랜치 하나로 고치고, 고친 PR에서 그 항목을 지웁니다.

## 쓰는 형식

```markdown
### 한 줄 제목
- 발견: 날짜, 이름, 어느 작업에서 (브랜치나 PR 번호)
- 문제: 어떤 화면에서 무엇이 잘못되는지 (고칠 만한 것은 지금 어떻고 어떻게 바꾸면 좋은지)
- 위치: 관련 파일·함수 (알면)
- 고칠 방향: (알면)
```

## 버그

### 로그아웃 뒤 병무민원 새 화면 위쪽에 로그인 버튼이 보이지 않음
- 발견: 2026-11-26, 김도형, 내 정보 작업(PR #12)
- 문제: 로그아웃 상태에서 원본 위쪽 링크(`#util_layout2`)의 글자는 `로그인`이 아니라 `접속하기`다. 새 화면은 `로그인` 글자만 찾아서 로그인 버튼을 그리지 않는다.
- 위치: `extension/src/portal/portalDom.ts`의 `utilElements()` (`login` 찾는 줄)
- 고칠 방향: `접속하기`도 로그인 링크로 본다. 내 정보는 같은 판단을 `src/my-info/portalLogin.ts`에서 따로 하고 있어서, 고친 뒤 이 판단을 한 곳으로 합칠 수 있다.

### 병무청 첫 화면에 안내 페이지가 뜨면 새 화면이 나오지 않음
- 발견: 2026-11-26, 김도형, 내 정보 작업(PR #12)
- 문제: 병무청 첫 화면(`www.mma.go.kr/`) 자리에 본인선택원 신청 안내 페이지가 떠 있을 때, 원래 첫 화면 요소를 찾지 못해 콘솔에 `[bmgj] DOM not found`가 나오고 새 화면이 적용되지 않는다.
- 위치: `extension/src/content/main.tsx`의 `findOriginalDom()` 호출, `extension/src/content/mount.ts`의 `findOriginalDom()`
- 고칠 방향: (아직 정하지 않음) 안내 페이지가 뜨는 경우에 화면을 어떻게 보여 줄지 먼저 정해야 한다.

### 하위 페이지 게시판의 쪽 번호 중 지금 쪽이 아닌 번호가 작게 위로 치우침
- 발견: 2026-12-02, 김도형, A-R01~A-R04 작업(`feature/a-r01-r04-pages`)
- 문제: 공통 틀은 쪽 번호(`.page a span`)를 둥근 상자로 바꾸지만, 원본 `span.off`(지금 쪽이 아닌 번호)에 남은 여백·정렬 때문에 그 번호만 글자가 작게 위로 치우친다(예: FAQ 목록의 `2`). A-R03 FAQ는 그 페이지 CSS에서만 맞췄다.
- 위치: `extension/src/subpage/content.css`의 `html.bmgj-sub #contents .page a span` 규칙
- 고칠 방향: 같은 규칙에 `box-sizing: border-box; padding: 0; line-height: 1; font-size: 14px` 등을 더해 `.on`과 `.off`를 같은 크기 상자로 맞춘다. 그 뒤 `a-r01-r04.css`의 쪽 번호 규칙은 지울 수 있다.

### 병무청 첫 화면의 공지 팝업이 전체 메뉴·내 정보 창 위에 뜸
- 발견: 2026-12-19, 김도형, 전체 메뉴 스크롤 수정(`fix/all-menu-double-scrollbar`)
- 문제: 병무청 첫 화면에 원본 공지 팝업(`#pop2032.layerPopup`)이 떠 있을 때 전체 메뉴를 열면, 팝업이 어두운 덮개 위에 그대로 보이고 메뉴 창 왼쪽을 가린다.
  팝업을 감싼 원본 요소(`.skip_t`)의 `z-index`가 최댓값(2147483647)이라 덮개(`.bmgj-overlay`, 2147483600)보다 위에 있다.
- 위치: `extension/src/ui/styles.css`의 `.bmgj-overlay`, 원본 `.skip_t`
- 고칠 방향: (아직 정하지 않음) 원본 요소는 바꾸지 않으므로, 대화상자가 열린 동안만 팝업을 가릴지(예: 덮개를 `<dialog>`의 top layer로 띄우기) 정해야 한다.

## 고칠 만한 것

### 하위 페이지 안내 상자(.board_box)가 패널 너비보다 좁음
- 발견: 2026-12-02, 김도형, A-R01~A-R04 작업(`feature/a-r01-r04-pages`)
- 문제: 원본 CSS가 `.board_box`에 `max-width: 708px`를 준다. 공통 틀은 `width: auto`만 풀어서, 패널이 넓은 데스크톱에서 안내 상자만 708px로 좁게 남는다(예: FAQ, 고객센터안내의 맨 위 안내 상자). A-R01~A-R04는 그 페이지 CSS에서만 풀었다.
- 위치: `extension/src/subpage/content.css`의 `/* ── 원본 회색 상자(.board_box 등) … */` 규칙
- 고칠 방향: 같은 규칙에 `max-width: none !important`를 더한다. 그 뒤 `a-r01-r04.css`의 `max-width` 규칙은 지울 수 있다.

### 하위 페이지 본문의 강조 글자(em.em_blue)가 파란색으로 남음
- 발견: 2026-12-02, 김도형, A-R01~A-R04 작업(`feature/a-r01-r04-pages`)
- 문제: 원본 강조 글자 `em.em_blue`(예: 고객센터안내의 1588-9090)는 파란색(#0861BC)이라 초록 새 화면에서 혼자 튄다. A-R01~A-R04는 그 페이지 CSS에서만 초록 굵은 글자로 바꿨다.
- 위치: `extension/src/subpage/content.css`
- 고칠 방향: 공통 본문 규칙에 `em.em_blue`(그리고 `.cr_blue` 등 원본 파란 강조 클래스)를 브랜드 색으로 바꾸는 규칙을 둔다. 그 뒤 `a-r01-r04.css`, `b-m01-m03.css`의 같은 규칙은 지울 수 있다(B-M01~B-M03도 그 페이지 CSS에서만 바꿨다).

### 하위 페이지 작은 제목(h5)에 원본 파란 네모 아이콘이 남음
- 발견: 2026-12-18, aswe0810m, B-M01~B-M03 작업(`feature/b-m01-m03-pages`)
- 문제: 공통 틀은 `h3`·`h4`만 초록 막대 제목으로 바꾸고 `h5`는 다루지 않는다. 원본 `h5`의 파란 네모 아이콘(배경 그림)과 왼쪽 여백이 그대로 남아 초록 새 화면에서 튄다(예: 병적증명서 등 발급안내의 "*무인민원발급기 발급 대상"). B-M01~B-M03은 그 페이지 CSS에서만 보조 글자색 굵은 글자로 바꿨다.
- 위치: `extension/src/subpage/content.css`의 `/* 제목(h3 19px, h4 17px) … */` 규칙
- 고칠 방향: 공통 규칙에 `h5`(배경 그림·여백 걷기, 15px 굵은 글자)를 더한다. 그 뒤 `b-m01-m03.css`의 `h5` 규칙은 지울 수 있다.

### 하위 페이지 정의 목록(dl.list)의 항목과 내용 줄이 어긋남
- 발견: 2026-12-18, aswe0810m, B-M01~B-M03 작업(`feature/b-m01-m03-pages`)
- 문제: 원본 `dl.list`는 `dt`·`dd`를 float로 나란히 붙여서, 새 화면의 글자 크기·줄 간격에서는 항목 이름과 내용의 줄이 어긋난다(예: 병력동원훈련소집의 훈련종류·훈련소집권자·벌칙, 지방청 연락처의 전화·팩스). B-M01~B-M03은 그 페이지 CSS에서만 2열 격자(`grid-template-columns: max-content 1fr`)로 바꿨다.
- 위치: `extension/src/subpage/content.css`(`dl.list` 규칙 없음)
- 고칠 방향: 공통 규칙에 `dl.list` 2열 격자를 둔다. 그 뒤 `b-m01-m03.css`의 `dl.list` 규칙은 지울 수 있다.

### 하위 페이지 문장 안 바로가기 버튼이 줄보다 높아 글머리 점이 어긋남
- 발견: 2026-12-18, aswe0810m, B-M01~B-M03 작업(`feature/b-m01-m03-pages`)
- 문제: 공통 틀은 `span.button a`를 높이 36px 버튼으로 만든다. 목록 문장 안에 버튼이 있으면 그 줄만 높아져 글머리 점이 글자보다 위에 놓이고 줄 간격이 벌어진다(예: 병적증명서 등 발급안내의 "인터넷(정부24)발급 바로가기"). B-M01~B-M03은 그 페이지 CSS에서만 문장 안(`li`·`p` 안) 버튼을 한 줄 높이로 줄였다.
- 위치: `extension/src/subpage/content.css`의 `/* ── 본문 안 버튼 링크(span.button > a) … */` 규칙
- 고칠 방향: 공통 규칙에서 `li`·`p` 안의 버튼은 작은 크기(최소 높이 없음, 14px)로 둔다. 그 뒤 `b-m01-m03.css`의 같은 규칙은 지울 수 있다.

### 병무민원 세부 화면 공통 틀의 select 최소 너비 때문에 조회 조건 칸이 꺾임
- 발견: 2026-12-02, aswe0810m, P-A-R01~R03 작업(`feature/p-a-r01-r03-pages`)
- 문제: 공통 틀이 프레임 안 select에 최소 너비 200px를 준다. 한 칸에 select 두 개나 select + 버튼이 있는 조회 표(예: 검사 희망일정 조회의 검사년월·검사반)에서는 한 줄에 들어가지 않고 아래로 꺾인다. 검사 희망일정 조회는 그 화면 CSS(`p-a-r01-r03/hopeSchedule.css`)로만 막았다.
- 위치: `extension/src/portal/page/frame.css`의 `#contents select { … min-width: 200px; }`
- 고칠 방향: 한 칸에 입력칸이 여러 개면 최소 너비를 줄이는 규칙을 공통 틀에 둔다. 그 뒤 `hopeSchedule.css`의 너비 규칙은 지울 수 있다.

### 느린 환경에서 첫 화면이 최대 3초 동안 비어 보임
- 발견: 2026-12-15, 김도형, 0.8.0 코드 점검(`docs/found-issues-code-review`)
- 문제: `preload.css`가 `document_start`에 페이지를 숨기고, 다시 보이게 하는 `content.js`는 `document_idle`(페이지 로딩이 끝난 뒤)에 실행된다. 페이지 로딩이 느리면 3초 뒤 저절로 보이게 하는 장치가 동작할 때까지 빈 화면이 보인다.
- 위치: `extension/manifest.json`의 `content_scripts`(`run_at`), `extension/src/preload/preload.css`(`animation … 3s`), `extension/src/preload/reveal.ts`
- 고칠 방향: `content.js`의 실행 시점을 `document_end`로 당기거나, 숨기는 범위를 새 화면이 덮는 영역으로 줄인다.

### 모든 iframe에 400KB 번들(content.js)이 들어감
- 발견: 2026-12-15, 김도형, 0.8.0 코드 점검(`docs/found-issues-code-review`)
- 문제: `content.js`가 `all_frames: true`라서 React가 포함된 403KB 번들이 프레임마다 로드된다. 대부분의 프레임에서는 `window.top !== window` 검사 뒤 바로 끝난다.
- 위치: `extension/manifest.json`의 `content_scripts`, `extension/src/content/main.tsx`(프레임 검사), `extension/vite.config.ts`
- 고칠 방향: 프레임에서 할 일만 담은 가벼운 스크립트와 메인 화면용 번들을 나눠 빌드하고, 매니페스트에서 따로 등록한다.

### 병무청 사이트 구조가 바뀌면 안내 없이 원본 화면으로 돌아감
- 발견: 2026-12-15, 김도형, 0.8.0 코드 점검(`docs/found-issues-code-review`)
- 문제: 원본 사이트의 id·name(`#secrion`, `#tab2c1`, `chwideuk_yyyy` 등)과 메뉴 코드(`mc` 값 34개)를 코드에 고정해 두었다. 이것을 못 찾으면 원본 화면으로 돌아가고 `console.error`만 남겨서, 사용자는 왜 새 화면이 안 나오는지 알 수 없다.
- 위치: `extension/src/subpage/start.tsx`(`subpage DOM not found`), `extension/src/content/main.tsx`(`render failed`), `extension/src/news/readNews.ts`, `extension/src/profile/profileSync.ts`, `extension/src/subpage/content.css`
- 고칠 방향: 새 화면을 그리지 못했을 때 "일부 화면은 원본으로 표시됩니다" 같은 안내를 띄운다. 고정값은 한 파일로 모아 바뀌었을 때 고칠 곳을 줄인다.

### 오류를 삼키는 빈 catch가 있음
- 발견: 2026-12-15, 김도형, 0.8.0 코드 점검(`docs/found-issues-code-review`)
- 문제: 주석만 있고 처리가 없는 `catch {}`가 11곳 있다. 그중 공지 저장(`storageSet`)처럼 저장 실패가 사용자에게도 개발자에게도 보이지 않는 곳이 있다.
- 위치: `extension/src/subpage/notice/noticeStore.ts`, `extension/src/subpage/notice/readBoard.ts`, `extension/src/profile/profileSync.ts`, `extension/src/profile/recruit.ts`, `extension/src/subpage/start.tsx`, `extension/src/content/main.tsx`, `extension/src/site-switch/sameTab.ts`, `extension/src/ui/MyInfoButton.tsx`
- 고칠 방향: 무시해도 되는 곳은 그대로 두되, 저장·읽기 실패는 최소한 `console.warn`으로 남기고 사용자에게 영향이 있는 곳은 화면에 알린다.

### 모집 일정(D-Day)이 공지 문구 형식에 의존함
- 발견: 2026-12-15, 김도형, 0.8.0 코드 점검(`docs/found-issues-code-review`)
- 문제: 모집 일정을 게시판 글에서 정규식(날짜, `\d{2}-\d{1,2}회차` 등)으로 뽑는다. 공지 형식이 바뀌면 D-Day가 틀리거나 빠질 수 있는데, 실제 공지를 저장해 둔 테스트가 없다.
- 위치: `extension/src/profile/recruit.ts`
- 고칠 방향: 실제 공지 본문을 저장해 둔 테스트를 추가한다. 화면에 "마지막 확인 시각"과 원문 공지 링크를 함께 보여 준다.

### 스타일 덮어쓰기가 !important 749개에 의존함
- 발견: 2026-12-15, 김도형, 0.8.0 코드 점검(`docs/found-issues-code-review`)
- 문제: 원본 CSS를 덮어쓰려고 `!important`를 CSS에 704개, 스크립트 안 스타일에 45개 쓴다. 원본 CSS가 바뀌면 깨지기 쉽고, 덮어쓰는 화면이 늘수록 고치기 어려워진다.
- 위치: `extension/src/**/*.css`, 스타일 문자열이 있는 `.ts`·`.tsx`
- 고칠 방향: 덮어쓰는 화면이 더 늘기 전에 반복되는 규칙을 공통 규칙으로 묶는다(`html.bmgj-sub` 같은 상위 선택자로 우선순위를 확보).

### 매니페스트에 description과 icons가 없음
- 발견: 2026-12-15, 김도형, 0.8.0 코드 점검(`docs/found-issues-code-review`)
- 문제: `manifest.json`에 `description`과 `icons`가 없어 확장 프로그램 목록에 설명과 아이콘이 보이지 않는다. 크롬 웹 스토어에 올릴 때도 필요하다.
- 위치: `extension/manifest.json`
- 고칠 방향: 한 줄 설명과 16·48·128px 아이콘을 추가한다. 병무청 로고는 쓰지 않는다(README 설계 원칙).

### 내 정보의 "저장된 정보 삭제"가 인적사항만 지움
- 발견: 2026-12-15, 김도형, 0.8.0 코드 점검(`docs/found-issues-code-review`)
- 문제: "저장된 정보 삭제"는 인적사항 키 3개(`bmgj.personalProfile.v1`·`v2`, `bmgj.personalProfileSync.v1`)만 지운다. 지원 희망 분야(`bmgj.desiredRole.v1`)와 로그인 상태 기록(`bmgj.portalLogin.v1`)은 남는다. "이 브라우저에만 저장"이라는 안내와 맞추려면 한 번에 모두 지울 수 있어야 한다.
- 위치: `extension/src/ui/MyInfoDialog.tsx`의 `removeProfile`
- 고칠 방향: 내 정보에 "모두 지우기"를 하나 두고, 확장이 저장한 `bmgj.` 키를 모두 지운다.

### 병무민원 세부 화면 공통 틀이 오류 안내 화면의 `돌아가기`를 꾸미지 않음
- 발견: 2026-12-18, 김도형, P-B-R01~R04 작업(`feature/p-b-r01-r04-pages`)
- 문제: 신청 대상이 아닐 때 원본이 보여 주는 안내 화면의 `돌아가기`는 `strong.button3 > a#errorBack`이다. 공통 틀은 `span.button`만 둥근 버튼으로 바꿔서, 이 링크만 작은 글자로 남는다. P-B-R01~R04는 그 기능 폴더의 `errorBack.css`로만 맞췄다.
- 위치: `extension/src/portal/page/frame.css`의 `/* ── 버튼 … */` 규칙
- 고칠 방향: 같은 버튼 규칙에 `strong.button3 > a`를 더한다. 그 뒤 `p-b-r01-r04/errorBack.css`는 지울 수 있다.
