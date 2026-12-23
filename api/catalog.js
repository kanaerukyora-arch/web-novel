// GET /api/catalog?page=1&size=24&q=kata
const L = require("./_lib");

module.exports = async (req, res) => {
  try {
    const u = new URL(req.url, "http://x");
    const page = Math.max(1, parseInt(u.searchParams.get("page") || "1", 10));
    const size = Math.min(36, Math.max(6, parseInt(u.searchParams.get("size") || "24", 10)));
    const q = (u.searchParams.get("q") || "").trim().toLowerCase();
    let all = await L.sitemap();
    all = all.filter((n) => n.chs.length > 0 || n.lastmod);
    if (q) {
      const toks = q.split(/\s+/).filter(Boolean);
      all = all.filter((n) => { const hay = n.slug.replace(/-/g, " "); return toks.every((t) => hay.includes(t)); });
    }
    const total = all.length, pages = Math.max(1, Math.ceil(total / size));
    const slice = all.slice((page - 1) * size, page * size);
    const items = await L.pool(slice, 8, async (n) => {
      const base = { id: n.slug, ch: n.chs.length, days: L.daysSince(n.lastmod) };
      try { const d = await L.detail(n.slug); return { ...d, ...base }; }
      catch (e) { // gagal ambil detail: tetap tampilkan dari sitemap
        return { ...base, title: L.prettySlug(n.slug), author: "—", genre: [], status: "Berjalan", views: 0, rating: 0, syn: "", cover: L.coverOf(n.slug) };
      }
    });
    L.send(res, 200, { page, pages, total, items }, 600);
  } catch (e) { L.send(res, 502, { error: String(e.message || e) }); }
};
