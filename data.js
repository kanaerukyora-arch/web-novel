/* ===== Lexiaa Novel — DATA dari archtranslation.com (lewat /api/arch) ===== */
(function(){
"use strict";
const ARCH="https://archtranslation.com",PROXY_DEFAULT="",CKEY="lexiaa-arch-cache";
let NOVELS=[];
const S={proxy:"",cache:{}};
try{S.cache=JSON.parse(localStorage.getItem(CKEY)||"{}")}catch(e){}
let saveT;const saveSoon=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(CKEY,JSON.stringify(S.cache))}catch(e){}},400)};
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const hue=id=>{const h=hash(id);return[`hsl(${h%360} 52% 34%)`,`hsl(${(h>>>9)%360} 48% 22%)`]};
const pretty=s=>String(s).split("-").filter(Boolean).map(w=>w[0].toUpperCase()+w.slice(1)).join(" ");
const CACHE_FIELDS=["id","title","author","genre","rating","views","ch","status","country","type","img","days","c","latest"];
const guessCover=id=>`${ARCH}/wp-content/uploads/covers/cover_${id}-768x960.webp`;
function remember(o){
  if(o.demo)return;
  S.cache[o.id]=Object.fromEntries(CACHE_FIELDS.filter(k=>o[k]!==undefined).map(k=>[k,o[k]]));
  const ks=Object.keys(S.cache);if(ks.length>3000)ks.slice(0,ks.length-3000).forEach(k=>delete S.cache[k]);
  saveSoon();
}
function upsert(n){
  let o=NOVELS.find(x=>x.id===n.id);
  if(!o){o={c:hue(n.id),genre:[],rating:0,views:0,ch:0,days:99,status:"Berjalan",author:"",syn:"",img:"",latest:""};NOVELS.push(o)}
  for(const k in n){const v=n[k];if(v===undefined||v===null||v===""||(Array.isArray(v)&&!v.length)||(typeof v==="number"&&!v&&k!=="days"))continue;
    if(k==="title"&&o.tH&&!n.tH)continue; // judul dari <h3> kartu lebih bersih daripada atribut title bagian "Top Novel"
    o[k]=v}
  if(!o.img)o.img=guessCover(o.id);
  remember(o);return o;
}
const byId=id=>{id=String(id);let n=NOVELS.find(x=>x.id===id);if(n)return n;const c=S.cache[id];if(!c)return null;n={syn:"",genre:[],author:"",img:"",...c,c:c.c||hue(id)};NOVELS.push(n);return n};
/* ---------- SUMBER: archtranslation.com (lewat proxy) ---------- */
/* Alamat proxy: isian Pengaturan > PROXY_DEFAULT > /api/arch di domain yang sama (Vercel), yang dideteksi otomatis saat halaman dibuka. */
let AUTO=false;
const proxy=()=>(S.proxy||PROXY_DEFAULT||(AUTO?"/api/arch":"")).trim().replace(/\/+$/,"");
const live=()=>!!proxy();
const purl=(op,params={},base=proxy())=>{const u=new URL(base,location.href);u.searchParams.set("op",op);for(const k in params)u.searchParams.set(k,params[k]);return u.toString()};
const MEMO=new Map();
async function pget(path,ttl=600000){
  const m=MEMO.get(path);if(m&&Date.now()-m.t<ttl)return m.v;
  const b=proxy();if(!b)throw new Error("Alamat proxy belum diisi (Pengaturan → Sumber data).");
  let r;try{r=await fetch(purl("page",{u:ARCH+path}))}catch(e){throw new Error("Proxy tidak terjangkau. Periksa alamatnya di Pengaturan.")}
  if(!r.ok)throw new Error("Situs sumber menjawab kode "+r.status+(r.status===403?" (Arch menolak server proxy; coba proxy Cloudflare)":"")+".");
  const v=await r.text();MEMO.set(path,{t:Date.now(),v});if(MEMO.size>14)MEMO.delete(MEMO.keys().next().value);return v;
}
async function pjson(op,params){
  const b=proxy();if(!b)throw new Error("Alamat proxy belum diisi (Pengaturan → Sumber data).");
  let r;try{r=await fetch(purl(op,params))}catch(e){throw new Error("Proxy tidak terjangkau. Periksa alamatnya di Pengaturan.")}
  if(!r.ok)throw new Error("Proxy menjawab kode "+r.status+".");
  return r.json();
}
const dom=h=>new DOMParser().parseFromString(h,"text/html");

