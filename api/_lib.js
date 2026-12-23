// Pustaka bersama fungsi serverless Lexiaa Novel (sumber: archtranslation.com)
// Tanpa dependensi. Butuh Node 18+ (fetch bawaan).
const ORIGIN = "https://archtranslation.com";
const UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36";

// ---------- cache memori (hidup selama instance serverless hangat) ----------
const mem = new Map();
function cached(key, ttlMs, fn) {
  const hit = mem.get(key);
  if (hit && Date.now() - hit.t < ttlMs) return hit.p;
  const p = fn().catch((e) => { mem.delete(key); throw e; });
  mem.set(key, { t: Date.now(), p });
  if (mem.size > 600) mem.delete(mem.keys().next().value);
  return p;
}

const DESK = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
async function once(url, headers, timeoutMs) {
  const ctl = new AbortController();
  const to = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { headers, redirect: "follow", signal: ctl.signal });
    if (!r.ok) { const e = new Error("Arch membalas HTTP " + r.status + " untuk " + url.replace(ORIGIN, "")); e.status = r.status; throw e; }
    return await r.text();
  } finally { clearTimeout(to); }
}
async function getText(path, timeoutMs = 12000) {
  const url = path.startsWith("http") ? path : ORIGIN + path;
  const tries = [
    { "user-agent": UA, accept: "text/html,application/xml;q=0.9,*/*;q=0.8", "accept-language": "id-ID,id;q=0.9,en;q=0.7" },
    { "user-agent": DESK, accept: "*/*" },            // dicoba kalau WAF membalas 406/403
    { "user-agent": UA, accept: "*/*", referer: ORIGIN + "/" },
  ];
  let err;
  for (const h of tries) {
    try { return await once(url, h, timeoutMs); }
    catch (e) { err = e; if (e.status && e.status !== 406 && e.status !== 403) throw e; }
  }
  throw err;
}

