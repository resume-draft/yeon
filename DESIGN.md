# DESIGN.md: 화면 디자인 기준

이 저장소의 프론트엔드를 만들거나 고칠 때 먼저 읽는 문서입니다. 값의 원본은 [`design/tokens.css`](design/tokens.css), 작업 절차는 [`frontend-design` Skill](.claude/skills/frontend-design/SKILL.md)에 있습니다.

## 1. 선택: Apple Human Interface Guidelines

| 판단 기준 | 이 프로젝트 (Pawprints, `praise/`) |
|---|---|
| 포지셔닝 | 두 사람만 쓰는 따뜻한 기록장. 업무 도구가 아니라 매일 여는 개인 앱 |
| 사용자 | 연이와 주인님. 아이폰 홈 화면에 추가해 쓰고, 건강 기록도 아이폰 단축어로 들어옴 |
| 기술 | 프레임워크 없는 HTML 한 파일, GitHub Pages, Google Apps Script. 컴포넌트 라이브러리를 들일 자리가 없음 |

아이폰에서 앱처럼 쓰는 화면이라 하단 탭, 안전 영역, 44pt 터치, 한 단 레이아웃을 정한 HIG가 가장 잘 맞습니다.

| 가이드 | 강점 | 판단 |
|---|---|---|
| **Apple HIG** | 아이폰 화면 구조, 터치 크기, 글자 단계, 점진적 공개 | **채택** |
| Material 3 | 폭 구간별 적응형 레이아웃 | 숫자만 빌림: 경계값 600과 840, 넓은 창 가장자리 24 |
| Fluent 2 | 4px 간격, 웹 터치 44×44 | 채택 안 함. 4px 단위는 아래 간격 토큰과 일치 |
| Carbon | 2~160px 간격, 16열 | 채택 안 함. 정보가 빽빽한 업무 화면용 |
| Atlassian | 토큰으로만 값을 쓰게 하는 린트 | 채택 안 함. 강제하는 방식만 참고 |
| Ant Design | 24열, 관리자 화면 | 채택 안 함. 폰에서 24열은 쓸 곳이 없음 |

**섞지 않는 원칙.** 모양과 동작은 HIG만 따릅니다. HIG가 숫자를 주지 않는 두 가지(간격 단계, 웹 브레이크포인트)는 이 문서가 정한 토큰 한 벌로 채웁니다. 다른 시스템의 컴포넌트, 그림자, 모서리, 색은 가져오지 않습니다.

## 2. 그리드

- 폭과 상관없이 **한 단**입니다. 본문은 `--size-content`(560px)까지만 넓어지고 가운데에 놓입니다.
- 카드 안에서만 나눕니다. 허용: 2칸(다이어리), 4칸(통계), 5칸(탭 메뉴), 7칸(요일). 칸은 `fr`로 나누고 px로 고정하지 않습니다.
- 12열, 16열, 24열 그리드는 쓰지 않습니다.

## 3. 간격

4px 단위입니다. 2px는 아이콘과 글자의 보정에만 씁니다.

| 토큰 | 값 | 쓰는 곳 |
|---|---|---|
| `--space-2xs` | 2 | 이름표 위아래, 점 사이 |
| `--space-xs` | 4 | 아이콘과 글자, 달력 칸 사이 |
| `--space-sm` | 8 | 한 묶음 안, 버튼 사이 |
| `--space-md` | 12 | 카드 안 요소 사이, 입력 칸 좌우 |
| `--space-lg` | 16 | 카드 안쪽 여백, 카드 사이, 폰 화면 가장자리 |
| `--space-xl` | 24 | 넓은 창의 가장자리 |
| `--space-2xl` | 32 | 서로 다른 영역 사이 |
| `--space-3xl` | 48 | 빈 화면, 시작 화면 |

## 4. 여백 원칙

