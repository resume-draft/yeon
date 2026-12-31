#!/usr/bin/env node
// design/tokens.css를 각 페이지의 tokens:start ~ tokens:end 자리에 복사한다. (페이지는 파일 하나로 배포되므로 복사 방식)
const fs = require("fs"), path = require("path"), L = require("./lib.cjs");
const files = process.argv.slice(2).length ? process.argv.slice(2).map(f => path.relative(L.ROOT, path.resolve(f))) : L.targets();
for (const f of files) {
  const s = L.read(f);
  if (!L.BLOCK_RE.test(s)) { console.error(`${f}: <style> 안에 /* tokens:start */ 와 /* tokens:end */ 를 먼저 넣어 주세요.`); process.exitCode = 1; continue; }
  const n = s.replace(L.BLOCK_RE, () => L.block());
  if (n !== s) fs.writeFileSync(path.join(L.ROOT, f), n);
  console.log(`${f}: ${n === s ? "이미 최신" : "갱신함"}`);
}
