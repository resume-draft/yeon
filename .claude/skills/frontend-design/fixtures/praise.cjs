// praise/ 화면 검사용 가짜 데이터. 실제 백엔드(script.google.com)와 알림(ntfy.sh)은 절대 호출하지 않는다.
const day = n => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date(Date.now() + n * 864e5));
const at = (n, h = 9) => `${day(n)}T${String(h).padStart(2, "0")}:12:00+09:00`;
const LONG = "오늘은 일찍 일어나서 아침을 챙겨 먹고 수영까지 다녀왔어요. 조금 피곤했지만 끝까지 해냈고 돌아오는 길에 햇빛이 좋아서 천천히 걸었어요.";
function data(role) {
  const monday = (() => { const d = new Date(day(0) + "T00:00:00Z"); return -((d.getUTCDay() + 6) % 7); })();
  const E = (id, type, author, title, n, more = {}) => ({ id, type, author, title, note: "", tags: "", special: "", goal_id: "", at: at(n, 8 + (+id.replace(/\D/g, "") % 12)), ...more });
  const entries = [];
  for (let i = 0; i < 47; i++) entries.push(E("s" + i, "stamp", "partner", ["말 잘 들었어", "밥 잘 챙겨 먹었어", LONG][i % 3], -Math.floor(i / 2) - 1));
  entries.push(
    E("n1", "note", "pet", LONG, 0), E("n2", "note", "pet", "오늘은 푹 쉬었어요", -1), E("n3", "note", "partner", "수고했어", -1),
    E("o1", "order", "partner", "매일 12시 전에 자고, 물 여섯 잔 마시기", monday, { goal_id: day(monday) }),
    E("a1", "answer", "partner", "아침에 일어나자마자 산책한 일", 0, { goal_id: day(0) }), E("a2", "answer", "pet", LONG, 0, { goal_id: day(0) }),
    E("r1", "rule", "partner", "잘 때는 휴대폰을 침대에 두지 않기", -40, { special: "1", tags: "us" }), E("r2", "rule", "pet", "하루 세 끼 챙겨 먹기", -39, { special: "1", tags: "pet" }), E("r3", "rule", "pet", "주말에는 같이 산책하기", -3, { tags: "partner" }),
    E("w1", "wish", "pet", "사진관에서 둘이 사진 찍기", -20), E("w2", "wish", "partner", "같이 요리해서 저녁 먹기", -10));
  const R = (id, entry_id, kind, author, value = "", n = 0) => ({ id, entry_id, kind, author, value, at: at(n) });
  const reactions = [R("x1", "n1", "heart", "partner"), R("x2", "n1", "comment", "partner", "정말 잘했어, 오늘은 일찍 쉬자"), R("x3", "n2", "stamp", "partner", "", -1), R("x4", "o1", "done", "pet", day(monday)),
    R("x5", "w1", "done", "pet"), R("x6", "n1", "comment", "pet", "고마워요"), R("x7", "d" + day(0), "heart", "partner"), R("x8", "d" + day(0), "comment", "partner", "계획이 꼼꼼하네")];
  const health = []; for (let i = 0; i < 24; i++) health.push({ date: day(-i), steps: String(6200 + (i * 1733) % 9000), kcal: String(310 + (i * 37) % 260), exercise: String((i * 13) % 70), swim: i % 4 === 1 ? "1" : "", swim_m: i % 4 === 1 ? "1200" : "", swim_min: i % 4 === 1 ? "48" : "", swim_kcal: i % 4 === 1 ? "356" : "", workout: "" });
  const diary = [{ id: "d" + day(0), data: JSON.stringify({ verse: "항상 기뻐하라 쉬지 말고 기도하라", routine: "물 마시기\n스트레칭", todos: [{ t: "보고서 초안 쓰기", c: true }, { t: "수영 가방 챙기기", c: false }, { t: "엄마한테 전화", c: false }], aware: "서두르면 놓치는 게 많다",
    plan: { 7: "기상", 9: "보고서 초안", 12: "점심", 15: "회의 준비", 19: "수영" }, real: { 7: "늦잠", 9: "보고서 초안", 12: "점심 산책", 19: "수영 1200m" }, lines: ["아침에 조금 늦게 일어났다.", LONG, "점심에 산책을 했다.", "수영을 했다.", "일찍 눕는다."], praise: "끝까지 해낸 나를 칭찬해", thanks: "햇빛이 좋아서 감사하다" }), at: at(0) },
    { id: "d" + day(1), data: JSON.stringify({ start: 11, plan: { 9: "병원 전화", 11: "기상", 25: "늦은 공부" } }), at: at(0) }];
  const spend = [{ id: "s" + day(0), data: JSON.stringify({ income: 1250000, save: 300000, rows: [{ t: "커피", c: "08:20, 졸림", a: 4500, p: "신용카드" }, { t: "12:30 점심", a: 11000, p: "체크카드" }, { t: "친구 생일 선물이랑 포장지", c: "오래 고민해서 뿌듯", a: 1238000, p: "신용카드" }, { t: "수영장 입장료", c: "19시", a: 5000, p: "현금" }] }), at: at(0) }];
  return { role, spend, entries, reactions, goals: [], health, diary, settings: { signal: "7", signal_at: at(0), reward: JSON.stringify({ n: 15, t: "먹고 싶은 케이크 사 주기", from: at(-5, 0) }), start: day(-412), ntfy_pet: "topic-example-pet", ntfy_partner: "topic-example-partner" } };
}
module.exports = {
  page: "praise/index.html",
  async setup(ctx, role) {
    await ctx.route(/script\.google(usercontent)?\.com/, r => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(data(role)) }));
    await ctx.route(/ntfy\.sh/, r => r.fulfill({ status: 200, body: "{}" }));
    if (role) await ctx.addInitScript(r => { localStorage.setItem("pw2-key", "test"); localStorage.setItem("pw2-role", r); }, role);
  },
  ready: p => p.waitForFunction(() => { const b = document.getElementById("boot"); return b && b.hidden; }, null, { timeout: 20000 }),
  // 화면 이름 → 해시, 역할, 추가 동작
  screens: [
    { name: "gate", role: "", hash: "" },
    { name: "today-pet", role: "pet", hash: "#today" },
    { name: "today-partner", role: "partner", hash: "#today" },
    { name: "log", role: "partner", hash: "#log" },
    { name: "cal", role: "pet", hash: "#cal", act: async p => { await p.click(".mday.today"); } },
    { name: "diary-plan", role: "pet", hash: "#diary", act: async p => { await p.click('[data-dmode="plan"]'); } },
    { name: "diary-plan-late", role: "pet", hash: "#diary", act: async p => { await p.click('[data-dmode="plan"]'); await p.click("#dNext"); } },
    { name: "diary-wrap", role: "pet", hash: "#diary", act: async p => { await p.click('[data-dmode="wrap"]'); } },
    { name: "diary-spend", role: "pet", hash: "#diary", act: async p => { await p.click('[data-dmode="spend"]'); } },
    { name: "diary-spend-edit", role: "pet", hash: "#diary", act: async p => { await p.click('[data-dmode="spend"]'); await p.fill('[data-sk="t"][data-si="4"]', "간식"); await p.fill('[data-sk="c"][data-si="4"]', "심심해서"); await p.fill('[data-sk="a"][data-si="4"]', "3200"); await p.click("#sMore"); } },
    { name: "diary-spend-read", role: "partner", hash: "#diary", act: async p => { await p.click('[data-dmode="spend"]'); } },
    { name: "diary-read", role: "partner", hash: "#diary", act: async p => { await p.click('[data-dmode="plan"]'); } },
    { name: "diary-wrap-read", role: "partner", hash: "#diary", act: async p => { await p.click('[data-dmode="wrap"]'); } },
    { name: "us", role: "partner", hash: "#us", act: async p => { await p.click("#setToggle"); await p.click(".minijar.now"); } },
    { name: "today-forms", role: "partner", hash: "#today", act: async p => { await p.click("#orderEditOpen"); await p.click("#rewardEdit"); await p.click(".slot.on"); await p.click("#peekDel"); } },
    { name: "log-forms", role: "pet", hash: "#log", act: async p => { await p.click('[data-edit="n1"]'); await p.click('[data-cmt="n2"]'); } },
    { name: "party", role: "pet", hash: "#today", act: async p => { await p.evaluate(() => celebrate()); await p.waitForTimeout(100); } },
    { name: "party-reward", role: "pet", hash: "#today", act: async p => { await p.evaluate(() => celebrate({ title: "도장 15개 다 모았어요!", sub: "약속한 보상을 받을 시간이에요 🎉", rw: "먹고 싶은 케이크 사 주기" })); await p.waitForTimeout(100); } },
    { name: "sheet", role: "partner", hash: "#today", act: async p => { await p.click('[data-sheet="stamp"]'); await p.waitForTimeout(100); } },
  ],
};
