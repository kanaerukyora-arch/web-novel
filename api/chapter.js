// GET /api/chapter?id=<slug>&n=<nomor urut bab, mulai 1>
const L = require("./_lib");

module.exports = async (req, res) => {
  try {
    const u = new URL(req.url, "http://x");
    const id = u.searchParams.get("id") || "", n = parseInt(u.searchParams.get("n") || "1", 10);
    if (!/^[a-z0-9-]+$/i.test(id) || !(n >= 1)) return L.send(res, 400, { error: "parameter tidak valid" });
    const sm = (await L.sitemap()).find((x) => x.slug === id);
    if (!sm || !sm.chs[n - 1]) return L.send(res, 404, { error: "Bab tidak ditemukan" });
    const cs = sm.chs[n - 1].s;
    const lab = L.chapterLabel(id, cs);
    if (u.searchParams.get("debug")) { // diagnosa: /api/chapter?id=..&n=..&debug=1
      const url = "/novel/" + id + "/chapter/" + encodeURIComponent(cs);
      try {
        const h = await L.getText(url);
        const c0 = L.parseChapter(h);
        return L.send(res, 200, { url, len: h.length, hasReaderBody: /chapter-reader-body/.test(h), paragraphs: c0.items.length, locked: c0.locked, title: c0.title, head: L.plain(h.slice(0, 6000)).slice(0, 500), bodyHint: L.plain(h).slice(0, 500) }, 0);
      } catch (e) { return L.send(res, 200, { url, err: String(e.message || e), status: e.status }, 0); }
    }
    let c;
    try {
      const html = await L.cached("c:" + id + "/" + cs, 60 * 60 * 1000, () => L.getText("/novel/" + id + "/chapter/" + encodeURIComponent(cs)));
      c = L.parseChapter(html);
    } catch (e) { // bab ini ditolak/hilang di sumber: jangan matikan pembaca, biarkan pengguna lanjut ke bab lain
      return L.send(res, 200, { id, n, total: sm.chs.length, title: lab.t, vol: lab.v, ps: [], locked: false, err: String(e.message || e) }, 0);
    }
    L.send(res, 200, {
      id, n, total: sm.chs.length, title: c.title || lab.t, vol: c.vol || lab.v,
      ps: c.items, locked: c.locked,
    }, c.items.length ? 3600 : 0);
  } catch (e) { L.send(res, 502, { error: String(e.message || e) }); }
};