const GWORDS=["action","adventure","comedy","drama","fantasy","harem","romance","yuri","game world","academy","horror","mystery","school life","slice of life","sci-fi","supernatural","tragedy","isekai","seinen","shounen","shoujo ai","shoujo","martial arts","xianxia","xuanhuan","wuxia","psychological","ecchi","mature","historical","reincarnation","yandere","light novel","school","time travel","gaming","magic","military","urban fantasy","villainess","medieval","apocalypse","cohabitation","childhood friend","pure love","gyaru","strategy","system"].sort((a,b)=>b.length-a.length);
const cap=s=>s.replace(/\b\w/g,c=>c.toUpperCase());
function genresOf(line){let r=line.toLowerCase().replace(/\+\d+/g,""),f=[];for(const g of GWORDS)if(r.includes(g)){f.push(cap(g));r=r.split(g).join("")}return f.length&&!r.trim()?f:null}
const BADGE=/^(JP|KR|CN|EN|ID|LN|WN|ORI|MTL|MTLE|HTL|AI Cover|AI Assist|Ongoing|Completed|Hiatus|Drop|Dropped|Tamat)$/i;
const REL=/(\d+)\s*(detik|menit|mnt|jam|hari|minggu|mgg|bulan|bln|tahun|thn|d|j|h)\s*(?:yang\s*)?lalu/i;
const CHL=/^(v\d+\s*)?(ch|bab|epi|ex|ss|kp|vol|chapter)\b.*/i;
function daysOf(s){const m=REL.exec(s||"");if(!m)return 99;const n=+m[1],u=m[2].toLowerCase();return /^(detik|menit|mnt|jam|j)$/.test(u)?0:/^(hari|d|h)$/.test(u)?n:/^(minggu|mgg)$/.test(u)?n*7:/^(bulan|bln)$/.test(u)?n*30:n*365}
function viewsOf(s){const m=/([\d.,]+)\s*([kKmM]?)/.exec(s||"");if(!m)return 0;if(m[2]){const x=parseFloat(m[1].replace(/,/g,"."));return Math.round(x*(/m/i.test(m[2])?1e6:1e3))}return +m[1].replace(/[.,]/g,"")||0}
function textLines(el){const out=[];const walk=n=>{if(n.nodeType===3){const t=n.textContent.replace(/\s+/g," ").trim();if(t)out.push(t)}else if(n.nodeType===1&&!/^(SCRIPT|STYLE|SVG|NOSCRIPT)$/i.test(n.tagName)){for(const c of n.childNodes)walk(c)}};walk(el);return out}

