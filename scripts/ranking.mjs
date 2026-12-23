// Bảng xếp hạng repo. Lưu số sao mỗi ngày vào history.json để tính mức tăng.
const HOUR = 36e5, DAY = 24 * HOUR;

// Chọn lần lưu gần mốc `target` giờ trước nhất, chỉ nhận trong khoảng [min, max] giờ.
export function pickBase(snaps, now, target, min, max) {
  const age = s => (now - Date.parse(s.t)) / HOUR;
  return snaps.filter(s => age(s) >= min && age(s) <= max)
    .sort((a, b) => Math.abs(age(a) - target) - Math.abs(age(b) - target))[0] ?? null;
}

// Giữ mọi lần lưu trong 36 giờ gần nhất, trước đó mỗi ngày một lần, tối đa 9 ngày.
export function prune(snaps, now) {
  const days = new Set();
  return snaps.filter(s => {
    const age = now - Date.parse(s.t);
    if (age > 9 * DAY) return false;
    if (age < 36 * HOUR) return true;
    const day = s.t.slice(0, 10);
    return !days.has(day) && days.add(day);
  });
}

export function buildBoards(top, fresh, base1, base7) {
  const all = [...new Map([...top, ...fresh].map(r => [r.id, r])).values()];
  const gain = (r, b) => b?.stars[r.id] == null ? null : r.stars - b.stars[r.id];
  const oldRank = new Map(base1 ? top.filter(r => base1.stars[r.id] != null).sort((a, b) => base1.stars[b.id] - base1.stars[a.id]).map((r, i) => [r.id, i + 1]) : []);
  const byStars = (a, b) => b.stars - a.stars;
  const row = (r, extra = {}) => { const { id, ...rest } = r; return { ...rest, ...extra }; };
  const rising = b => b ? all.map(r => ({ r, g: gain(r, b) })).filter(x => x.g > 0).sort((a, c) => c.g - a.g).slice(0, 50).map(x => row(x.r, { gain: x.g })) : null;
  return {
    stars: [...top].sort(byStars).slice(0, 100).map((r, i) => row(r, { gain: gain(r, base1), move: oldRank.has(r.id) ? oldRank.get(r.id) - (i + 1) : null })),
    day: rising(base1), week: rising(base7),
    fresh: [...fresh].sort(byStars).slice(0, 50).map(r => row(r))
  };
}

const slim = r => ({ id: r.id, repo: r.full_name, stars: r.stargazers_count, lang: r.language, created: r.created_at.slice(0, 10), desc: (r.description ?? '').replace(/\s+/g, ' ').slice(0, 180) });

export async function ranking({ find, rustTop, history, now = Date.now() }) {
  const month = new Date(now - 30 * DAY).toISOString().slice(0, 10);
  const top = (await Promise.all([1, 2, 3].map(p => find('archived:false stars:>=20000', p)))).flatMap(r => r.items);
  const [rustNew, allNew] = await Promise.all([find(`language:rust archived:false created:>${month} stars:>100`), find(`archived:false created:>${month} stars:>100`)]);
  const sets = { rust: [rustTop.map(slim), rustNew.items.map(slim)], all: [top.map(slim), allNew.items.map(slim)] };
  if (sets.rust[0].length < 100 || sets.all[0].length < 100) throw new Error('danh sách xếp hạng quá ngắn');
  const base1 = pickBase(history, now, 24, 5, 40), base7 = pickBase(history, now, 168, 42, 204);
  const boards = Object.fromEntries(Object.entries(sets).map(([k, [t, f]]) => [k, buildBoards(t, f, base1, base7)]));
  const stars = Object.fromEntries(Object.values(sets).flat(2).map(r => [r.id, r.stars]));
  const t = new Date(now).toISOString();
  return { board: { generated: t, since: { day: base1?.t ?? null, week: base7?.t ?? null }, ...boards }, history: prune([{ t, stars }, ...history], now) };
}
