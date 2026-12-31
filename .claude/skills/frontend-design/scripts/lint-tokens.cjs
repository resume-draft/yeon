#!/usr/bin/env node
// 토큰을 거치지 않은 간격·모서리·글자 크기·컴포넌트 크기·색을 찾아 실패시킨다.
//   node lint-tokens.cjs [파일...]     인자가 없으면 legacy를 뺀 모든 html
//   node lint-tokens.cjs --hook        Claude Code PostToolUse 훅 (stdin JSON). 위반이면 종료 코드 2
const path = require("path"), L = require("./lib.cjs");
const LEN = /(?<![\w#.-])-?(?:\d+\.?\d*|\.\d+)(?:px|rem|em|pt|cm|mm|in|ch|ex|vmin|vmax)\b/g;
const COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\((?!from)[^)]*\)|(?<![\w-])(?:white|black|red|blue|green|gray|grey|orange|yellow|pink|purple|brown)(?![\w-])/gi;
// 속성별로 쓸 수 있는 토큰 종류. 예: 글자 크기에 간격 토큰을 쓰는 것도 막는다.
const RULES = [
  [/^font-size$/, ["text"]], [/^line-height$/, ["leading"]], [/^border(-[a-z]+)*-radius$/, ["radius"]],
  [/^(padding|margin|scroll-margin|scroll-padding)(-[a-z]+)*$|^(row-|column-)?gap$/, ["space", "size"]],
  [/^(min-|max-)?(width|height|inline-size|block-size)$|^flex(-basis)?$|^grid(-[a-z]+)*$|^inset(-[a-z]+)*$|^(top|right|bottom|left)$/, ["space", "size"]],
];
const COLORED = /^(color|background(-color|-image)?|border(-[a-z]+)*|outline(-color)?|box-shadow|fill|stroke|text-decoration(-color)?|caret-color|accent-color)$/;
const STRUCT = /^--(space|text|leading|radius|size)-/;

function lint(file) {
  const src = L.read(file), out = [], lineAt = i => src.slice(0, i).split("\n").length;
  const tok = L.tokens(), add = (i, m) => out.push(`${file}:${lineAt(i)}  ${m}`);
  const blank = (s, re) => s.replace(re, m => m.replace(/[^\n]/g, " "));
  const tb = src.match(L.BLOCK_RE);
  if (!tb) add(0, "공용 토큰 블록이 없음. <style> 안에 tokens:start/end를 넣고 sync-tokens.cjs를 실행하세요.");
  else if (tb[0] !== L.block()) add(tb.index, "토큰 블록이 design/tokens.css와 다름. sync-tokens.cjs를 실행하세요.");
  // theme 블록: 색·글꼴·그림자만 정의할 수 있다
  const defined = new Set(Object.keys(tok)), themes = [...src.matchAll(/\/\* theme:start[\s\S]*?\/\* theme:end \*\//g)];
  for (const t of themes) for (const m of t[0].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    defined.add(m[1]);
    if (STRUCT.test(m[1])) add(t.index + m.index, `theme에서 구조 토큰 ${m[1]}을(를) 다시 정의함. design/tokens.css에서만 바꿀 수 있어요.`);
    else if (!/^--shadow/.test(m[1]) && m[2].match(LEN)) add(t.index + m.index, `theme에 크기 값 ${m[1]}:${m[2]}. 크기는 design/tokens.css에 두세요.`);
  }
  const code = [L.BLOCK_RE, /\/\* theme:start[\s\S]*?\/\* theme:end \*\//g].reduce(blank, src);
  // 데이터 URL 아이콘이나 요소별 값처럼 페이지가 직접 정하는 변수
  for (const m of code.matchAll(/(--[\w-]+)\s*:|setProperty\("(--[\w-]+)"/g)) defined.add(m[1] || m[2]);
  const noArt = blank(code, /\/\* art:start[\s\S]*?\/\* art:end \*\//g);
  const decl = (prop, value, at, inline) => {
    if (prop.startsWith("--")) {
      if (STRUCT.test(prop)) add(at, `구조 토큰 ${prop}을(를) 페이지에서 다시 정의함`);
      else if (!/url\(/.test(value) && !value.includes("${") && value.match(LEN)) add(at, `토큰 밖의 크기 변수 ${prop}:${value}`);
      return;
    }
    const plain = value.replace(/\$\{[^}]*\}\w*/g, " ").replace(/url\([^)]*\)/g, " ").replace(/env\([^)]*\)/g, " ");
    const rule = RULES.find(r => r[0].test(prop));
    if (rule) {
      const bad = plain.match(LEN); if (bad) add(at, `${prop}:${value.trim()}  → 임의 값 ${bad.join(", ")} 대신 ${rule[1].map(k => `var(--${k}-*)`).join(" 또는 ")}`);
      for (const m of plain.matchAll(/var\((--(space|text|leading|radius|size)-[\w-]+)/g)) if (!rule[1].includes(m[2])) add(at, `${prop}에 ${m[1]} 사용  → ${rule[1].map(k => `var(--${k}-*)`).join(" 또는 ")}만 쓸 수 있어요`);
      if (prop === "line-height" && /^\s*[\d.]+\s*$/.test(plain) && plain.trim() !== "1") add(at, `line-height:${value.trim()}  → var(--leading-*) (아이콘 글자는 1)`);
      if (/-radius$/.test(prop) && /%/.test(plain)) add(at, `${prop}:${value.trim()}  → 원은 var(--radius-full)`);
    }
    if (prop === "font" && !/^\s*inherit\s*$/.test(plain)) add(at, `font 축약형:${value.trim()}  → font-size:var(--text-*)로 나눠 쓰세요`);
    if (COLORED.test(prop)) { const c = plain.replace(/linear-gradient\((?:[^()]|\([^()]*\))*\)/g, " ").match(COLOR); if (c) add(at, `${prop}:${value.trim()}  → 색 ${c.join(", ")}은(는) theme 블록의 변수로`); }
    if (/!important/.test(value) && !(prop === "display" && /none/.test(value))) add(at, `${prop}에 !important`);
  };
  for (const st of noArt.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
    const base = st.index + st[0].indexOf(">") + 1, css = blank(blank(st[1], /url\("data:[^"]*"\)/g), /\/\*[\s\S]*?\*\//g);
    for (const m of css.matchAll(/@(?:media|container)[^{]*/g)) for (const w of m[0].matchAll(/([\d.]+)(px|em|rem)/g))
      if (w[2] !== "px" || !L.config().breakpoints.some(b => Math.abs(b - w[1]) < 0.1)) add(base + m.index, `브레이크포인트 ${w[0]}  → ${L.config().breakpoints.join(", ")}px만 쓸 수 있어요`);
    for (const m of css.matchAll(/(?<=[{;]\s*)(-{0,2}[a-zA-Z][\w-]*)\s*:\s*([^;{}]+)(?=[;}])/g)) decl(m[1].toLowerCase(), m[2], base + m.index);
  }
  for (const m of noArt.matchAll(/\sstyle="([^"]*)"/g)) for (const d of m[1].replace(/\$\{[^}]*\}/g, x => x.replace(/[;:]/g, " ")).split(";")) {
    const i = d.indexOf(":"); if (i > 0) decl(d.slice(0, i).trim().toLowerCase(), d.slice(i + 1), m.index, true);
  }
  for (const m of noArt.matchAll(/\.style\.(\w+)\s*=\s*["'`]([^"'`]*\d(?:px|rem|em)[^"'`]*)["'`]/g)) if (!m[2].includes("${")) add(m.index, `JS에서 ${m[1]}="${m[2]}"  → 클래스를 쓰세요`);
  for (const m of code.matchAll(/<link[^>]*rel="?stylesheet[^>]*href="(?!https?:|\/\/)([^"]+)"/g)) add(m.index, `별도 CSS 파일 ${m[1]}은(는) 검사할 수 없음. 페이지 안 <style>로 옮기세요`);
  for (const m of code.matchAll(/var\((--[\w-]+)/g)) if (!defined.has(m[1])) add(m.index, `정의되지 않은 토큰 ${m[1]}`);
  return [...new Set(out)];
}

function report(files) {
  const bad = files.flatMap(lint);
  if (bad.length) console.error(`디자인 토큰 위반 ${bad.length}건 (기준: DESIGN.md)\n` + bad.join("\n"));
  return bad.length;
}
if (process.argv[2] === "--hook") {
  let s = ""; process.stdin.on("data", d => s += d).on("end", () => {
    let f = ""; try { f = JSON.parse(s).tool_input.file_path || ""; } catch (e) {}
    const rel = path.relative(L.ROOT, path.resolve(f)).split(path.sep).join("/");
    const t = L.targets(), files = rel === "design/tokens.css" ? t : t.filter(x => x === rel);
    if (files.length && report(files)) process.exitCode = 2;
  });
} else {
  const files = process.argv.slice(2).length ? process.argv.slice(2).map(f => path.relative(L.ROOT, path.resolve(f)).split(path.sep).join("/")) : L.targets();
  if (report(files)) process.exitCode = 1; else console.log(`디자인 토큰 검사 통과: ${files.join(", ")}`);
}