/** Satu kartu novel (anchor /novel/slug + teks di sekitarnya) -> objek novel */
function cardNovel(o){
  const L=o.lines;
  const plain=l=>!BADGE.test(l)&&!/^[\d.,]+\s*[kKmM]?$/.test(l)&&!CHL.test(l)&&!/^\d+\s*\/\s*\d+$/.test(l)&&!/^\+\d+$/.test(l)&&!/views/i.test(l)&&!REL.test(l)&&!genresOf(l);
  const title=[o.title,o.alt&&!/^Latar Belakang/i.test(o.alt)?o.alt:"",(o.aria||"").replace(/^Buka novel\s*/i,"")].map(s=>(s||"").replace(/\s+/g," ").trim()).find(s=>s.length>2)||L.filter(plain).sort((a,b)=>b.length-a.length)[0]||pretty(o.slug);
  const badges=L.filter(l=>BADGE.test(l));
  const country=(badges.find(b=>/^(JP|KR|CN|EN|ID)$/i.test(b))||"").toUpperCase();
  const type=(badges.find(b=>/^(LN|WN)$/i.test(b))||"").toUpperCase();
  const st=badges.find(b=>/^(Ongoing|Completed|Hiatus|Drop|Dropped|Tamat)$/i.test(b))||"";
  const chLine=L.find(l=>CHL.test(l)&&l.length<24)||"";
  const rel=L.map(l=>REL.exec(l)).find(Boolean);
  return{id:o.slug,title,
    author:L.find(l=>l!==title&&plain(l)&&l.length>1&&l.length<=60)||"",
    genre:[...new Set(L.flatMap(l=>genresOf(l)||[]))].slice(0,4),
    rating:parseFloat(L.find(l=>/^\d\.\d$/.test(l))||"0")||0,
    views:viewsOf(L.find(l=>/views/i.test(l))),
    ch:(chLine.match(/\d+/g)||[]).map(Number).pop()||0,
    status:/^(Completed|Tamat)$/i.test(st)?"Tamat":"Berjalan",country,type,
    days:rel?daysOf(rel[0]):99,img:o.img||"",
    latest:chLine?chLine+(rel?" · "+rel[0]:""):"",tH:!!(o.title||"").trim()};
}
/** Semua kartu novel di sebuah halaman Arch, lengkap dengan nama bagian (h2) tempatnya berada */
function extractCards(d){
  const heads=[...d.querySelectorAll("h2,h3")].filter(h=>h.tagName==="H2"||/^\s*top novel/i.test(h.textContent));
  const secOf=a=>{let s="";for(const h of heads){if(h.compareDocumentPosition(a)&4)s=h.textContent.replace(/\s+/g," ").trim();else break}return s};
  const slugOf=a=>{try{const p=new URL(a.getAttribute("href"),ARCH).pathname.split("/").filter(Boolean);return p.length===2&&p[0]==="novel"?p[1]:""}catch(e){return""}};
  const nslug=el=>{const m=new Set();el.querySelectorAll('a[href*="/novel/"]').forEach(a=>{const s=slugOf(a);if(s)m.add(s)});return m.size};
  const seen=new Set(),out=[];
  d.querySelectorAll('a[href*="/novel/"]').forEach(a=>{
    const slug=slugOf(a);if(!slug)return;
    const sec=secOf(a),key=sec+"|"+slug;if(seen.has(key))return;seen.add(key);
    let el=a;for(let i=0;i<6;i++){const p=el.parentElement;if(!p||p===d.body||p.querySelector("h2")||nslug(p)>1)break;el=p}
    const im=el.querySelector("img");let img="";
    if(im){const s=im.getAttribute("src")||im.getAttribute("data-src")||"";if(s&&!/^data:/.test(s)){try{img=new URL(s,ARCH).href}catch(e){}}}
    const h=el.querySelector("h3");
    out.push({sec,...cardNovel({slug,title:h?h.textContent:"",alt:im?im.getAttribute("alt"):"",aria:a.getAttribute("title")||"",lines:textLines(el),img})});
  });
  return out;
}

