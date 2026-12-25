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
    if (op === "chapters") return json(await chapterList(url.searchParams.get("slug") || ""), 200, "public, s-maxage=600, stale-while-revalidate=1200");
    if (op === "debug") return json(await debug(url.searchParams.get("slug") || "", url.searchParams.get("bab") || ""));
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

/* ---------- daftar bab dari data yang tertanam di halaman novel (Next.js: self.__next_f) ----------
   Ini data yang sama dengan yang dipakai Arch saat "Volume" diketuk, jadi urutan & pembagian volumenya ikut situs. */
function flightText(html) {
  let out = "";
  for (const m of html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\[\s\S])*")\]\)/g)) { try { out += JSON.parse(m[1]); } catch (e) {} }
  return out;
}
function balancedEnd(s, i) {
  let depth = 0, str = false;
  for (let k = i; k < s.length; k++) {
    const c = s[k];
    if (str) { if (c === "\\") k++; else if (c === '"') str = false; }
    else if (c === '"') str = true;
    else if (c === "[" || c === "{") depth++;
    else if (c === "]" || c === "}") { if (--depth === 0) return k; }
  }
  return -1;
}
/** Semua potongan JSON di dalam payload, beserta baris yang bisa dirujuk ("$a1") */
function flightRoots(text) {
  const roots = [], refs = {};
  let done = -1;
  const re = /(^|\n)([0-9a-f]+):(?=[\[{])|[\[{](?=["\[{])/g;
  let m;
  while ((m = re.exec(text))) {
    const start = m[2] !== undefined ? m.index + m[0].length : m.index;
    if (start <= done) continue;
    const end = balancedEnd(text, start);
    if (end < 0) continue;
    try {
      const v = JSON.parse(text.slice(start, end + 1));
      roots.push(v); done = end; re.lastIndex = end + 1;
      if (m[2] !== undefined) refs[m[2]] = v;
    } catch (e) {}
  }
  return { roots, refs };
}
const str = (x) => typeof x === "string" ? x : x && typeof x.rendered === "string" ? x.rendered : "";
const first = (o, keys) => { for (const k of keys) if (o[k] !== undefined && o[k] !== null && o[k] !== "") return o[k]; };
function chapterSlug(o, novel) {
  const h = str(first(o, ["href", "url", "link", "permalink"]));
  const m = /(?:\/novel\/([^\/?#]+))?\/chapter\/([^\/?#]+)/.exec(h);
  if (m) return !m[1] || m[1] === novel ? m[2] : "";
  const s = str(first(o, ["slug", "chapter_slug", "chapterSlug"]));
  if (!s || s === novel) return "";
  const looks = /(^|-)(bab|chapter|ch|prolog|prologue|epilog|epilogue|ilustrasi|afterword|penutup|extra|ekstra|ss)(-|\d|$)/i.test(s)
    || Object.keys(o).some((k) => /^(chapter_?number|chapter_?id|is_?premium|is_?locked|volume(_?(id|name|number))?)$/i.test(k));
  return looks ? s : "";
}
function numberFrom(o, slug) {
  const n = parseFloat(first(o, ["chapter_number", "chapterNumber", "number", "chapter_no"]));
  if (!isNaN(n)) return n;
  const m = /(?:^|-)(?:bab|chapter|ch)-(\d+)/i.exec(slug);
  return m ? +m[1] : null;
}
function pageChapters(html, novel) {
  const { roots, refs } = flightRoots(flightText(html));
  const groups = [], visited = new Set();
  (function walk(v, parent, depth) {
    if (depth > 60 || v === null || v === undefined) return;
    if (typeof v === "string") {
      const r = /^\$([0-9a-f]+)$/.exec(v);
      if (r && refs[r[1]] && !visited.has(r[1])) { visited.add(r[1]); walk(refs[r[1]], parent, depth + 1); }
      return;
    }
    if (typeof v !== "object") return;
    if (Array.isArray(v)) {
      const rows = [];
      for (let x of v) {
        if (typeof x === "string" && /^\$[0-9a-f]+$/.test(x) && refs[x.slice(1)]) x = refs[x.slice(1)];
        if (x && typeof x === "object" && !Array.isArray(x)) { const s = chapterSlug(x, novel); if (s) rows.push({ o: x, s }); }
      }
      if (rows.length) groups.push({ parent, rows });
      v.forEach((x) => walk(x, parent, depth + 1));
    } else for (const k in v) walk(v[k], v, depth + 1);
  })(roots, null, 0);

  // satu bab hanya sekali: kelompok terbesar menang (mengalahkan potongan seperti "bab terbaru")
  const owner = new Map();
  [...groups].sort((a, b) => b.rows.length - a.rows.length).forEach((g) => g.rows.forEach((r) => { if (!owner.has(r.s)) owner.set(r.s, g); }));
  const vols = new Map();
  for (const g of groups) {
    for (const r of g.rows) {
      if (owner.get(r.s) !== g) continue; owner.set(r.s, null);
      const p = g.parent || {};
      const own = str(first(r.o, ["volume_name", "volumeName", "volume_title", "volume"]));
      const name = own || str(first(p, ["volume_name", "volumeName", "name", "title", "label"]));
      const vn = /(\d+(?:\.\d+)?)/.exec(name);
      const order = parseFloat(first(p, ["volume_number", "volumeNumber", "number", "order"]));
      if (!vols.has(name)) vols.set(name, { name, order: !isNaN(order) ? order : vn ? +vn[1] : null, rows: [] });
      const n = numberFrom(r.o, r.s);
      const title = str(first(r.o, ["title", "name", "chapter_title", "chapterTitle"])).replace(/&#8217;/g, "’").replace(/&#8211;/g, "–").replace(/&amp;/g, "&");
      vols.get(name).rows.push({ s: r.s, n, title, locked: !!first(r.o, ["is_premium", "isPremium", "is_locked", "isLocked", "locked"]) });
    }
  }
  let list = [...vols.values()];
  for (const v of list) { // urut naik (bab pertama dulu), tanpa mengacak urutan asli situs
    const nums = v.rows.map((r) => r.n).filter((x) => x !== null);
    if (nums.length > 1 && nums[0] > nums[nums.length - 1]) v.rows.reverse();
  }
  if (list.length > 1 && list.every((v) => v.order !== null)) list.sort((a, b) => a.order - b.order);
  const multi = list.length > 1;
  return list.flatMap((v) => v.rows.map((r) => {
    let label = r.title || (r.n !== null ? "Bab " + r.n : r.s.replace(/-/g, " "));
    if (r.n !== null && r.title && !/^(bab|chapter|ch\.?|prolog|epilog|vol)/i.test(r.title)) label = "Bab " + r.n + ": " + r.title;
    if (multi && v.name) label = v.name + " · " + label;
    return { s: r.s, n: r.n, label, locked: r.locked };
  }));
}
/** Struktur asli Arch: {volumes:[{volumeName, volumeIndex, chapters:[{slug, title, sort, isFree}]}]}. Dipakai apa adanya, tanpa menebak. */
function exactChapters(html) {
  const { roots, refs } = flightRoots(flightText(html));
  const deref = (x) => { let n = 0; while (typeof x === "string" && /^\$[0-9a-f]+$/.test(x) && refs[x.slice(1)] !== undefined && n++ < 10) x = refs[x.slice(1)]; return x; };
  let best = [], bestCount = 0;
  (function walk(v, depth) {
    if (depth > 60 || !v || typeof v !== "object") return;
    if (!Array.isArray(v) && v.volumes !== undefined) {
      const vols = deref(v.volumes);
      if (Array.isArray(vols)) {
        const list = vols.map(deref).filter((x) => x && typeof x === "object").map((x) => ({ x, ch: (deref(x.chapters) || []).map(deref).filter((c) => c && c.slug) }));
        const count = list.reduce((a, b) => a + b.ch.length, 0);
        if (count > bestCount) { best = list; bestCount = count; }
      }
    }
    for (const k in v) walk(v[k], depth + 1);
  })(roots, 0);
  const num = (x) => { const n = parseFloat(x); return isNaN(n) ? 0 : n; };
  const vols = best.filter((v) => v.ch.length);
  const volNo = (v) => { const m = /(\d+(?:\.\d+)?)/.exec(String(v.x.volumeName || "")); return m ? +m[1] : null; };
  // volumeIndex tidak dipakai (bisa salah); kalau ada nama tanpa nomor, urutan halaman situs dipertahankan
  if (vols.every((v) => volNo(v) !== null)) vols.sort((a, b) => volNo(a) - volNo(b));
  const multi = vols.length > 1, seen = new Set();
  return vols.flatMap((v) => [...v.ch].sort((a, b) => num(a.sort) - num(b.sort)).filter((c) => !seen.has(c.slug) && seen.add(c.slug)).map((c) => {
    const title = String(c.title || c.subTitle || c.slug.replace(/-/g, " ")).replace(/&#8217;/g, "’").replace(/&#8211;/g, "–").replace(/&amp;/g, "&");
    const m = /^(?:bab|chapter|ch\.?)\s*(\d+(?:\.\d+)?)/i.exec(title);
    return { s: c.slug, n: m ? +m[1] : null, label: multi && v.x.volumeName ? v.x.volumeName + " · " + title : title, locked: c.isFree === false };
  }));
}
async function novelHtml(slug, bab) {
  if (!/^[a-z0-9-]+$/i.test(slug) || (bab && !/^[a-z0-9_-]+$/i.test(bab))) throw new Error("slug tidak valid");
  const r = await fetch(`${ORIGIN}/novel/${slug}` + (bab ? `/chapter/${bab}` : ""), { headers: HEAD });
  if (!r.ok) throw new Error("Arch menjawab kode " + r.status);
  return r.text();
}
/** Utama: data halaman novel. Cadangan: sitemap (urutan hanya perkiraan). */
async function chapterList(slug) {
  let page = [];
  try {
    const html = await novelHtml(slug);
    const exact = exactChapters(html);
    if (exact.length) return { slug, source: "page", chapters: exact };
    page = pageChapters(html, slug);
  } catch (e) {}
  let sm = [];
  try { sm = (await chapters(slug)).chapters; } catch (e) { if (!page.length) throw e; }
  if (page.length && page.length >= sm.length * 0.5) return { slug, source: "page", chapters: page };
  return { slug, source: "sitemap", chapters: sm };
}
/** Untuk dikirim ke pembuat web kalau daftar bab masih salah: /api/arch?op=debug&slug=... */
async function debug(slug, bab) {
  if (bab) { // periksa isi satu bab (mis. ilustrasi)
    const h = await novelHtml(slug, bab), t = flightText(h);
    const i = Math.max(t.search(/<img|\\u003cimg|wp-content\/uploads/i), 0);
    return { htmlLength: h.length, flightLength: t.length, imgTagHtml: (h.match(/<img\b[^>]*>/gi) || []).slice(0, 8), sample: t.slice(Math.max(0, i - 500), i + 1500) };
  }
  const html = await novelHtml(slug), t = flightText(html), exact = exactChapters(html), page = exact.length ? exact : pageChapters(html, slug);
  let sm = []; try { sm = (await chapters(slug)).chapters; } catch (e) {}
  let i = sm.length ? t.indexOf(sm[0].s) : -1;
  if (i < 0) i = t.search(/\/chapter\/|"chapters"|"volumes"|Volume 1/i);
  return { htmlLength: html.length, flightLength: t.length, exact: exact.length, fromPage: page.length, fromSitemap: sm.length, tidakAdaDiHalaman: sm.filter((c) => !page.some((p) => p.s === c.s)).map((c) => c.s).slice(0, 20), first: page.slice(0, 3), last: page.slice(-3), sample: i < 0 ? t.slice(0, 1500) : t.slice(Math.max(0, i - 600), i + 1200) };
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
