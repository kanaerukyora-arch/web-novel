# Lexiaa Novel (Vercel)

- `index.html`  : cangkang web lu (style/animasi/tema sama), sekarang ambil data dari `/api/*`
- `api/catalog.js` : daftar + pencarian novel (sitemap Arch + detail per novel)
- `api/novel.js`   : detail novel + daftar bab
- `api/chapter.js` : teks bab (paragraf + ilustrasi)
- `api/img.js`     : proxy cover/ilustrasi (anti hotlink), hanya archtranslation.com/wp-content/uploads
- `api/_lib.js`    : scraper bersama

## Deploy
1. Commit semua isi folder ini ke repo GitHub (root repo).
2. Vercel -> Add New Project -> pilih repo -> Framework "Other" -> Deploy. Tanpa env/key.
3. Buka domain Vercel-nya. Jangan buka index.html langsung dari file (API butuh server).

## Catatan
- Rak, riwayat, rating, komentar tersimpan di browser pengguna (localStorage), bukan server.
- Nomor bab = urutan di sitemap Arch (dibalik jadi urutan baca).
