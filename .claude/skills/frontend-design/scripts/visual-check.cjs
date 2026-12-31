#!/usr/bin/env node
// 페이지를 실제로 띄워 스크린샷을 찍고 정렬·여백·위계·모바일 적응을 잰다.
//   node visual-check.cjs [페이지...] [--out 폴더] [--only 화면이름] [--widths 320,390]
// 자동 검사는 재볼 수 있는 것만 본다. 끝나면 스크린샷을 반드시 눈으로 확인할 것 (DESIGN.md 9절).
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright"), L = require("./lib.cjs");
const argv = process.argv.slice(2), opt = n => { const i = argv.indexOf("--" + n); return i < 0 ? null : argv.splice(i, 2)[1]; };
const out = path.resolve(opt("out") || "/tmp/design-check"), only = opt("only"), widths = (opt("widths") || "320,390,768,1280").split(",").map(Number);
const HEIGHT = { 320: 568, 390: 844, 768: 1024, 1280: 800 };
const cfg = L.config(), pages = argv.length ? argv.map(f => path.relative(L.ROOT, path.resolve(f)).split(path.sep).join("/")) : L.targets();
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml" };

// 브라우저 안에서 도는 측정. 값은 모두 토큰에서 온다.
function measure(tok) {
  const px = k => Object.entries(tok).filter(([n]) => n.startsWith(k)).map(([, v]) => parseFloat(v));
  const TEXT = px("--text-"), SPACE = [0, ...px("--space-")], RAD = [0, ...px("--radius-")], T = n => parseFloat(tok[n]);
  const bad = [], vw = document.documentElement.clientWidth, seen = new Set();
  const name = e => { const c = typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).join(".") : ""; return `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}${c}`; };
  const add = (kind, e, m) => { const k = kind + name(e) + m; if (!seen.has(k)) { seen.add(k); const t = (e.textContent || "").trim().slice(0, 14); bad.push(`[${kind}] ${name(e)}${t ? ` "${t}"` : ""}: ${m}`); } };
  const near = (v, a) => a.some(x => Math.abs(x - v) < 0.6);
  const ART = ".board,.boot,#party .conf,#party .pbox,.stampfx,svg,[data-art]";
  const top = document.querySelector("[role=dialog]") || document.body;
  const vis = [...top.querySelectorAll("*")].filter(e => { if (e.closest(ART) || /^(SCRIPT|STYLE|BR|OPTION)$/.test(e.tagName)) return false; const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && +s.opacity > 0; });
  const scroller = e => { for (let p = e.parentElement; p; p = p.parentElement) if (/(auto|scroll)/.test(getComputedStyle(p).overflowX) && p.scrollWidth > p.clientWidth + 1) return true; return false; };
  if (document.documentElement.scrollWidth > vw + 1) bad.push(`[모바일] 페이지가 가로로 ${document.documentElement.scrollWidth - vw}px 넘침`);
  // 배경색: 불투명해질 때까지 조상의 배경을 겹친다
  const rgb = c => { const m = c.match(/[\d.]+/g); if (!m) return null; const f = /^color\(/.test(c) ? 255 : 1; return [m[0] * f, m[1] * f, m[2] * f, m[3] === undefined ? 1 : +m[3]]; };
  const mix = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const bgOf = e => { const st = []; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.backgroundImage !== "none") return null; const c = rgb(s.backgroundColor); if (c && c[3] > 0) { st.push(c); if (c[3] === 1) break; } } let b = [255, 255, 255, 1]; while (st.length) b = mix(st.pop(), b); return b; };
  const lum = c => { const v = c.slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const faded = e => { for (let p = e; p; p = p.parentElement) if (+getComputedStyle(p).opacity < 1) return true; return false; };
  for (const e of vis) {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if ((r.right > vw + 1 || r.left < -1) && !scroller(e) && s.position !== "fixed") add("모바일", e, `화면 밖으로 나감 (${Math.round(r.left)}~${Math.round(r.right)} / ${vw})`);
    if (own) {
      const f = parseFloat(s.fontSize); if (!near(f, TEXT)) add("위계", e, `글자 크기 ${f}px은 토큰에 없음`);
      if (e.scrollWidth > e.clientWidth + 1 && s.display !== "inline" && !/(auto|scroll)/.test(s.overflowX)) add("여백", e, `글자가 상자보다 ${e.scrollWidth - e.clientWidth}px 넓음`);
      const bg = bgOf(e), fg = rgb(s.color);
      if (bg && fg && !faded(e) && !e.disabled && /[\p{L}\p{N}]/u.test(e.textContent)) { const a = lum(mix(fg, bg)), b = lum(bg), c = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), big = f >= 18 || +s.fontWeight >= 700; if (c < (big ? 3 : 4.5)) add("위계", e, `대비 ${c.toFixed(2)}:1 (기준 ${big ? 3 : 4.5}:1)`); }
    }
    if (e.tagName !== "INPUT") for (const p of ["rowGap", "columnGap", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft"]) { const v = parseFloat(s[p]); if (v && !near(v, SPACE) && v <= 48) add("여백", e, `${p} ${v}px은 토큰에 없음`); }
    const rd = parseFloat(s.borderTopLeftRadius); if (rd && !/%/.test(s.borderTopLeftRadius) && !near(rd, RAD)) add("정렬", e, `모서리 ${rd}px은 토큰에 없음`);
  }
  // 누를 수 있는 것: 최소 크기와 겹침
  const hit = vis.filter(e => e.matches("button,a[href],input,textarea,select,[role=button]"));
  const min = 28;
  for (const e of hit) { const r = e.getBoundingClientRect(); if (r.width < min - .5 || r.height < min - .5) add("모바일", e, `터치 영역 ${Math.round(r.width)}×${Math.round(r.height)} (최소 ${min}×${min})`); else if (e.matches(".btn,.field,.ghost,nav a,.fab") && r.height < T("--size-control") - .5) add("모바일", e, `주요 버튼 높이 ${Math.round(r.height)} (기준 ${tok["--size-control"]})`); }
  const fixed = e => { for (let p = e; p; p = p.parentElement) if (getComputedStyle(p).position === "fixed") return true; return false; };
  const flow = hit.filter(e => !fixed(e) || top !== document.body);
  for (let i = 0; i < flow.length; i++) for (let j = i + 1; j < flow.length; j++) { const a = flow[i], b = flow[j]; if (a.contains(b) || b.contains(a)) continue; const x = a.getBoundingClientRect(), y = b.getBoundingClientRect(), w = Math.min(x.right, y.right) - Math.max(x.left, y.left), h = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top); if (w > 1 && h > 1) add("정렬", a, `${name(b)}와(과) ${Math.round(w)}×${Math.round(h)} 겹침`); }
  // 글자끼리 겹침 (상자 높이가 내용보다 작을 때)
  for (const e of vis) if (e.children.length && getComputedStyle(e).display !== "inline" && !/(auto|scroll|hidden)/.test(getComputedStyle(e).overflowY)) { const r = e.getBoundingClientRect(); for (const c of e.children) { const q = c.getBoundingClientRect(), cs = getComputedStyle(c); if (/absolute|fixed/.test(cs.position) || cs.display === "inline" || cs.transform !== "none" || parseFloat(cs.marginLeft) < 0 || !vis.includes(c)) continue; if (q.height > r.height + 1.5) add("정렬", e, `내용(${Math.round(q.height)}px)이 상자(${Math.round(r.height)}px)보다 높아 이웃과 겹침`); } }
  // 본문 최상위 블록은 왼쪽·오른쪽 선이 같아야 한다
  const main = document.querySelector("main,.wrap");
  if (main) { const cs = getComputedStyle(main), m = main.getBoundingClientRect(), l = m.left + parseFloat(cs.paddingLeft), rr = m.right - parseFloat(cs.paddingRight);
    for (const c of main.children) { if (!vis.includes(c) || fixed(c) || c.classList.contains("gate")) continue; const r = c.getBoundingClientRect(); if (Math.abs(r.left - l) > 1) add("정렬", c, `왼쪽 선이 ${Math.round(r.left - l)}px 어긋남`); if (r.right > rr + 1) add("정렬", c, `오른쪽 선을 ${Math.round(r.right - rr)}px 넘음`); }
    const lim = T("--size-content"); if (m.width > lim + 1 && !main.dataset.wide) add("모바일", main, `본문 폭 ${Math.round(m.width)}px이 ${lim}px보다 넓음`);
    const mg = m.left, want = innerWidth >= 600 ? T("--space-xl") : T("--space-lg"); if (mg < want - 1) add("여백", main, `화면 가장자리 여백 ${Math.round(mg)}px (기준 ${want}px)`); }
  // 끝까지 내렸을 때 마지막 내용이 고정 버튼·메뉴에 가리지 않아야 한다
  if (top === document.body && main) { scrollTo(0, 1e6); const last = [...main.children].filter(c => vis.includes(c) && !fixed(c)).pop(); if (last) { const b = last.getBoundingClientRect().bottom; for (const e of document.querySelectorAll("nav,.fab,.dsave")) { const r = e.getBoundingClientRect(); if (r.height && getComputedStyle(e).position === "fixed" && b > r.top + 1) add("여백", e, `맨 아래 내용을 ${Math.round(b - r.top)}px 가림`); } } scrollTo(0, 0); }
  // 위계: 화면 제목이 본문보다 커야 한다
  const h = vis.find(e => /^H[12]$/.test(e.tagName)); if (h && parseFloat(getComputedStyle(h).fontSize) <= T("--text-body")) add("위계", h, "제목이 본문보다 크지 않음");
  return bad;
}

