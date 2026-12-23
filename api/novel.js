// GET /api/novel?id=<slug>  -> detail + daftar bab (urutan baca)
const L = require("./_lib");

module.exports = async (req, res) => {
  try {
    const id = new URL(req.url, "http://x").searchParams.get("id") || "";
    if (!/^[a-z0-9-]+$/i.test(id)) return L.send(res, 400, { error: "id tidak valid" });
    const all = await L.sitemap();
    const sm = all.find((n) => n.slug === id);
    if (!sm) return L.send(res, 404, { error: "Novel tidak ditemukan" });
    const d = await L.detail(id);
    const chs = sm.chs.map((c, i) => { const l = L.chapterLabel(id, c.s); return { i: i + 1, t: l.t, v: l.v }; });
    L.send(res, 200, { ...d, ch: chs.length, days: L.daysSince(sm.lastmod), chs }, 600);
  } catch (e) { L.send(res, 502, { error: String(e.message || e) }); }
};