// ---------- util teks ----------
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", mdash: "—", ndash: "–", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”" };
function decode(s) {
  return String(s || "").replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, g) => {
    if (g[0] === "#") { const c = g[1].toLowerCase() === "x" ? parseInt(g.slice(2), 16) : parseInt(g.slice(1), 10); return Number.isFinite(c) ? String.fromCodePoint(c) : m; }
    return ENT[g.toLowerCase()] ?? m;
  });
}
const plain = (h) => decode(String(h || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
const escHtml = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
// Pertahankan hanya tag gaya sederhana di dalam paragraf bab.
function safeInline(h) {
  let out = "", last = 0; const re = /<(\/?)(em|i|strong|b|br)\b[^>]*>/gi; let m;
  while ((m = re.exec(h))) {
    out += escHtml(decode(h.slice(last, m.index).replace(/<[^>]+>/g, "")));
    out += m[2].toLowerCase() === "br" ? "<br>" : "<" + m[1] + m[2].toLowerCase() + ">";
    last = re.lastIndex;
  }
  out += escHtml(decode(h.slice(last).replace(/<[^>]+>/g, "")));
  return out.replace(/\s+/g, " ").trim();
}
const titleCase = (s) => s.replace(/\b([a-z])/g, (m) => m.toUpperCase());
function prettySlug(slug) { return titleCase(slug.replace(/-+/g, " ").trim()); }

// ---------- sitemap -> katalog + daftar bab ----------
// Sitemap Arch memuat semua novel dan semua bab (terbaru di atas). Daftar bab dibalik jadi urutan baca.
async function sitemap() {
  return cached("sitemap", 10 * 60 * 1000, async () => {
    const xml = await getText("/sitemap.xml", 20000);
    const novels = new Map(); // slug -> {slug,lastmod,chs:[{s,lm}]}
    const re = /<loc>([^<]+)<\/loc>\s*(?:<lastmod>([^<]*)<\/lastmod>)?/g; let m;
    while ((m = re.exec(xml))) {
      let u; try { u = new URL(decode(m[1])); } catch { continue; }
      const p = u.pathname.split("/").filter(Boolean);
      if (p[0] !== "novel" || !p[1]) continue;
      if (p.length === 2) {
        if (!novels.has(p[1])) novels.set(p[1], { slug: p[1], lastmod: m[2] || "", chs: [] });
        else novels.get(p[1]).lastmod = m[2] || novels.get(p[1]).lastmod;
      } else if (p[2] === "chapter" && p[3]) {
        if (!novels.has(p[1])) novels.set(p[1], { slug: p[1], lastmod: "", chs: [] });
        novels.get(p[1]).chs.push({ s: p[3], lm: m[2] || "" });
      }
    }
    for (const n of novels.values()) {
      // sitemap kadang memuat salinan lama bab yang sama dengan akhiran timestamp (-1797956338): buang kalau versi polosnya ada
      const have = new Set(n.chs.map((c) => c.s));
      n.chs = n.chs.filter((c) => { const b = c.s.replace(/-\d{9,}$/, ""); return b === c.s || !have.has(b); });
      n.chs.reverse();
    }
    return [...novels.values()]; // urutan = novel terbaru diperbarui lebih dulu (urutan sitemap)
  });
}

function chapterLabel(novelSlug, chSlug) {
  let s = chSlug;
  if (s.startsWith(novelSlug + "-")) s = s.slice(novelSlug.length + 1);
  let vol = "";
  const v = s.match(/^(?:vol|volume|v)-?(\d+)-/);
  if (v) { vol = "Volume " + v[1]; s = s.slice(v[0].length); }
  return { t: prettySlug(s) || "Bab", v: vol };
}

const coverOf = (slug) => `${ORIGIN}/wp-content/uploads/covers/cover_${slug}.webp`;
const daysSince = (iso) => { const t = Date.parse(iso); return Number.isFinite(t) ? Math.max(0, Math.floor((Date.now() - t) / 864e5)) : null; };

// ---------- halaman detail novel ----------
const lbl = (h, label) => {
  const m = h.match(new RegExp(label + "<\\/span>\\s*<strong[^>]*>([\\s\\S]*?)<\\/strong>", "i"));
  return m ? plain(m[1]) : "";
};
function num(s) {
  const m = String(s || "").trim().replace(",", ".").match(/^([\d.]+)\s*([kKmM]?)/);
  if (!m) return 0; let v = parseFloat(m[1]) || 0; const u = m[2].toLowerCase();
  return Math.round(u === "k" ? v * 1e3 : u === "m" ? v * 1e6 : v);
}
const STATUS = { ongoing: "Berjalan", completed: "Tamat", complete: "Tamat", tamat: "Tamat", hiatus: "Hiatus", dropped: "Dropped", drop: "Dropped" };

function parseDetail(slug, h) {
  const meta = (n) => { const m = h.match(new RegExp('<meta[^>]+(?:name|property)="' + n + '"[^>]+content="([^"]*)"', "i")); return m ? decode(m[1]) : ""; };
  let title = plain((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || "");
  if (!title) title = meta("og:title").replace(/\s+[—–-]\s+Archives Novel$/i, "") || prettySlug(slug);
  let author = lbl(h, "Author");
  const type = lbl(h, "Type");
  const status = lbl(h, "Status");
  const release = lbl(h, "Release");
  const views = num(lbl(h, "Views"));
  const rm = h.match(/Rating<\/span>[\s\S]{0,900}?<span>([\d.]+)<\/span>/i);
  const rating = rm ? parseFloat(rm[1]) || 0 : 0;
  // genre + penulis cadangan dari meta keywords: "...,baca novel <judul>,<penulis>,light novel jepang,G1,G2,...,archives novel"
  let genre = [];
  const kw = meta("keywords").split(",").map((x) => x.trim()).filter(Boolean);
  const bi = kw.findIndex((x) => /^baca novel /i.test(x));
  if (bi >= 0) {
    let rest = kw.slice(bi + 1); const e = rest.findIndex((x) => /^archives novel$/i.test(x)); if (e >= 0) rest = rest.slice(0, e);
    if (!author && rest[0]) author = rest[0];
    rest = rest.slice(1);
    if (rest[0] && /(novel|webnovel)/i.test(rest[0])) rest = rest.slice(1);
    genre = rest;
  }
  // sinopsis: semua <p> di blok sinopsis
  let syn = "";
  const sb = h.match(/<div class="space-y-2\.5 overflow-hidden[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
  if (sb) syn = [...sb[1].matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => plain(m[1])).filter(Boolean).join("\n\n");
  if (!syn) syn = meta("og:description") || meta("description");
  let cover = meta("og:image").replace(/\?.*$/, "") || coverOf(slug);
  return {
    id: slug, title, author: author || "—", genre: genre.slice(0, 8), type, release,
    status: STATUS[status.toLowerCase()] || status || "Berjalan", views, rating, syn, cover,
    lang: (h.match(/>(JP|KR|CN|EN|ID)<\/span>/) || [])[1] || "",
  };
}

async function detail(slug) {
  return cached("d:" + slug, 30 * 60 * 1000, async () => parseDetail(slug, await getText("/novel/" + encodeURIComponent(slug))));
}

// ---------- halaman bab ----------
function parseChapter(h) {
  const art = h.match(/chapter-reader-body[^>]*>([\s\S]*?)<\/article>/i);
  const title = plain((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || "");
  const vol = plain((h.match(/<span[^>]*>\s*(Volume\s*\d+[^<]*)<\/span>/i) || [])[1] || "");
  const nav = (dir) => {
    const m = h.match(new RegExp('<a[^>]+href="[^"]*\\/chapter\\/([^"?#]+)"[^>]*>\\s*(?:<svg[\\s\\S]*?<\\/svg>)?\\s*<span[^>]*>\\s*<span[^>]*>(?:' + dir + ')', "i"));
    return m ? m[1] : "";
  };
  const items = []; let locked = false;
  if (art) {
    const body = art[1];
    const re = /<p\b[^>]*>([\s\S]*?)<\/p>|<img\b[^>]*?src="([^"]+)"[^>]*>/gi; let m;
    while ((m = re.exec(body))) {
      if (m[2]) { items.push({ img: decode(m[2]) }); continue; }
      const t = safeInline(m[1]); if (t) items.push({ p: t });
    }
  }
  const txt = plain(h.slice(0, 200000));
  if (!items.length && /(khusus premium|bab terkunci|hanya untuk premium|buka dengan premium)/i.test(txt)) locked = true;
  return { title, vol, items, locked, prev: nav("Prev"), next: nav("Lanjut|Next") };
}

function send(res, code, body, cacheS) {
  res.statusCode = code;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("access-control-allow-origin", "*");
  if (cacheS) res.setHeader("cache-control", `public, s-maxage=${cacheS}, stale-while-revalidate=${cacheS * 4}`);
  else res.setHeader("cache-control", "no-store");
  res.end(JSON.stringify(body));
}

async function pool(items, n, fn) {
  const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) { const k = i++; try { out[k] = await fn(items[k], k); } catch (e) { out[k] = { error: String(e.message || e) }; } }
  }));
  return out;
}

module.exports = { ORIGIN, getText, cached, sitemap, detail, parseDetail, parseChapter, chapterLabel, coverOf, daysSince, prettySlug, send, pool, plain };