(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(L.ROOT, decodeURIComponent(q.url.split("?")[0])); if (!f.startsWith(L.ROOT)) return r.writeHead(403).end(); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); r.end(b); }); }).listen(0, "127.0.0.1");
  await new Promise(r => srv.once("listening", r));
  const base = `http://localhost:${srv.address().port}/`, tok = L.tokens(), browser = await chromium.launch();
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const found = new Map(); let shots = 0;
  const jobs = [];
  for (const page of pages) {
    const fxName = (cfg.pages[page] || {}).fixture, fx = fxName ? require(path.join(__dirname, "../fixtures", fxName + ".cjs")) : { screens: [{ name: "page", hash: "" }] };
    for (const sc of fx.screens.filter(s => !only || s.name === only)) for (const w of widths) jobs.push(async () => {
      const ctx = await browser.newContext({ viewport: { width: w, height: HEIGHT[w] || 844 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "ko-KR", timezoneId: "Asia/Seoul" });
      if (fx.setup) await fx.setup(ctx, sc.role);
      const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(`[오류] ${e.message}`));
      const file = `${page.replace(/\/?index\.html$/, "").replace(/\W/g, "-") || "root"}_${sc.name}_${w}`;
      try {
        await p.goto(base + page + (sc.hash || "")); if (fx.ready) await fx.ready(p); if (sc.act) await sc.act(p);
        await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
        const fonts = await p.evaluate(() => [...document.fonts].filter(f => f.status === "loaded").length); if (!fonts) errs.push("[오류] 웹폰트를 불러오지 못함: 글자 폭을 믿을 수 없음");
        errs.push(...await p.evaluate(measure, tok));
        await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: path.join(out, file + ".png") });
        // 전체 길이 사진에서는 고정 메뉴가 중간에 찍히지 않게 숨긴다
        await p.addStyleTag({ content: "nav,.fab,.dsave{position:absolute!important;visibility:hidden!important}" }); await p.screenshot({ path: path.join(out, file + "_full.png"), fullPage: true }); shots += 2;
      } catch (e) { errs.push(`[오류] ${e.message.split("\n")[0]}`); }
      for (const m of errs) { const k = `${page} ${sc.name}  ${m}`; found.set(k, [...(found.get(k) || []), w]); }
      await ctx.close();
    });
  }
  // 화면끼리는 서로 영향이 없으므로 몇 개씩 함께 돌린다
  const n = Math.max(2, Math.min(6, require("os").cpus().length));
  await Promise.all(Array.from({ length: n }, async () => { while (jobs.length) await jobs.shift()(); }));
  await browser.close(); srv.close();
  const lines = [...found].map(([m, ws]) => `${m}  (폭 ${ws.join(", ")})`);
  fs.writeFileSync(path.join(out, "report.txt"), lines.join("\n") + "\n");
  console.log(lines.length ? `문제 ${lines.length}건\n${lines.join("\n")}` : "자동 검사 통과"); console.log(`스크린샷 ${shots}장: ${out}`);
  process.exitCode = lines.length ? 1 : 0;
})();
