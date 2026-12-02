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
- 고칠 방향: 공통 본문 규칙에 `em.em_blue`(그리고 `.cr_blue` 등 원본 파란 강조 클래스)를 브랜드 색으로 바꾸는 규칙을 둔다. 그 뒤 `a-r01-r04.css`의 같은 규칙은 지울 수 있다.

### 병무민원 세부 화면 공통 틀의 select 최소 너비 때문에 조회 조건 칸이 꺾임
- 발견: 2026-12-02, aswe0810m, P-A-R01~R03 작업(`feature/p-a-r01-r03-pages`)
- 문제: 공통 틀이 프레임 안 select에 최소 너비 200px를 준다. 한 칸에 select 두 개나 select + 버튼이 있는 조회 표(예: 검사 희망일정 조회의 검사년월·검사반)에서는 한 줄에 들어가지 않고 아래로 꺾인다. 검사 희망일정 조회는 그 화면 CSS(`p-a-r01-r03/hopeSchedule.css`)로만 막았다.
- 위치: `extension/src/portal/page/frame.css`의 `#contents select { … min-width: 200px; }`
- 고칠 방향: 한 칸에 입력칸이 여러 개면 최소 너비를 줄이는 규칙을 공통 틀에 둔다. 그 뒤 `hopeSchedule.css`의 너비 규칙은 지울 수 있다.

### 병무청 ↔ 병무민원을 같은 탭으로 이동
- 발견: 2026-11-26, 이재혁, A-M01·A-M04·A-M05 작업(`feature/a-m01-m05`). 내 정보 작업(PR #12)에서도 다시 나옴.
- 문제: 지금은 병무청 화면에서 병무민원으로 가는 링크 일부가 새 탭으로 열린다(헤더의 `병무민원`, 메뉴 카드 중 `newTab: true`인 링크). 병무민원 화면의 병무청 로고는 같은 탭이라 두 방향이 다르다.
- 위치: `extension/src/ui/Header.tsx`(`병무민원` 링크), `extension/src/catalog/cards.ts`(`newTab`)
- 고칠 방향: 이재혁의 이전 구현이 이재혁 컴퓨터의 `backup/lee-jaehyeok` 브랜치 `59049e8` 커밋에 있다. 어느 링크까지 같은 탭으로 바꿀지 먼저 정해야 한다.
