// GET /api/img?u=<url gambar archtranslation.com/wp-content/uploads/...>  (proxy gambar + cache CDN)
const L = require("./_lib");
const UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36";

module.exports = async (req, res) => {
  try {
    const u = new URL(req.url, "http://x").searchParams.get("u") || "";
    let t; try { t = new URL(u); } catch { res.statusCode = 400; return res.end("bad url"); }
    if (t.hostname !== "archtranslation.com" || !t.pathname.startsWith("/wp-content/uploads/")) { res.statusCode = 403; return res.end("host tidak diizinkan"); }
    const r = await fetch(t, { headers: { "user-agent": UA, referer: L.ORIGIN + "/", accept: "image/avif,image/webp,image/*,*/*;q=0.8" } });
    if (!r.ok) { res.statusCode = r.status === 404 ? 404 : 502; return res.end("gagal"); }
    const buf = Buffer.from(await r.arrayBuffer());
    res.statusCode = 200;
    res.setHeader("content-type", r.headers.get("content-type") || "image/webp");
    res.setHeader("cache-control", "public, s-maxage=604800, max-age=86400, stale-while-revalidate=86400");
    res.end(buf);
  } catch (e) { res.statusCode = 502; res.end("error"); }
};
