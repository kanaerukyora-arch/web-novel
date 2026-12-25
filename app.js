/* ===== Lexiaa Novel — LOGIKA ===== */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  /* ---------- ikon ---------- */
  var ICONS = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    bookmark: '<path d="M6 4h12v17l-6-4-6 4z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    right: '<path d="M9 5l7 7-7 7"/>',
    cloud: '<path d="M7 18a4 4 0 0 1 0-8 5.5 5.5 0 0 1 10.6 1.5A3.5 3.5 0 0 1 17 18z"/><path d="M12 12v5M10 15l2 2 2-2"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><path d="M17 7v.1"/>',
    type: '<path d="M5 7V5h14v2M12 5v14M9 19h6"/>',
    sparkle: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21a2 2 0 0 0 2 2h13"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
    minus: '<path d="M5 12h14"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.2 6.1L12 16.8 6.5 19.7l1.2-6.1L3.2 9.4l6.1-.8z"/>'
  };
  var icon = function (n) { return '<span class="i"><svg viewBox="0 0 24 24">' + (ICONS[n] || "") + "</svg></span>"; };
  $$("[data-icon]").forEach(function (el) { el.innerHTML = '<svg viewBox="0 0 24 24">' + ICONS[el.dataset.icon] + "</svg>"; });

  /* ---------- tema web: [bg, surface, surface2, border, text, muted, accent] ---------- */
  var THEMES = [
    ["gelap", "Gelap", "#0f1117", "#171a22", "#1f232d", "#272c38", "#f3f4f7", "#9aa1b1", "#ff5a36"],
    ["tengah-malam", "Tengah Malam", "#0a0f1f", "#111830", "#18213f", "#233057", "#e8ecff", "#93a0c8", "#6c8cff"],
    ["amoled", "AMOLED", "#000000", "#0b0b0b", "#151515", "#222222", "#f5f5f5", "#8d8d8d", "#ff5a36"],
    ["ungu", "Ungu Malam", "#120e1d", "#1a1429", "#241c38", "#33284f", "#efe9ff", "#a497c4", "#a078ff"],
    ["laut", "Laut Dalam", "#08151b", "#0e2029", "#142c38", "#1e4152", "#e3f5fb", "#86adbb", "#22c3e6"],
    ["hutan", "Hutan", "#0d1512", "#13201b", "#1a2b24", "#254034", "#e6f4ec", "#8fb0a0", "#3ecf8e"],
    ["senja", "Senja", "#1b1210", "#261916", "#33211c", "#4a2f27", "#ffeee6", "#c29a8b", "#ff8a3d"],
    ["sakura-malam", "Sakura Malam", "#1a1016", "#24161e", "#301d28", "#422838", "#ffeaf1", "#b890a2", "#ff7aa5"],
    ["nord", "Nord", "#2e3440", "#3b4252", "#434c5e", "#4c566a", "#eceff4", "#aab4c6", "#88c0d0"],
    ["terang", "Terang", "#f6f6f8", "#ffffff", "#eeeef2", "#e1e1e8", "#16171c", "#666b78", "#f04a26"],
    ["sepia", "Sepia", "#f3e9d6", "#fbf3e2", "#eadfc8", "#dccfb3", "#3b2f20", "#7c6a52", "#b8562a"],
    ["sakura", "Sakura", "#fff3f6", "#ffffff", "#ffe3ea", "#f8cdd8", "#40202b", "#96687a", "#e8517f"],
    ["mint", "Mint", "#effaf6", "#ffffff", "#dff3ec", "#c9e8dd", "#12261f", "#5b7a6f", "#12a67a"],
    ["langit", "Langit", "#eef5fd", "#ffffff", "#dfeaf8", "#c9dcf2", "#122033", "#5d708a", "#2f7cf6"]
  ];
  /* ---------- tema baca: [id, nama, latar, teks] ---------- */
  var R_THEMES = [
    ["ikut", "Ikuti tema web", "", ""],
    ["putih", "Putih", "#ffffff", "#1c1c1e"], ["krem", "Krem", "#faf4e6", "#3a3226"], ["sepia", "Sepia", "#efe0c3", "#43341f"],
    ["abu", "Abu", "#e9e9ec", "#222327"], ["hijau", "Hijau Lembut", "#dfeedd", "#22301f"], ["pink", "Merah Muda", "#fdeaf0", "#40222c"],
    ["gelap", "Gelap", "#1b1d23", "#d6d8de"], ["biru", "Biru Malam", "#0f1626", "#c9d3ea"], ["kopi", "Kopi", "#2a211c", "#e2d3c3"],
    ["hitam", "Hitam", "#000000", "#bdbdbd"]
  ];
  var R_FONTS = [
    ["Lora", "Lora, Georgia, serif"], ["Merriweather", "Merriweather, Georgia, serif"], ["Literata", "Literata, Georgia, serif"],
    ["Noto Serif", "'Noto Serif', Georgia, serif"], ["Crimson Pro", "'Crimson Pro', Georgia, serif"], ["Georgia", "Georgia, serif"],
    ["Outfit", "Outfit, system-ui, sans-serif"], ["Inter", "Inter, system-ui, sans-serif"], ["Nunito", "Nunito, system-ui, sans-serif"],
    ["Poppins", "Poppins, system-ui, sans-serif"], ["Atkinson", "'Atkinson Hyperlegible', system-ui, sans-serif"],
    ["JetBrains Mono", "'JetBrains Mono', monospace"]
  ];
  var WIDTHS = [["Sempit", 560], ["Sedang", 680], ["Lebar", 820]];

  /* ---------- penyimpanan ---------- */
  var KEY = "lexiaa-novel";
  var DEFAULTS = {
    theme: "gelap", animWeb: true, animRead: true, notify: true, name: "Pembaca",
    reader: { theme: "ikut", font: "Lora", size: 18, lh: 1.8, width: 680, align: "left" },
    library: [], history: {}, read: {} // history: { idNovel: { ch: babTerakhir, at: waktu } }
  };
  migrate();
  var S = load();
  // pindahkan rak & riwayat dari web versi lama
  function migrate() {
    try {
      if (localStorage.getItem(KEY)) return;
      var o = JSON.parse(localStorage.getItem("lexiaa-novel-v2"));
      if (!o) return;
      var h = {}; (o.history || []).forEach(function (x) { h[x.id] = { ch: x.s, label: x.l, at: x.t }; });
      localStorage.setItem(KEY, JSON.stringify({ library: o.library || [], read: o.read || {}, history: h, name: o.name || "Pembaca" }));
    } catch (e) { }
  }
  function load() {
    var s = {};
    try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
    var out = Object.assign({}, DEFAULTS, s);
    out.reader = Object.assign({}, DEFAULTS.reader, s.reader || {});
    return out;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }

  /* ---------- data ---------- */
  var D = window.LEXIAA;
  
  var langName = function (id) { var l = D.langs.filter(function (x) { return x.id === id; })[0]; return l ? l.name : id; };
  var byId = function (id) { return id ? D.get(id) : null; };
  var coverOf = function (n) { return n.cover || D.cover; };
  var byViews = function (a, b) { return b.views - a.views; };
  var byUpdated = function (a, b) { return a.updated - b.updated; };
  var inLang = function (l) { return D.novels.filter(function (n) { return n.lang === l; }); };
  var genres = function () { var g = {}; D.novels.forEach(function (n) { n.genres.forEach(function (x) { g[x] = 1; }); }); return Object.keys(g).sort(); };
  function fmtViews(v) { return !v ? "–" : v < 1e3 ? String(v) : v >= 1e6 ? (v / 1e6).toFixed(1).replace(".0", "").replace(".", ",") + " jt" : Math.round(v / 1e3) + " rb"; }
  function fmtAgo(h) { return h >= 2376 ? "" : h < 1 ? "baru saja" : h < 24 ? h + " jam lalu" : Math.round(h / 24) + " hari lalu"; }

  /* ---------- tema & animasi ---------- */
  function applyTheme() {
    var t = THEMES.filter(function (x) { return x[0] === S.theme; })[0] || THEMES[0];
    var r = document.documentElement.style;
    ["--bg", "--surface", "--surface2", "--border", "--text", "--muted", "--accent"].forEach(function (k, i) { r.setProperty(k, t[i + 2]); });
    var m = $('meta[name="theme-color"]') || document.head.appendChild(Object.assign(document.createElement("meta"), { name: "theme-color" }));
    m.content = t[2];
  }
  var reading = false;
  function animOn() { return reading ? S.animRead : S.animWeb; }
  function applyAnim() { document.documentElement.classList.toggle("no-anim", !animOn()); }

  var observer = null;
  function setupReveal(root, instant) {
    if (observer) observer.disconnect();
    var els = $$("[data-reveal]", root);
    if (instant || !animOn() || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var el = en.target;
        if (en.isIntersecting) { el.classList.add("in"); }
        else {
          // keluar lewat atas -> nanti muncul lagi dari atas; lewat bawah -> dari bawah
          el.classList.toggle("from-top", en.boundingClientRect.top < 0);
          el.classList.remove("in");
        }
      });
    }, { root: reading ? $(".reader") : null, threshold: 0.06, rootMargin: "0px 0px -4% 0px" });
    els.forEach(function (e, i) {
      if (e.parentElement && e.parentElement.classList.contains("stagger")) e.style.transitionDelay = Math.min(i % 8, 7) * 45 + "ms";
      observer.observe(e);
    });
  }

  /* efek klik */
  document.addEventListener("pointerdown", function (e) {
    if (!animOn()) return;
    var el = e.target.closest(".rip");
    if (!el) return;
    var r = el.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2;
    var s = document.createElement("span");
    s.className = "ripple";
    s.style.cssText = "width:" + size + "px;height:" + size + "px;left:" + (e.clientX - r.left - size / 2) + "px;top:" + (e.clientY - r.top - size / 2) + "px";
    el.appendChild(s);
    setTimeout(function () { s.remove(); }, 750);
  });

  var toastTimer;
  function toast(msg) {
    var t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }

  /* ---------- potongan tampilan ---------- */
  function tile(n, rank) {
    return '<a class="tile rip" data-reveal href="#/novel/' + n.id + '"><div class="cover"><img loading="lazy" src="' + esc(coverOf(n)) + '" alt="Sampul ' + esc(n.title) + '">' +
      '<span class="tag">' + esc(langName(n.lang)) + "</span>" + "</div>" +
      "<h3>" + esc(n.title) + '</h3><div class="meta">' + esc([n.rating ? "★ " + n.rating : "", n.chapters ? n.chapters + " bab" : n.genres[0]].filter(Boolean).join(" · ")) + "</div></a>";
  }
  function row(n, opt) {
    opt = opt || {};
    return '<a class="row rip" data-reveal href="' + (opt.href || "#/novel/" + n.id) + '">' + 
      '<span class="thumb"><img loading="lazy" src="' + esc(coverOf(n)) + '" alt=""></span><span class="txt"><h3>' + esc(n.title) + "</h3><p>" +
      esc(opt.sub || ([n.author, n.genres.join(", ")].filter(Boolean).join(" · "))) + '</p></span><span class="side">' + esc(opt.side || "") + "</span></a>";
  }
  function head(title, href) {
    return '<div class="section-head" data-reveal><h2>' + esc(title) + "</h2>" + (href ? '<a class="link" href="' + href + '">Lihat semua' + icon("right") + "</a>" : "") + "</div>";
  }
  function rail(title, items, href, ranked) {
    return '<section class="section">' + head(title, href) + '<div class="rail stagger">' +
      items.map(function (n, i) { return tile(n, ranked ? i + 1 : 0); }).join("") + "</div></section>";
  }
  function title(t, back) {
    return '<div class="page-title" data-reveal>' + (back ? '<button class="icon-btn rip" data-act="back" aria-label="Kembali">' + icon("back") + "</button>" : "") + "<h1>" + esc(t) + "</h1></div>";
  }
  function sw(key, on) { return '<button class="switch" role="switch" aria-checked="' + !!on + '" data-act="toggle" data-key="' + key + '" aria-label="Aktif/nonaktif"></button>'; }
  function setRow(ic, h, p, right) {
    return '<div class="set-row"><span class="ico">' + icon(ic) + '</span><div class="txt"><h3>' + h + "</h3><p>" + p + "</p></div>" + (right || "") + "</div>";
  }

  /* ---------- halaman ---------- */
  var LISTS = {
    populer: function () { return ["Paling Sering Dibaca", D.novels.slice().sort(byViews)]; },
    terbaru: function () { return ["Update Terbaru", D.novels.slice().sort(byUpdated)]; }
  };
  function getList(key) {
    if (LISTS[key]) return LISTS[key]();
    var m = key.match(/^(top|lang)-(\w+)$/);
    if (m) return [(m[1] === "top" ? "Top Novel " : "Novel ") + langName(m[2]), inLang(m[2]).sort(byViews)];
    return ["Semua Novel", D.novels.slice()];
  }

  function vBeranda() {
    if (!D.novels.length) return title("Beranda") + (D.error ? errorBox(D.error) : '<div class="card empty">Memuat novel dari Arch...</div>');
    var cont = Object.keys(S.history).map(function (id) { return { n: byId(id), h: S.history[id] }; })
      .filter(function (x) { return x.n; }).sort(function (a, b) { return b.h.at - a.h.at; }).slice(0, 3);
    var h = '<div class="hero" data-reveal><div class="hero-media"></div></div>';

    h += '<section class="section"><div class="chips scroll" data-reveal>' + D.langs.map(function (l) {
      return '<a class="chip rip" href="#/daftar/lang-' + l.id + '">Novel ' + l.name + "</a>";
    }).join("") + "</div></section>";

    if (cont.length) h += '<section class="section">' + head("Lanjut Baca", "#/pustaka") + '<div class="list two">' + cont.map(function (x) {
      return row(x.n, { href: "#/baca/" + x.n.id + "/" + encodeURIComponent(x.h.ch), sub: x.h.label || "Lanjutkan", side: "Lanjut" });
    }).join("") + "</div></section>";

    h += rail("Top Novel Jepang", inLang("jp").sort(byViews).slice(0, 6), "#/daftar/top-jp", true);

    h += '<section class="section">' + head("Update Terbaru", "#/daftar/terbaru") + '<div class="list two">' +
      D.novels.slice().sort(byUpdated).slice(0, 6).map(function (n) { return row(n, { sub: [n.chapters ? n.chapters + " bab" : "", langName(n.lang)].filter(Boolean).join(" · "), side: fmtAgo(n.updated) }); }).join("") + "</div></section>";

    h += '<section class="section">' + head("Paling Sering Dibaca", "#/daftar/populer") + '<div class="list two">' +
      D.novels.slice().sort(byViews).slice(0, 6).map(function (n, i) { return row(n, { rank: i + 1, side: fmtViews(n.views) }); }).join("") + "</div></section>";

    ["cn", "kr", "en", "id"].forEach(function (l) { h += rail("Novel " + langName(l), inLang(l).sort(byViews).slice(0, 6), "#/daftar/lang-" + l); });

    h += '<section class="section">' + head("Jelajahi Genre") + '<div class="chips" data-reveal>' + genres().map(function (g) {
      return '<a class="chip rip" href="#/cari?g=' + encodeURIComponent(g) + '">' + esc(g) + "</a>";
    }).join("") + "</div></section>";
    return h;
  }

  function vDaftar(key) {
    var l = getList(key);
    return title(l[0], true) + (l[1].length ? '<div class="grid stagger">' + l[1].map(function (n, i) { return tile(n, /^top-|populer/.test(key) ? i + 1 : 0); }).join("") + "</div>"
      : '<div class="card empty">Belum ada novel di sini.</div>');
  }

  function searchResults(q) {
    var term = (q.q || "").trim().toLowerCase();
    var res = D.novels.filter(function (n) {
      if (q.l && n.lang !== q.l) return false;
      if (q.g && n.genres.indexOf(q.g) < 0) return false;
      if (!term) return true;
      return (n.title + " " + n.author + " " + n.genres.join(" ") + " " + langName(n.lang)).toLowerCase().indexOf(term) >= 0;
    });
    if (term && !q.l && !q.g) {
      var have = {}; res.forEach(function (n) { have[n.id] = 1; });
      var words = term.split(/\s+/);
      D.slugs.filter(function (x) { var t = x.s.replace(/-/g, " "); return !have[x.s] && words.every(function (w) { return t.indexOf(w) >= 0; }); })
        .slice(0, 24).forEach(function (x) { res.push(D.guess(x.s)); });
    }
    res.sort(q.s === "baru" ? byUpdated : q.s === "rating" ? function (a, b) { return b.rating - a.rating; } : byViews);
    return res;
  }
  function qs(q, patch) {
    var o = Object.assign({}, q, patch), p = [];
    Object.keys(o).forEach(function (k) { if (o[k]) p.push(k + "=" + encodeURIComponent(o[k])); });
    return "#/cari" + (p.length ? "?" + p.join("&") : "");
  }
  function vCari(q) {
    var res = searchResults(q);
    var chip = function (label, patch, on) { return '<a class="chip rip' + (on ? " active" : "") + '" href="' + qs(q, patch) + '">' + esc(label) + "</a>"; };
    return title("Pencarian") +
      '<form class="search" id="pageSearch" data-reveal>' + icon("search") + '<input type="search" name="q" value="' + esc(q.q || "") + '" placeholder="Judul, penulis, atau genre..." aria-label="Cari novel" autocomplete="off"></form>' +
      '<section class="section" data-reveal><div class="chips scroll">' + chip("Semua bahasa", { l: "" }, !q.l) +
      D.langs.map(function (l) { return chip(l.name, { l: l.id }, q.l === l.id); }).join("") + "</div></section>" +
      '<section data-reveal style="margin-top:10px"><div class="chips scroll">' + chip("Semua genre", { g: "" }, !q.g) +
      genres().map(function (g) { return chip(g, { g: g }, q.g === g); }).join("") + "</div></section>" +
      '<section data-reveal style="margin-top:10px"><div class="chips scroll">' + chip("Terpopuler", { s: "" }, !q.s) + chip("Terbaru", { s: "baru" }, q.s === "baru") + chip("Rating tertinggi", { s: "rating" }, q.s === "rating") + "</div></section>" +
      '<section class="section"><div class="section-head"><h2 id="resCount">' + res.length + ' novel ditemukan</h2></div><div id="results">' + resultsHtml(res) + "</div></section>";
  }
  function resultsHtml(res) {
    return res.length ? '<div class="list two">' + res.map(function (n) { return row(n, { side: n.rating ? "★ " + n.rating : "" }); }).join("") + "</div>"
      : '<div class="card empty">Tidak ada novel yang cocok. Coba kata lain atau hapus filter.</div>';
  }

  var loaded = {}, errors = {}, allCh = false;
  function errorBox(msg) { return '<div class="card empty">' + esc(msg) + '<br><button class="btn small rip" data-act="retry" style="margin-top:12px">Coba lagi</button></div>'; }
  function fetchOnce(key, fn) {
    if (loaded[key]) return;
    loaded[key] = 1;
    var path = location.hash;
    Promise.resolve().then(fn).then(function () { }, function (e) { errors[key] = e.message || String(e); })
      .then(function () { if (location.hash === path) render(true); });
  }
  function vNovel(id) {
    if (!id) return title("Novel tidak ditemukan", true);
    fetchOnce("d:" + id, function () { return D.detail(id); });
    fetchOnce("c:" + id, function () { return D.loadChapters(id); });
    var n = byId(id), list = D.chapterList(id), read = S.read[id] || [], h = S.history[id];
    var saved = S.library.indexOf(id) >= 0, start = h ? h.ch : list && list[0] ? list[0].s : "";
    var shown = (list || []).slice(), total = shown.length;
    if (!allCh) shown = shown.slice(0, 40);
    var ch = shown.map(function (c) {
      var done = read.indexOf(c.s) >= 0;
      return '<a class="ch rip' + (done ? " read" : "") + '" data-reveal href="#/baca/' + id + "/" + encodeURIComponent(c.s) + '"><span>' + esc(D.chapterLabel(c) + (c.v ? " · Vol. " + c.v : "")) + '</span><span class="muted">' + (done ? "Dibaca" : "") + "</span></a>";
    }).join("");
    var stat = function (v, l) { return '<div class="card stat"><b>' + v + "</b><span>" + l + "</span></div>"; };
    return title("Detail Novel", true) + '<div class="detail"><div class="cover" data-reveal><img src="' + esc(coverOf(n)) + '" alt="Sampul ' + esc(n.title) + '"><span class="tag">' + esc(langName(n.lang)) + "</span></div>" +
      '<div><div data-reveal><h1>' + esc(n.title) + '</h1><p class="muted" style="margin-top:6px">' + esc([n.author, n.status].filter(Boolean).join(" · ")) + "</p></div>" +
      '<div class="stats" data-reveal style="margin-top:16px">' + stat(n.rating ? "★ " + n.rating : "–", "Rating") + stat(n.chapters || "–", "Bab") + stat(fmtViews(n.views), "Dibaca") + "</div>" +
      '<div class="hero-actions" data-reveal style="margin-top:16px">' + (start ? '<a class="btn primary rip" href="#/baca/' + id + "/" + encodeURIComponent(start) + '">' + icon("book") + (h ? "Lanjut baca" : "Mulai baca") + "</a>" : "") +
      '<button class="btn rip" data-act="save" data-id="' + id + '">' + icon("bookmark") + (saved ? "Tersimpan" : "Simpan") + "</button></div>" +
      '<div class="chips" data-reveal style="margin-top:16px">' + n.genres.map(function (g) { return '<a class="chip rip" href="#/cari?g=' + encodeURIComponent(g) + '">' + esc(g) + "</a>"; }).join("") + "</div>" +
      '<p data-reveal style="margin-top:16px;color:var(--muted);white-space:pre-line">' + esc(n.synopsis || (errors["d:" + id] ? "Sinopsis belum bisa dimuat." : "")) + "</p></div></div>" +
      '<section class="section">' + head("Daftar Bab") + (errors["c:" + id] ? errorBox(errors["c:" + id]) : !list ? '<div class="card empty">Memuat daftar bab...</div>' : '<div class="chapters">' + ch + "</div>") +
      (total > shown.length ? '<button class="btn rip" data-act="allch" style="margin-top:12px">Tampilkan semua ' + total + " bab</button>" : "") + "</section>";
  }

  function vPustaka() {
    var saved = S.library.map(byId).filter(Boolean);
    var hist = Object.keys(S.history).map(function (id) { return { n: byId(id), h: S.history[id] }; }).filter(function (x) { return x.n; }).sort(function (a, b) { return b.h.at - a.h.at; });
    return title("Pustaka") + '<section>' + head("Tersimpan") + (saved.length ? '<div class="grid stagger">' + saved.map(function (n) { return tile(n); }).join("") + "</div>"
      : '<div class="card empty" data-reveal>Belum ada novel tersimpan. Buka novel lalu tekan Simpan.</div>') + "</section>" +
      '<section class="section">' + head("Riwayat Baca") + (hist.length ? '<div class="list two">' + hist.map(function (x) {
        return row(x.n, { href: "#/baca/" + x.n.id + "/" + encodeURIComponent(x.h.ch), sub: x.h.label || "Lanjutkan", side: "Lanjut" });
      }).join("") + "</div>" : '<div class="card empty" data-reveal>Riwayat bacamu akan muncul di sini.</div>') + "</section>";
  }

  function vProfil() {
    var chaptersRead = Object.keys(S.read).length;
    return title("Profil") + '<div class="card pad profile" data-reveal><span class="avatar">' + esc((S.name || "P").charAt(0).toUpperCase()) + '</span><div style="flex:1;min-width:0"><label class="muted" for="nameField" style="font-size:13px">Nama tampilan</label>' +
      '<input class="field" id="nameField" maxlength="24" value="' + esc(S.name) + '" style="margin-top:6px"></div></div>' +
      '<div class="stats" data-reveal style="margin-top:14px"><div class="card stat"><b>' + S.library.length + '</b><span>Tersimpan</span></div><div class="card stat"><b>' + chaptersRead + '</b><span>Novel dibaca</span></div><div class="card stat"><b>' +
      THEMES.filter(function (t) { return t[0] === S.theme; })[0][1] + "</b><span>Tema</span></div></div>" +
      '<div class="card pad" data-reveal style="margin-top:14px;padding-top:4px;padding-bottom:4px">' +
      '<a href="#/pustaka" class="set-row">' + '<span class="ico">' + icon("bookmark") + '</span><div class="txt"><h3>Pustaka saya</h3><p>Novel tersimpan dan riwayat baca.</p></div>' + icon("right") + "</a>" +
      '<a href="#/atur" class="set-row">' + '<span class="ico">' + icon("sliders") + '</span><div class="txt"><h3>Pengaturan</h3><p>Tema, animasi, dan tampilan baca.</p></div>' + icon("right") + "</a>" +
      '<a href="#/tentang" class="set-row">' + '<span class="ico">' + icon("info") + '</span><div class="txt"><h3>Tentang ' + esc(D.app.name) + "</h3><p>Versi dan developer.</p></div>" + icon("right") + "</a></div>" +
      '<p class="muted" data-reveal style="margin-top:14px;font-size:13.5px">Profil ini disimpan di perangkat ini saja. Belum ada akun atau login.</p>';
  }

  function themeGrid() {
    return '<div class="themes">' + THEMES.map(function (t) {
      return '<button class="theme rip' + (t[0] === S.theme ? " active" : "") + '" data-act="theme" data-id="' + t[0] + '"><span class="sw" style="background:' + t[2] + '"><i style="background:' + t[6] + '"></i><i style="background:' + t[7] + '"></i><i style="background:' + t[8] + '"></i></span>' + t[1] + "</button>";
    }).join("") + "</div>";
  }
  function readerControls() {
    var r = S.reader;
    return "<h3>Tema baca</h3><div class=\"r-themes\">" + R_THEMES.map(function (t) {
      var bg = t[2] || "var(--bg)", fg = t[3] || "var(--text)";
      return '<button class="r-theme rip' + (r.theme === t[0] ? " active" : "") + '" data-act="r-set" data-key="theme" data-val="' + t[0] + '" title="' + t[1] + '" aria-label="' + t[1] + '" style="background:' + bg + ";color:" + fg + '">' + (t[0] === "ikut" ? "∞" : "A") + "</button>";
    }).join("") + "</div><h3>Font</h3><div class=\"fonts\">" + R_FONTS.map(function (f) {
      return '<button class="font rip' + (r.font === f[0] ? " active" : "") + '" data-act="r-set" data-key="font" data-val="' + f[0] + '" style="font-family:' + f[1].replace(/"/g, "'") + '">' + f[0] + "</button>";
    }).join("") + "</div><h3>Ukuran huruf</h3>" +
      '<div class="stepper"><button class="icon-btn rip" data-act="r-step" data-key="size" data-d="-1" aria-label="Kecilkan">' + icon("minus") + '</button><span class="val">' + r.size + ' px</span><button class="icon-btn rip" data-act="r-step" data-key="size" data-d="1" aria-label="Besarkan">' + icon("plus") + "</button></div>" +
      "<h3>Jarak baris</h3>" +
      '<div class="stepper"><button class="icon-btn rip" data-act="r-step" data-key="lh" data-d="-0.1" aria-label="Rapatkan">' + icon("minus") + '</button><span class="val">' + r.lh.toFixed(1) + '</span><button class="icon-btn rip" data-act="r-step" data-key="lh" data-d="0.1" aria-label="Renggangkan">' + icon("plus") + "</button></div>" +
      '<h3>Lebar teks</h3><div class="chips">' + WIDTHS.map(function (w) { return '<button class="chip rip' + (r.width === w[1] ? " active" : "") + '" data-act="r-set" data-key="width" data-val="' + w[1] + '">' + w[0] + "</button>"; }).join("") + "</div>" +
      '<h3>Perataan</h3><div class="chips">' + [["left", "Rata kiri"], ["justify", "Rata kanan-kiri"]].map(function (a) { return '<button class="chip rip' + (r.align === a[0] ? " active" : "") + '" data-act="r-set" data-key="align" data-val="' + a[0] + '">' + a[1] + "</button>"; }).join("") + "</div>";
  }

  function vAtur() {
    return title("Pengaturan") +
      '<section data-reveal>' + head("Tema") + themeGrid() + "</section>" +
      '<section class="section" data-reveal>' + head("Animasi") + '<div class="card pad" style="padding-top:4px;padding-bottom:4px">' +
      setRow("sparkle", "Animasi web", "Gerakan halus saat menggulir, menekan, dan pindah halaman.", sw("animWeb", S.animWeb)) +
      setRow("book", "Animasi saat membaca", "Teks muncul perlahan di halaman baca novel.", sw("animRead", S.animRead)) + "</div></section>" +
      '<section class="section" data-reveal>' + head("Tampilan baca") + '<div class="card pad" id="readerPrefs" style="padding-top:2px">' + readerControls() + "</div></section>" +
      '<section class="section" data-reveal>' + head("Data") + '<div class="card pad" style="padding-top:4px;padding-bottom:4px">' +
      setRow("trash", "Hapus data di perangkat ini", "Menghapus pustaka, riwayat, dan semua pengaturan.", '<button class="btn small rip" data-act="reset">Hapus</button>') + "</div></section>";
  }

  function vTentang() {
    var soc = D.socials.map(function (s) {
      return '<a class="set-row" href="' + esc(s.url) + '" target="_blank" rel="noopener"><span class="ico">' + icon(s.icon) + '</span><div class="txt"><h3>' + esc(s.name) + "</h3><p>" + esc(s.handle) + "</p></div>" + icon("right") + "</a>";
    }).join("");
    return title("Tentang " + D.app.name, true) +
      '<div class="card pad app-card" data-reveal><span class="logo">L</span><div><h2 style="font-size:24px">' + esc(D.app.name) + '</h2><p class="muted">' + esc(D.app.version) + " · web</p></div></div>" +
      '<div class="card pad" data-reveal style="margin-top:16px;padding-top:4px;padding-bottom:4px">' +
      setRow("cloud", "Cek pembaruan", "Lihat apakah ada versi baru.", '<button class="btn small rip" data-act="check-update">Cek</button>') +
      setRow("bell", "Kabari kalau ada pembaruan", "Dicek tiap kamu buka " + esc(D.app.name) + ".", sw("notify", S.notify)) + "</div>" +
      '<div class="dev" data-reveal style="margin-top:16px"><img src="' + esc(D.cover) + '" alt=""><div class="dev-body"><div><span class="badge">Developer</span><h2>' + esc(D.app.developer) + "</h2><p>Developer " + esc(D.app.name) + '</p></div><img class="dev-photo" src="' + esc(D.developerPhoto) + '" alt="Foto ' + esc(D.app.developer) + '"></div></div>' +
      '<div class="stats" data-reveal style="margin-top:16px"><div class="card stat"><b>' + D.novels.length + '</b><span>Judul</span></div><div class="card stat"><b>' + D.langs.length + '</b><span>Kategori</span></div><div class="card stat"><b>' + THEMES.length + "</b><span>Tema</span></div></div>" +
      '<section class="section" data-reveal>' + head("Medsos") + '<div class="card pad" style="padding-top:4px;padding-bottom:4px">' + soc + "</div></section>";
  }

  /* ---------- halaman baca ---------- */
  function applyReader() {
    var el = $(".reader"); if (!el) return;
    var r = S.reader, t = R_THEMES.filter(function (x) { return x[0] === r.theme; })[0] || R_THEMES[0];
    var f = R_FONTS.filter(function (x) { return x[0] === r.font; })[0] || R_FONTS[0];
    el.style.setProperty("--r-bg", t[2] || "var(--bg)"); el.style.setProperty("--r-text", t[3] || "var(--text)");
    el.style.setProperty("--r-font", f[1]); el.style.setProperty("--r-size", r.size + "px"); el.style.setProperty("--r-lh", r.lh);
    el.style.setProperty("--r-width", r.width + "px"); el.style.setProperty("--r-align", r.align);
  }
  function sheetHtml() {
    return '<div class="grab"></div><div class="set-row" style="padding-top:4px"><span class="ico">' + icon("sparkle") + '</span><div class="txt"><h3 style="margin:0;font-size:16px;letter-spacing:0;text-transform:none;color:var(--text)">Animasi saat membaca</h3><p>Teks muncul perlahan saat digulir.</p></div>' + sw("animRead", S.animRead) + "</div>" + readerControls();
  }
  function vBaca(id, cs) {
    if (!id || !cs) return vNovel(id);
    var n = byId(id), base = "#/baca/" + id + "/";
    fetchOnce("c:" + id, function () { return D.loadChapters(id); });
    var html = '<div class="reader"><div class="r-bar"><button class="icon-btn rip" data-act="to-novel" data-id="' + id + '" aria-label="Kembali ke novel">' + icon("back") + '</button><div class="t"><b>' + esc(n.title) + '</b><span id="rSub"></span></div>' +
      '<button class="icon-btn rip" data-act="sheet" aria-label="Pengaturan baca">' + icon("type") + '</button><div class="r-progress" id="rProgress"></div></div>' +
      '<article class="r-body" id="rBody"><p style="opacity:.6">Memuat bab...</p></article><div class="r-nav" id="rNav"></div></div>' +
      '<div class="sheet-bg" data-act="sheet"></div><div class="sheet" id="sheet">' + sheetHtml() + "</div>";
    var path = location.hash;
    D.getChapter(id, cs).then(function (c) {
      if (location.hash !== path) return;
      var rows = D.chapterList(id) || [], i = rows.map(function (r) { return r.s; }).indexOf(cs);
      var prev = i >= 0 ? (i > 0 ? rows[i - 1].s : "") : c.prev, next = i >= 0 ? (i < rows.length - 1 ? rows[i + 1].s : "") : c.next;
      var label = i >= 0 ? D.chapterLabel(rows[i]) : c.title;
      S.history[id] = { ch: cs, label: label, at: Date.now() };
      if ((S.read[id] = S.read[id] || []).indexOf(cs) < 0) S.read[id].push(cs);
      save();
      $("#rSub").textContent = i >= 0 ? (i + 1) + " / " + rows.length : "";
      $("#rBody").innerHTML = "<h1 data-reveal>" + esc(c.title || label) + "</h1>" + c.ps.map(function (p) {
        return typeof p === "string" ? "<p data-reveal>" + esc(p) + "</p>" : '<img data-reveal src="' + esc(p.img) + '" alt="" loading="lazy" style="width:100%;margin-bottom:1em">';
      }).join("");
      var btn = function (s, t, cl) { return '<a class="btn rip' + cl + '" data-rep ' + (s ? 'href="' + base + encodeURIComponent(s) + '"' : "disabled") + ">" + t + "</a>"; };
      $("#rNav").innerHTML = btn(prev, "Bab sebelumnya", "") + btn(next, "Bab berikutnya", " primary");
      setupReveal($(".reader"));
    }).catch(function (e) { if (location.hash === path) $("#rBody").innerHTML = errorBox(e.message || "Bab gagal dimuat."); });
    return html;
  }

  /* ---------- video spotlight ---------- */
  // Satu elemen video dipakai terus, supaya tidak mulai dari awal tiap beranda dirender ulang.
  var heroVideo = document.createElement("video");
  heroVideo.muted = heroVideo.loop = heroVideo.autoplay = heroVideo.playsInline = true;
  heroVideo.setAttribute("muted", "");
  heroVideo.setAttribute("playsinline", "");
  heroVideo.setAttribute("aria-hidden", "true");
  heroVideo.poster = "img/spotlight.jpg";
  heroVideo.src = "video/spotlight.mp4";
  function playHero() {
    if (!heroVideo.isConnected || !heroVideo.paused) return;
    var p = heroVideo.play();
    if (p) p.catch(function () {});
  }
  function mountHero() {
    var slot = $(".hero-media");
    if (slot) { slot.appendChild(heroVideo); playHero(); } else heroVideo.pause();
  }
  // lanjutkan lagi kalau browser sempat menjeda (pindah tab, mode hemat daya, dll.)
  document.addEventListener("visibilitychange", playHero);
  document.addEventListener("touchstart", playHero, { passive: true });
  document.addEventListener("click", playHero);

  /* ---------- router ---------- */
  var lastPath = "";
  function parse() {
    var h = location.hash.replace(/^#\/?/, "") || "beranda", i = h.indexOf("?"), q = {};
    if (i >= 0) { h.slice(i + 1).split("&").forEach(function (kv) { var p = kv.split("="); if (p[0]) q[p[0]] = decodeURIComponent((p[1] || "").replace(/\+/g, " ")); }); h = h.slice(0, i); }
    return { parts: h.split("/").map(decodeURIComponent), q: q, path: h };
  }
  // Perbarui hanya bagian yang berubah, supaya halaman tidak kedip saat data menyusul masuk.
  function patch(from, to) {
    var next = Array.prototype.slice.call(to.childNodes);
    next.forEach(function (n, i) {
      var o = from.childNodes[i];
      if (o && n.nodeName === "A" && o.nodeName === "A" && o.getAttribute("href") !== n.getAttribute("href")) {
        // urutan berubah: pindahkan kartu lama (sampulnya tidak perlu dimuat ulang)
        for (var j = i + 1; j < from.childNodes.length; j++) {
          var c = from.childNodes[j];
          if (c.nodeName === "A" && c.getAttribute("href") === n.getAttribute("href")) { o = from.insertBefore(c, o); break; }
        }
        if (o.getAttribute("href") !== n.getAttribute("href")) { from.insertBefore(n, o); return; }
      }
      if (!o) { from.appendChild(n); return; }
      if (o.nodeName !== n.nodeName) { from.replaceChild(n, o); return; }
      if (o.nodeType !== 1) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; return; }
      if (o.classList.contains("hero-media")) return;
      if (o.classList.contains("in")) n.classList.add("in");
      Array.prototype.slice.call(o.attributes).forEach(function (a) { if (!n.hasAttribute(a.name)) o.removeAttribute(a.name); });
      Array.prototype.slice.call(n.attributes).forEach(function (a) { if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value); });
      patch(o, n);
    });
    while (from.childNodes.length > next.length) from.removeChild(from.lastChild);
  }
  function render(keep, soft) {
    var r = parse(), p = r.parts, app = $("#app"), y = window.scrollY, html;
    reading = p[0] === "baca" && !!p[1] && !!p[2];
    document.body.classList.toggle("reading", reading);
    applyAnim();
    switch (p[0]) {
      case "beranda": html = vBeranda(); break;
      case "daftar": html = vDaftar(p[1] || ""); break;
      case "cari": html = vCari(r.q); break;
      case "novel": html = vNovel(p[1]); break;
      case "baca": html = vBaca(p[1], p[2]); break;
      case "pustaka": html = vPustaka(); break;
      case "profil": html = vProfil(); break;
      case "atur": html = vAtur(); break;
      case "tentang": html = vTentang(); break;
      default: html = title("Halaman tidak ditemukan") + '<div class="card empty"><a class="link" href="#/beranda">Kembali ke beranda</a></div>';
    }
    var same = keep || r.path === lastPath; lastPath = r.path;
    var xs = same ? $$(".rail", app).map(function (e) { return e.scrollLeft; }) : [];
    if (soft && same) { var box = document.createElement("div"); box.innerHTML = html; patch(app, box); }
    else app.innerHTML = html;
    mountHero();
    $$(".rail", app).forEach(function (e, i) { e.scrollLeft = xs[i] || 0; });
    app.classList.remove("page-enter");
    if (!same) { allCh = false; void app.offsetWidth; if (!reading) app.classList.add("page-enter"); window.scrollTo(0, 0); } else window.scrollTo(0, y);
    applyReader();
    setupReveal(app, same);
    $$("#nav a").forEach(function (a) { a.classList.toggle("active", a.dataset.nav === (p[0] === "daftar" || p[0] === "novel" ? "beranda" : p[0])); });
    $("#topAvatar").textContent = (S.name || "P").charAt(0).toUpperCase();
    var rd = $(".reader");
    if (rd) rd.addEventListener("scroll", function () { var m = rd.scrollHeight - rd.clientHeight; $("#rProgress").style.width = (m > 0 ? rd.scrollTop / m * 100 : 0) + "%"; }, { passive: true });
    document.title = (reading ? byId(p[1]).title + " — " : "") + D.app.name;
  }
  // tiap entri riwayat mencatat datang dari mana, supaya tombol "kembali" tidak menambah entri baru
  var lastHash = location.hash, carry = null;
  window.addEventListener("hashchange", function () {
    if (!history.state) history.replaceState(carry || { from: lastHash }, "");
    carry = null; lastHash = location.hash; render();
  });
  document.addEventListener("click", function (e) {
    var link = e.target.closest("a[data-rep][href]"); if (!link) return;
    e.preventDefault(); carry = history.state || { from: "" }; location.replace(link.getAttribute("href"));
  });
  $("#app").addEventListener("animationend", function (e) { if (e.target === this) this.classList.remove("page-enter"); });

  /* ---------- aksi ---------- */
  function refreshReaderUi() {
    applyReader();
    var s = $("#sheet"); if (s) { var y = s.scrollTop; s.innerHTML = sheetHtml(); s.scrollTop = y; }
    var p = $("#readerPrefs"); if (p) p.innerHTML = readerControls();
  }
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]"); if (!el) return;
    var a = el.dataset.act;
    if (a === "to-novel") {
      var target = "#/novel/" + el.dataset.id;
      if (history.state && history.state.from === target) history.back(); else { carry = history.state; location.replace(target); }
    }
    else if (a === "back") { if (history.length > 1) history.back(); else location.hash = "#/beranda"; }
    else if (a === "cycle-theme") { var i = THEMES.map(function (t) { return t[0]; }).indexOf(S.theme); var t = THEMES[(i + 1) % THEMES.length]; S.theme = t[0]; save(); applyTheme(); toast("Tema: " + t[1]); if (parse().parts[0] === "atur" || parse().parts[0] === "profil") render(true); }
    else if (a === "theme") { S.theme = el.dataset.id; save(); applyTheme(); render(true); }
    else if (a === "toggle") {
      var k = el.dataset.key; S[k] = !S[k]; save(); el.setAttribute("aria-checked", S[k]);
      if (k === "animWeb" || k === "animRead") { applyAnim(); setupReveal(reading ? $(".reader") : $("#app")); toast((k === "animWeb" ? "Animasi web " : "Animasi baca ") + (S[k] ? "dinyalakan" : "dimatikan")); }
    }
    else if (a === "r-set") { var v = el.dataset.val; S.reader[el.dataset.key] = el.dataset.key === "width" ? +v : v; save(); refreshReaderUi(); }
    else if (a === "r-step") {
      var key = el.dataset.key, d = +el.dataset.d;
      S.reader[key] = key === "size" ? Math.max(13, Math.min(30, S.reader.size + d)) : Math.max(1.3, Math.min(2.4, Math.round((S.reader.lh + d) * 10) / 10));
      save(); refreshReaderUi();
    }
    else if (a === "sheet") { $("#sheet").classList.toggle("open"); $(".sheet-bg").classList.toggle("open"); }
    else if (a === "save") { var id = el.dataset.id, ix = S.library.indexOf(id); if (ix >= 0) S.library.splice(ix, 1); else S.library.unshift(id); save(); toast(ix >= 0 ? "Dihapus dari pustaka" : "Disimpan ke pustaka"); render(true); }
    else if (a === "allch") { allCh = true; render(true); }
    else if (a === "retry") { loaded = {}; errors = {}; if (!D.novels.length) D.load(); render(true); }
    else if (a === "check-update") toast("Kamu sudah memakai versi terbaru (" + D.app.version + ")");
    else if (a === "reset") { if (confirm("Hapus pustaka, riwayat, dan semua pengaturan di perangkat ini?")) { localStorage.removeItem(KEY); S = load(); applyTheme(); render(true); toast("Data dihapus"); } }
  });

  document.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = e.target.q ? e.target.q.value.trim() : "";
    if (e.target.id === "topSearch") { location.hash = "#/cari" + (q ? "?q=" + encodeURIComponent(q) : ""); e.target.q.blur(); }
  });
  document.addEventListener("input", function (e) {
    if (e.target.id === "nameField") { S.name = e.target.value.trim() || "Pembaca"; save(); $("#topAvatar").textContent = S.name.charAt(0).toUpperCase(); $(".profile .avatar").textContent = S.name.charAt(0).toUpperCase(); }
    else if (e.target.closest && e.target.closest("#pageSearch")) { // hasil langsung berubah saat mengetik
      var q = parse().q; q.q = e.target.value;
      history.replaceState(null, "", qs(q, {})); lastPath = "cari";
      var res = searchResults(q);
      $("#resCount").textContent = res.length + " novel ditemukan"; $("#results").innerHTML = resultsHtml(res); setupReveal($("#app"), true);
    }
  });

  D.onChange = function () {
    var el = document.activeElement;
    if (!reading && !(el && el.tagName === "INPUT")) render(true, true);
  };
  // sampul yang gagal dimuat diganti sampul bawaan
  document.addEventListener("error", function (e) { var t = e.target; if (t.tagName === "IMG" && t.closest(".cover,.thumb") && t.getAttribute("src") !== D.cover) t.src = D.cover; }, true);
  applyTheme();
  render();
  D.load();
})();
