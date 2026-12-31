const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "../../../..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const config = () => JSON.parse(read("design/pages.json"));
// tokens.css의 :root 안 토큰을 { "--space-sm": "8px", ... } 로 읽는다
const tokens = () => Object.fromEntries([...read("design/tokens.css").replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]));
const START = "/* tokens:start (직접 고치지 말 것: design/tokens.css를 고치고 sync-tokens.cjs 실행) */", END = "/* tokens:end */";
const block = () => START + "\n" + read("design/tokens.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*\n/g, "\n").replace(/^\s+/, "").trim() + "\n" + END;
const BLOCK_RE = /\/\* tokens:start[\s\S]*?\/\* tokens:end \*\//;
// 검사 대상 = 저장소의 모든 html - legacy. 새 페이지는 등록하지 않아도 자동으로 검사 대상이다.
function htmlFiles(dir = "") {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap(d => {
    if (d.name.startsWith(".") || d.name === "node_modules") return [];
    const f = path.posix.join(dir, d.name);
    return d.isDirectory() ? htmlFiles(f) : /\.html?$/.test(d.name) ? [f] : [];
  });
}
module.exports = { ROOT, read, config, tokens, block, BLOCK_RE, targets: () => htmlFiles().filter(f => !config().legacy.includes(f)) };
