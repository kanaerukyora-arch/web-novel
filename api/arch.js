/**
 * Lexiaa Novel — fungsi server untuk Vercel (Edge Runtime), alamat: /api/arch
 *
 * Browser tidak boleh mengambil halaman archtranslation.com langsung (CORS), dan API Arch (/wp-json) menutup diri dari luar.
 * Fungsi ini mengambil halaman HTML publik Arch dari sisi server dan meneruskannya ke index.html (satu domain, jadi tanpa CORS).
 * Daftar bab dibuat dari sitemap.xml karena halaman novel memuatnya lewat API yang tertutup.
 *
 *   /api/arch?op=ping                    tes
 *   /api/arch?op=page&u=<alamat Arch>    HTML halaman publik Arch (selain /wp-json, /wp-admin)
 *   /api/arch?op=chapters&slug=<slug>    {slug, chapters:[{s,n,v,t,m}]} sudah urut
 *   /api/arch?op=novels                  [{s,m}] semua novel di sitemap
 */
export const config = { runtime: "edge" };

const ORIGIN = "https://archtranslation.com";
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36";
const HEAD = { "User-Agent": UA, "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "Accept-Language": "id,en;q=0.8" };

const json = (o, status = 200, cache = "no-store") =>
  new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": cache } });

export default async function handler(req) {
  const url = new URL(req.url);
  const op = url.searchParams.get("op") || "page";
  try {
    if (op === "ping") return json({ ok: true });
    if (op === "chapters") return json(await chapters(url.searchParams.get("slug") || ""), 200, "public, s-maxage=900, stale-while-revalidate=3600");
    if (op === "novels") return json(await novels(), 200, "public, s-maxage=1800, stale-while-revalidate=3600");
    if (op === "page") {
      const u = url.searchParams.get("u");
      if (!u) return json({ error: "parameter u kosong" }, 400);
      const t = new URL(u);
      if (t.origin !== ORIGIN || /^\/(wp-json|wp-admin|wp-login)/.test(t.pathname)) return json({ error: "alamat tidak diizinkan" }, 403);
      const r = await fetch(t.href, { headers: HEAD });
      return new Response(await r.text(), {
        status: r.status,
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": r.ok ? "public, s-maxage=300, stale-while-revalidate=600" : "no-store" }
      });
    }
    return json({ error: "op tidak dikenal" }, 400);
  } catch (e) {
    return json({ error: String((e && e.message) || e) }, 502);
  }
}

let SM = null; // cache sitemap di memori isolate (30 menit)
async function sitemap() {
  if (SM && Date.now() - SM.t < 1800000) return SM.v;
  const get = (u) => fetch(u, { headers: HEAD }).then((r) => r.text());
  const x = await get(ORIGIN + "/sitemap.xml");
  let v = x;
  if (/<sitemapindex/i.test(x)) {
    const parts = await Promise.all([...x.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => get(m[1])));
    v = parts.join("\n");
  }
  SM = { t: Date.now(), v };
  return v;
}

function entries(xml) {
  const out = [];
  for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = /<loc>\s*([^<\s]+)\s*<\/loc>/.exec(m[1]);
    if (!loc) continue;
    const lm = /<lastmod>\s*([^<\s]+)\s*<\/lastmod>/.exec(m[1]);
    out.push({ loc: loc[1], m: lm ? lm[1] : "" });
  }
  return out;
}

async function novels() {
  const re = /^https:\/\/archtranslation\.com\/novel\/([^\/?#]+)\/?$/;
  return entries(await sitemap()).map((e) => { const m = re.exec(e.loc); return m ? { s: m[1], m: e.m } : null; }).filter(Boolean);
}

/** "v10-bab-37-judul-bab" -> {v:10, n:37, t:"judul-bab"} */
function parseChapter(cs) {
  let v = null, n = null, t = cs;
  const mv = /(?:^|-)v(?:ol(?:ume)?)?-?(\d+)-/.exec(cs);
  if (mv) v = +mv[1];
  const mn = /(?:^|-)(?:bab|chapter|ch)-(\d+)(?=-|$)/.exec(cs);
  if (mn) { n = +mn[1]; t = cs.slice(mn.index + mn[0].length).replace(/^-/, ""); }
  return { v, n, t };
}

async function chapters(slug) {
  if (!/^[a-z0-9-]+$/i.test(slug)) throw new Error("slug tidak valid");
  const prefix = `${ORIGIN}/novel/${slug}/chapter/`;
  const rows = [];
  for (const e of entries(await sitemap())) {
    if (!e.loc.startsWith(prefix)) continue;
    const s = e.loc.slice(prefix.length).replace(/\/$/, "");
    if (!s || s.includes("/")) continue;
    rows.push({ s, ...parseChapter(s), m: e.m });
  }
  // urut: volume, nomor bab; yang tanpa nomor (epilog, kata penutup, dst) di belakang menurut waktu rilis
  rows.sort((a, b) => {
    const an = a.n == null, bn = b.n == null;
    if (an !== bn) return an ? 1 : -1;
    if (!an) return (a.v || 0) - (b.v || 0) || a.n - b.n || a.s.localeCompare(b.s);
    return a.m.localeCompare(b.m) || a.s.localeCompare(b.s);
  });
  return { slug, chapters: rows };
}