/* Beranda: Top Spotlight, Rilisan Terbaru, Top Japan LN, Korea/Cina/Inggris, Lokal, Top Novel */
let HOME=null;
async function loadHome(){
  const H={hero:[],latest:[],jp:[],intl:[],id:[],pop:[]};
  for(const {sec,...n} of extractCards(dom(await pget("/")))){
    const s=sec.toLowerCase();
    const k=!s?"hero":s.includes("rilisan")?"latest":s.includes("top japan")?"jp":s.includes("korean")?"intl":s.includes("lokal")?"id":s.startsWith("top novel")?"pop":"";
    if(!k)continue;const o=upsert(n);if(!H[k].includes(o))H[k].push(o);
  }
  if(!H.latest.length&&!H.jp.length&&!H.intl.length)throw new Error("Beranda Arch terbaca kosong (struktur halaman berubah?).");
  HOME=H;
}
/* Katalog: /browse bawaan + tiap negara (halaman pertama masing-masing) */
async function loadCatalog(){
  const rs=await Promise.allSettled(["/browse","/browse?country=JP","/browse?country=KR","/browse?country=CN","/browse?country=EN","/browse?country=ID"].map(p=>pget(p)));
  let ok=0;for(const r of rs)if(r.status==="fulfilled"){ok++;extractCards(dom(r.value)).forEach(({sec,...n})=>upsert(n))}
  if(!ok)throw new Error("Katalog Arch tidak bisa dimuat.");
}
let SLUGS=null;
async function loadSlugs(){if(SLUGS)return SLUGS;try{SLUGS=await pjson("novels")}catch(e){SLUGS=[]}return SLUGS}