1. **가까울수록 관련 있다.** 묶음 안 간격은 묶음 밖 간격보다 항상 한 단계 이상 작습니다. (안 8, 카드 안 12, 카드 밖 16)
2. **간격은 부모의 `gap`이 정한다.** 자식의 `margin`을 더하지 않습니다. 둘이 겹치면 화면마다 간격이 달라집니다.
3. 구분선보다 여백을 먼저 씁니다. 선은 같은 종류가 반복되는 목록에만 씁니다.
4. 고정된 메뉴와 버튼이 맨 아래 내용을 가리지 않게 본문 아래를 비웁니다.

## 5. 정렬

- 화면의 모든 최상위 블록은 왼쪽 선과 오른쪽 선이 같습니다.
- 글은 왼쪽 정렬, 숫자 통계와 빈 화면 안내만 가운데 정렬입니다. 숫자는 `tabular-nums`를 씁니다.
- 한 줄에 놓인 버튼과 입력 칸은 높이가 같습니다(44px).
- 들여쓰기는 "앞 항목에 속한다"는 뜻일 때만 씁니다.
- 주요 동작은 오른쪽이나 전체 폭, 취소는 왼쪽입니다.

## 6. 시각적 위계

| 토큰 | 값 | 쓰는 곳 |
|---|---|---|
| `--text-display` | 34 | 시작 화면 이름 |
| `--text-title2` | 22 | 앱 이름, 축하 문구 |
| `--text-title3` | 20 | 화면 제목(`h2`), 가장 중요한 한 문장 |
| `--text-body` | 17 | 읽는 글, 카드 제목(`h3`), 주요 버튼 |
| `--text-callout` | 16 | 입력 칸 (이보다 작으면 iOS가 화면을 확대함) |
| `--text-subhead` | 15 | 화면 기본 글자, 보조 버튼 |
| `--text-footnote` | 13 | 시간, 설명, 작은 버튼 |
| `--text-caption` | 12 | 탭 이름, 이름표, 표. **가장 작은 글자** |

- 줄 높이는 제목과 표가 `--leading-tight`(1.25), 읽는 글이 `--leading-body`(1.5)입니다.
- 한 화면에 `.btn`(채운 버튼)은 구역당 하나입니다. 나머지는 `.ghost`나 `.link`입니다.
- 중요한 것을 위에 둡니다. 자주 쓰지 않는 것은 접어 둡니다.
- 색만으로 뜻을 전하지 않습니다. 글자 대비는 4.5:1 이상, 18px 이상이거나 굵은 글자는 3:1 이상입니다.

## 7. 컴포넌트 크기와 모서리

| 토큰 | 값 | 쓰는 곳 |
|---|---|---|
| `--size-control` | 44 | 주요 버튼, 입력 칸 (HIG 기본) |
| `--size-control-sm` | 32 | 작은 버튼, 칩, 체크 상자 (HIG 최소 28 이상) |
| `--size-control-lg` | 52 | 떠 있는 버튼 |
| `--size-nav` | 60 | 하단 탭 |
| `--size-icon-sm` / `--size-icon` / `--size-icon-lg` | 16 / 24 / 32 | 아이콘 |
| `--radius-xs` / `-sm` / `-md` / `-lg` / `-full` | 4 / 8 / 12 / 20 / 원 | 작은 표시 / 안쪽 상자 / 버튼·입력 / 카드·시트 / 칩·점 |

안쪽 모서리는 바깥 모서리보다 작아야 합니다.

## 8. 반응형

| 구간 | 폭 | 달라지는 것 |
|---|---|---|
| compact | 600px 미만 | 가장자리 16px. **기본 디자인** |
| regular | 600px 이상 | 가장자리 24px, 본문 560px 가운데. 기능과 순서는 그대로 |
| expanded | 840px 이상 | 두 단이 꼭 필요한 새 화면에서만 사용. 지금은 쓰는 곳 없음 |

- 기기 이름이 아니라 남은 폭으로 판단합니다. 미디어 쿼리는 `600px`과 `840px`만 쓸 수 있습니다.
- 320px에서도 가로로 넘치거나 겹치지 않아야 합니다.
- 고정 요소는 `env(safe-area-inset-*)`을 더합니다.

## 9. 시각적 검사 (필수)

