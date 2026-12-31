---
name: frontend-design
description: 웹 화면(HTML, CSS, UI)을 새로 만들거나 고칠 때 항상 사용. 먼저 DESIGN.md를 읽고, 끝나면 실제 렌더링 스크린샷으로 정렬, 여백, 위계, 모바일을 검사해 고친다.
---

# 프론트엔드 디자인

작은 수정도 예외가 없다. 순서대로 한다.

## 1. 읽기

1. 저장소 루트의 `DESIGN.md`를 끝까지 읽는다. 값은 `design/tokens.css`에 있다.
2. 고칠 페이지의 `theme` 블록과 이미 있는 클래스를 본다. 있는 컴포넌트(`.card`, `.btn`, `.ghost`, `.link`, `.field`, `.seg`, `.chip`)를 먼저 쓴다.

## 2. 만들기

- 간격, 모서리, 글자 크기, 줄 높이, 컴포넌트 크기는 토큰으로만 쓴다. 맞는 값이 없으면 가장 가까운 토큰을 쓴다.
- 다른 디자인 시스템의 컴포넌트나 CSS 라이브러리를 들이지 않는다.
- 간격은 부모의 `gap`으로 정한다. 색은 `theme` 블록에 이름을 붙여 쓴다.
- 새 페이지는 `<style>`에 `/* tokens:start */ /* tokens:end */`와 `/* theme:start */ :root{…} /* theme:end */`를 넣고 `sync-tokens.cjs`를 돌린다. 본문은 `<main>`이나 `.wrap`으로 감싼다.
- 로그인이나 데이터가 필요한 페이지는 `fixtures/`에 가짜 데이터와 화면 목록을 만들고 `design/pages.json`에 등록한다. 실제 서버를 호출하지 않는다. 화면이나 상태를 추가하면 fixture의 `screens`에도 추가한다.

## 3. 검사하고 고치기

```bash
S=.claude/skills/frontend-design/scripts
node $S/sync-tokens.cjs
node $S/lint-tokens.cjs
node $S/visual-check.cjs praise/index.html --out /tmp/design-check   # 고친 페이지
```

1. 위반이 나오면 원인을 고친다. 검사 기준을 낮추거나 `legacy`, `art` 예외로 피하지 않는다.
2. 자동 검사가 통과하면 스크린샷을 **직접 열어 본다**. 바뀐 화면은 320과 390의 `_full.png`, 그리고 768이나 1280 한 장을 본다. 자동 검사는 어색한 줄바꿈, 빈 공간, 시선의 순서를 잡지 못한다.
3. `DESIGN.md` 9절의 네 항목(정렬, 여백, 위계, 모바일)을 하나씩 판단한다.
4. 문제가 있으면 묻지 않고 고친 뒤 3번 처음부터 다시 한다. 사용자가 직접 정한 배치는 유지한다.
5. 끝나면 무엇을 봤고 무엇을 고쳤는지 짧게 알리고 스크린샷을 함께 보여 준다. 확인하지 못한 화면은 그렇다고 말한다.

## 도구가 없을 때

`DESIGN.md`가 없는 저장소라면 새 기준을 지어내기 전에 사용자에게 이 기준을 가져올지 확인한다. Playwright가 없으면 쓸 수 있는 브라우저 도구로 같은 폭(320, 390, 768, 1280)에서 스크린샷을 찍어 본다. 스크린샷 없이 완료라고 하지 않는다.