/* Detail novel: judul, penulis, genre, sinopsis, status, jumlah bab per volume */
async function loadDetail(slug){
  const d=dom(await pget("/novel/"+slug,900000));
  const lab=l=>{for(const e of d.querySelectorAll("*")){const own=[...e.childNodes].filter(c=>c.nodeType===3).map(c=>c.textContent).join("").trim();if(own.toLowerCase()===l){const t=(e.parentElement?e.parentElement.textContent:"").replace(/\s+/g," ").trim();return t.replace(new RegExp("^"+l+"\\s*","i"),"").trim()}}return""};
  const h1=d.querySelector("h1"),og=d.querySelector('meta[property="og:image"]');
  const syn=[];let started=false;
  for(const e of d.querySelectorAll("h1,h2,p")){
    if(e.tagName==="H1"){started=true;continue}if(!started)continue;
    if(e.tagName==="H2"&&/daftar/i.test(e.textContent))break;if(e.tagName!=="P")continue;
    const t=e.textContent.replace(/\s+/g," ").trim();if(t.length<25||/baca tanpa iklan/i.test(t)||/^iklan/i.test(t))continue;syn.push(t);
  }
  let genre=[];if(h1){let box=h1;for(let i=0;i<4&&box.parentElement;i++)box=box.parentElement;genre=[...new Set(textLines(box).flatMap(l=>genresOf(l)||[]))].slice(0,6)}
  let total=0;
  d.querySelectorAll("h3").forEach(h=>{if(/^\s*(volume|vol|arc|season|part|jilid|book)/i.test(h.textContent)){const around=(h.parentElement?h.parentElement.textContent:"").replace(h.textContent,"");const m=/(\d+)\s*Bab/i.exec(around);if(m)total+=+m[1]}});
  const ty=lab("type"),st=lab("status");
  let country="";if(h1){let box=h1;for(let i=0;i<3&&box.parentElement;i++)box=box.parentElement;country=textLines(box).find(l=>/^(JP|KR|CN|EN|ID)$/.test(l))||""}
  if(!country){const c=(lab("country")||lab("negara")||"").toLowerCase();country=/^(jp|jepang|japan)/.test(c)?"JP":/^(kr|korea)/.test(c)?"KR":/^(cn|china|cina)/.test(c)?"CN":/^(en|inggris|english)/.test(c)?"EN":/^(id|indonesia|lokal)/.test(c)?"ID":""}
  return upsert({id:slug,country,title:h1?h1.textContent.replace(/\s+/g," ").trim():"",author:lab("author"),genre,syn:syn.join("\n\n"),
    status:st?(/(tamat|complete)/i.test(st)?"Tamat":"Berjalan"):undefined,type:/light/i.test(ty)?"LN":/web/i.test(ty)?"WN":undefined,
    img:og&&/^http/.test(og.getAttribute("content")||"")?og.getAttribute("content"):"",ch:total||undefined});
}
/* Daftar bab: dibuat Worker dari sitemap (halaman novel memuatnya lewat API tertutup) */
const CHS=new Map();
// urutan: volume, lalu prolog, bab 1, 2, 3..., terakhir epilog/ekstra
function sortCh(rows){
  const vol=r=>parseFloat(r.v)||+((String(r.s).match(/(?:^|-)vol(?:ume)?-?(\d+)/i)||[])[1]||0);
  const num=r=>{const t=(r.s+" "+(r.t||"")).toLowerCase();
    if(/prolog|ilustrasi|illustration/.test(t))return -1;
    if(/epilog|extra|ekstra|afterword|penutup|bonus|side.?stor/.test(t))return 1e9;
    const n=parseFloat(r.n);if(!isNaN(n))return n;
    const m=String(r.s).match(/(?:bab|chapter|ch)-?(\d+(?:[-.]\d+)?)/i);return m?parseFloat(m[1].replace("-",".")):1e8};
  return rows.slice().sort((a,b)=>vol(a)-vol(b)||num(a)-num(b)||String(a.s).localeCompare(String(b.s),undefined,{numeric:true}));
}
async function loadChapters(slug){
  let rows=CHS.get(slug);
  if(!rows){try{const t=sessionStorage.getItem("lxch4:"+slug);if(t)rows=JSON.parse(t)}catch(e){}}
  if(!rows){
    // "v=2" melewati cache CDN lama yang masih berisi daftar versi sitemap
    const j=await pjson("chapters",{slug,v:"4"});
    rows=(j.chapters||[]).map(c=>({s:c.s,n:c.n,v:c.v,t:c.t,label:c.label}));
    // dari halaman Arch: urutan situs dipakai apa adanya; hanya cadangan sitemap yang perlu diurutkan sendiri
    if(j.source!=="page")rows=sortCh(rows);
    try{sessionStorage.setItem("lxch4:"+slug,JSON.stringify(rows))}catch(e){}
  }
  CHS.set(slug,rows);
  const o=NOVELS.find(x=>x.id===slug);if(o&&rows.length){o.ch=rows.length;remember(o)}
}
const chLabel=r=>r.label?r.label:r.n!=null?"Bab "+r.n+(r.t?": "+pretty(r.t):""):pretty(r.t||r.s);
/* Isi bab */
const RD=new Map();
const JUNK=/(^iklan\b|baca tanpa iklan|diterjemahkan resmi|hanya baca di portal|archtranslation\.com|menit baca|^bagaimana perasaanmu|^hak cipta karya asli|suka\(\d+\))/i;
/** Gambar isi bab: dari tag <img> di data halaman; khusus ilustrasi juga dari daftar alamat unggahan. */
function contentImages(html,isIll){
  let f="";for(const m of html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\[\s\S])*")\]\)/g)){try{f+=JSON.parse(m[1])}catch(e){}}
  const t=f.replace(/\\u003c/gi,"<").replace(/\\u003e/gi,">").replace(/\\u0026/gi,"&").replace(/\\"/g,'"').replace(/\\\//g,"/");
  const bad=/avatar|logo|icon|sticker|emoji|\/covers?\/|cover[_-]|badge|banner|profile|\.svg/i,out=[];
  const add=u=>{u=u.replace(/&amp;/g,"&");if(!u||/^data:/.test(u)||bad.test(u))return;try{const a=new URL(u,ARCH).href;if(!out.includes(a))out.push(a)}catch(e){}};
  for(const m of t.matchAll(/<img\b[^>]*?\s(?:data-src|src)\s*=\s*["']([^"']+)["']/gi))add(m[1]);
  if(!out.length&&isIll)for(const m of t.matchAll(/https?:\/\/[^"'\s\\()<>]+\/wp-content\/uploads\/[^"'\s\\()<>]+\.(?:jpe?g|png|webp|gif)/gi))add(m[0]);
  return out;
}
async function loadRead(slug,cs){
  const key=slug+"/"+cs;
  const raw=await pget("/novel/"+slug+"/chapter/"+cs,3600000),d=dom(raw);
  const h1=d.querySelector("h1"),title=h1?h1.textContent.replace(/\s+/g," ").trim():"";
  const link=re=>{const a=[...d.querySelectorAll('a[href*="/chapter/"]')].find(a=>re.test(a.textContent));if(!a)return"";try{const p=new URL(a.getAttribute("href"),ARCH).pathname.split("/").filter(Boolean);return p[p.length-1]||""}catch(e){return""}};
  const prev=link(/sebelumnya/i),next=link(/(selanjutnya|berikutnya)/i);
  d.querySelectorAll("script,style,noscript,svg,button,form,iframe,nav").forEach(e=>e.remove());
  let root=null,best=0;
  d.querySelectorAll("div,article,section,main").forEach(e=>{const c=[...e.children].filter(x=>x.tagName==="P").length;if(c>best){best=c;root=e}});
  const ps=[];
  const add=raw=>{const t=raw.split("u25c7").join("◇").replace(/\u00a0/g," ").replace(/\s+/g," ").trim();if(!t||JUNK.test(t))return;ps.push(/^(?:\s|◇|◆|\*|✦)+$/.test(t)?"◇ ◇ ◇":t)};
  const addImg=im=>{const s=im.getAttribute("src")||im.getAttribute("data-src")||"";if(!s||/^data:/.test(s)||/avatar|\/icons\//i.test(s))return;try{ps.push({img:new URL(s,ARCH).href})}catch(e){}};
  const from=el=>{const t=el.tagName;if(/^(P|BLOCKQUOTE|H2|H3|H4|LI)$/.test(t)){el.querySelectorAll("img").forEach(addImg);add(el.textContent)}else if(t==="IMG")addImg(el);else{const p=el.querySelectorAll("p");if(p.length)p.forEach(from);else{el.querySelectorAll("img").forEach(addImg);add(el.textContent)}}};
  if(root&&best>=3)[...root.children].forEach(from);
  const sub=title.includes(":")?title.split(":").slice(1).join(":").trim():"";
  if(sub&&typeof ps[0]==="string"&&ps[0].toLowerCase()===sub.toLowerCase())ps.shift();
  // bab ilustrasi: isinya gambar saja, sering hanya ada di data halaman (bukan di HTML yang tampil)
  let out=ps;
  const textN=ps.filter(p=>typeof p==="string").length,isIll=/illus|ilustrasi/i.test(cs+" "+title);
  if(isIll||textN<2){
    const imgs=contentImages(raw,isIll);
    if(textN<2&&(imgs.length||ps.some(p=>p.img)))out=ps.filter(p=>p.img);
    const have=new Set(out.filter(p=>p.img).map(p=>p.img));
    imgs.forEach(u=>{if(!have.has(u)){have.add(u);out.push({img:u})}});
  }
  if(!out.some(p=>p.img)&&textN<2)throw new Error(/premium/i.test(d.body?d.body.textContent:"")?"Bab ini khusus Premium di Arch.":"Isi bab tidak terbaca dari halaman ini.");
  RD.set(key,{title,ps:out.slice(0,3000),prev,next});if(RD.size>12)RD.delete(RD.keys().next().value);
}


AUTO=true;
const ui=o=>({id:o.id,title:o.title||pretty(o.id),author:o.author||"",lang:(o.country||"").toLowerCase(),genres:o.genre||[],rating:o.rating||0,views:o.views||0,chapters:o.ch||0,status:o.status||"",updated:(o.days==null?99:o.days)*24,cover:o.img||guessCover(o.id),synopsis:o.syn||""});
// semua halaman /browse untuk tiap negara, sampai tidak ada judul baru
async function loadAllPages(publish){
  const sigs=new Set();
  for(const cc of ["JP","KR","CN","EN","ID"]){
    const seen=new Set();
    for(let page=1;page<=60;page++){
      let cards;
      try{cards=extractCards(dom(await pget("/browse?country="+cc+(page>1?"&page="+page:""))))}catch(e){break}
      const fresh=cards.filter(c=>!seen.has(c.id));
      if(!fresh.length)break;
      // kalau isinya sama persis dengan negara lain, filter diabaikan server: jangan tebak negaranya
      const sig=fresh.map(c=>c.id).sort().join(),ignored=page===1&&sigs.has(sig);
      if(page===1)sigs.add(sig);
      fresh.forEach(({sec,...n})=>{seen.add(n.id);if(!n.country&&!ignored)n.country=cc;upsert(n)});
      if(ignored)break;
    }
    publish();
  }
}
// novel di sitemap yang belum punya data negara: cek halamannya satu per satu
async function fillMissing(slugs,publish){
  const todo=slugs.map(x=>x.s).filter(s=>{const n=byId(s);return !n||!n.country});
  let i=0,done=0;
  const worker=async()=>{while(i<todo.length){const s=todo[i++];try{await loadDetail(s)}catch(e){}if(++done%40===0)publish()}};
  await Promise.all([worker(),worker(),worker(),worker()]);
  publish();
}
// simpan daftar novel terakhir, supaya saat refresh halaman langsung terisi
const SAVE="lxnovels1";
try{JSON.parse(localStorage.getItem(SAVE)||"[]").forEach(n=>NOVELS.some(x=>x.id===n.id)||NOVELS.push(n))}catch(e){}
const persist=()=>{try{localStorage.setItem(SAVE,JSON.stringify(NOVELS.filter(n=>n.title).map(({syn,...n})=>({...n,syn:""}))))}catch(e){}};
const L=window.LEXIAA={
  app:{name:"Lexiaa Novel",version:"2.0",developer:"EX Lexiaa"},
  cover:"img/cover.jpg",developerPhoto:"img/developer.jpg",
  socials: [
    // Ganti dengan akun kamu
    { name: "Instagram", handle: "@fathanmufadhil1", url: "https://instagram.com/", icon: "instagram" }
  ],

  langs: [
    { id: "jp", name: "Jepang" },
    { id: "cn", name: "China" },
    { id: "kr", name: "Korea" },
    { id: "en", name: "Inggris" },
    { id: "id", name: "Lokal" }
  ],

  langs:[{id:"jp",name:"Jepang"},{id:"cn",name:"China"},{id:"kr",name:"Korea"},{id:"en",name:"Inggris"},{id:"id",name:"Lokal"}],
  novels:NOVELS.filter(n=>n.title).map(ui),featured:null,slugs:[],error:"",pretty,
  onChange:function(){},
  publish(){L.novels=NOVELS.filter(n=>n.title).map(ui);L.featured=HOME&&HOME.hero[0]?ui(HOME.hero[0]):null;persist();L.onChange()},
  async load(){
    L.error="";
    const fail=e=>{L.error=e.message||String(e)};
    await loadHome().then(L.publish,fail);
    await loadCatalog().then(()=>{L.error="";L.publish()},e=>{if(!L.novels.length)fail(e);L.onChange()});
    await loadAllPages(L.publish);
    L.slugs=await loadSlugs();
    if(L.featured)loadDetail(L.featured.id).then(L.publish,()=>{});
    await fillMissing(L.slugs,L.publish);
  },
  get(id){return ui(byId(id)||{id})},
  guess(s){return ui({id:s,c:hue(s)})},
  detail:id=>loadDetail(id),
  chapterList:id=>CHS.get(id),
  loadChapters:id=>loadChapters(id),
  chapterLabel:r=>chLabel(r),
  async getChapter(id,cs){if(!RD.has(id+"/"+cs))await loadRead(id,cs);return RD.get(id+"/"+cs)}
};
})();