```bash
S=.claude/skills/frontend-design/scripts
node $S/lint-tokens.cjs      # 임의 값 검사
node $S/visual-check.cjs     # 실제로 띄워 폭 320·390·768·1280에서 측정하고 스크린샷 저장
```

두 검사가 통과한 뒤에도 **스크린샷을 직접 열어** 아래를 봅니다. 문제가 있으면 고치고 처음부터 다시 검사합니다.

- **정렬:** 카드의 좌우 선이 같은가. 한 줄의 글자와 아이콘이 같은 높이인가.
- **여백:** 묶음 안이 묶음 밖보다 좁은가. 답답하거나 이유 없이 빈 곳이 있는가.
- **위계:** 눈을 가늘게 떴을 때 가장 중요한 것이 먼저 보이는가. 채운 버튼끼리 경쟁하지 않는가.
- **모바일:** 320px과 390px에서 어색한 줄바꿈, 잘림, 가려짐이 없는가.

## 10. 토큰 규칙

- 간격, 모서리, 글자 크기, 줄 높이, 컴포넌트 크기는 **토큰으로만** 씁니다. 페이지의 `<style>`과 `style="..."` 모두 해당합니다. 종류도 지킵니다. (글자 크기에 간격 토큰을 쓰지 않음)
- 직접 써도 되는 값: `0`, `%`, `fr`, `vh`/`vw`, 그리고 선 굵기와 그림자처럼 배치에 영향을 주지 않는 px.
- 필요한 값이 없으면 가장 가까운 토큰을 씁니다. 새 토큰은 세 곳 이상에서 필요할 때만 `design/tokens.css`에 추가하고 이 문서도 고칩니다.
- `tokens.css`를 고치면 `sync-tokens.cjs`로 페이지에 복사합니다. 페이지의 `tokens:start`~`tokens:end`는 직접 고치지 않습니다.
- 색, 글꼴, 그림자는 페이지마다 다른 테마입니다. 각 페이지의 `theme:start`~`theme:end`에 이름을 붙여 정의합니다.
- `art:start`~`art:end`는 그림 좌표와 연출 애니메이션 전용 예외입니다. 버튼, 글, 카드 배치에는 쓰지 않습니다.

**적용 범위.** 새 HTML은 자동으로 검사 대상입니다. `index.html`(자소서 첫걸음 노트)과 `dapgeul/index.html`(답글다듬이)은 별개 제품이라 아직 옮기지 않았고 [`design/pages.json`](design/pages.json)의 `legacy`에 있습니다. 다음에 고칠 때 토큰으로 옮기고 목록에서 뺍니다. `legacy`에 새 항목을 추가하지 않습니다.

## 11. 출처 (2026-12-31 확인)

- Apple: [Layout](https://developer.apple.com/design/human-interface-guidelines/layout), [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) (기본 44pt, 최소 28pt, 대비), [Typography](https://developer.apple.com/design/human-interface-guidelines/typography) (iOS 글자 단계)
- Google: Material 3 [Breakpoints](https://m3.material.io/foundations/layout/breakpoints/overview) (600, 840. compact와 medium은 한 단 권장), [Medium](https://m3.material.io/foundations/layout/breakpoints/medium) (가장자리 24dp), [Panes](https://m3.material.io/foundations/layout/scaffold/panes)
- Microsoft: [Fluent 2 Layout](https://fluent2.microsoft.design/layout)
- IBM: [Carbon Spacing](https://www.carbondesignsystem.com/building-blocks/foundations/spacing/overview), [2x Grid](https://www.carbondesignsystem.com/building-blocks/foundations/2x-grid/overview)
- Atlassian: [Spacing](https://atlassian.design/foundations/spacing), [Grid](https://atlassian.design/foundations/grid), [토큰 사용 린트](https://atlassian.design/components/eslint-plugin-design-system/ensure-design-token-usage/usage)
- Ant Design: [Layout](https://ant.design/docs/spec/layout/), [Grid](https://ant.design/components/grid.md)

한 단 구성, 560px, 간격 단계, 모서리, 32/52/60px은 가이드의 숫자를 옮긴 것이 아니라 이 프로젝트에 맞춰 정한 값입니다.
