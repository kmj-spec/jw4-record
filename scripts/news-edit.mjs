// 앱의 버튼으로 받은 기사 제목을 처리한다. 여러 개를 한 번에 받을 수 있다(제목 하나, 또는 제목 목록 JSON 배열).
// HIDE: news-hide.json에 적고 news.json에서 뺀다(다시 받아와도 넣지 않음).
// APPROVE: news-ok.json에 적고 news.json에서 게시(ok) 상태로 바꾼다.
import fs from "node:fs";

const key = t => t.replace(/\s+/g, "");
const read = (f, d) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : d);
const write = (f, v) => fs.writeFileSync(f, JSON.stringify(v, null, 1) + "\n");
const titles = v => {
  v = (v || "").trim();
  if (!v) return [];
  if (v.startsWith("[")) { try { const a = JSON.parse(v); if (Array.isArray(a)) return a.map(String).filter(Boolean); } catch {} }
  return [v];
};
const news = read("news.json", { items: [] });

const hides = titles(process.env.HIDE);
if (hides.length) {
  const h = read("news-hide.json", { titles: [] });
  for (const t of hides) {
    if (!h.titles.includes(key(t))) h.titles.push(key(t));
    news.items = news.items.filter(x => key(x.title) !== key(t));
    console.log("기사 빼기:", t);
  }
  write("news-hide.json", h);
}

const approves = titles(process.env.APPROVE);
if (approves.length) {
  const o = read("news-ok.json", { titles: [] });
  for (const t of approves) {
    if (!o.titles.includes(key(t))) o.titles.push(key(t));
    news.items.forEach(x => { if (key(x.title) === key(t)) x.ok = true; });
    console.log("기사 게시:", t);
  }
  write("news-ok.json", o);
}

if (fs.existsSync("news.json")) write("news.json", news);
