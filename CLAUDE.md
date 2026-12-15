# CLAUDE.md — Website Company Profile PRAKOVI (Dinamis + Admin Dashboard)

Panduan untuk agent AI (Claude Code di VS Code). Baca file ini **dan** `docs/design-system.md` sebelum menulis atau mengubah kode.

## 0. Urutan Acuan (jika ada konflik)

1. **`docs/design-system.md`** = sumber kebenaran untuk **semua keputusan visual**: warna, tipografi, komponen UI, motif dekoratif, urutan section landing page. Ikuti isinya, kecuali bagian yang dikoreksi di Bagian 4 dokumen ini (kontras warna) dan Bagian 8 (konten tidak boleh dikarang).
2. **CLAUDE.md ini** = sumber kebenaran untuk **arsitektur, tech stack, admin dashboard, keamanan, dan cara kerja agent**.
3. Jika masih ada yang bertentangan atau ambigu, **tanyakan ke pemilik**, jangan menebak.

## 1. Ringkasan Proyek

- **Organisasi:** Perkumpulan Praktisi Komunikasi Visual Indonesia (**PRAKOVI**) — asosiasi profesi bagi praktisi desain komunikasi visual, kreatif, dan industri visual.
- **Produk:** Website company profile **dinamis** dengan dua bagian:
  1. **Situs publik** — landing page + halaman detail (berita, karya, direktori anggota).
  2. **Admin dashboard** (`/admin`) — pengurus mengelola semua konten dan mengunggah file tanpa menyentuh kode.
- **Pengunjung:** praktisi, calon anggota, mitra/sponsor, institusi pendidikan, klien.
- **Bahasa:** Indonesia (formal-hangat). `lang="id"`.

## 2. Tech Stack

| Kebutuhan | Pilihan |
|---|---|
| Framework | **Next.js** (App Router, versi stabil terbaru), React, TypeScript strict |
| Styling | **Tailwind CSS** — token dari `docs/design-system.md` (jika Tailwind v4, tulis token di `@theme` CSS; jika v3, di `tailwind.config`) |
| Animasi | `motion` (Framer Motion) + CSS; GSAP hanya jika benar-benar perlu |
| Database | PostgreSQL + **Prisma** (SQLite boleh untuk development lokal) |
| Auth admin | **Auth.js (NextAuth)** Credentials, password di-hash `argon2`/`bcrypt` |
| Validasi | **Zod** untuk semua input (form publik, admin, API) |
| Form | React Hook Form + Zod resolver |
| Upload | Abstraksi `StorageProvider`: default disk lokal (`/uploads`), bisa diganti S3/Cloudflare R2 tanpa ubah pemanggil |
| Gambar | `next/image` + `sharp` (resize, WebP/AVIF, hapus EXIF saat upload) |
| Editor teks | Tiptap atau Markdown untuk isi berita; sanitasi saat render |
| Ikon | `lucide-react` + ikon vektor geometris kustom untuk 3 pilar |
| Font | `next/font`: **Montserrat** (judul, 700/800) dan **Plus Jakarta Sans** (isi, 400/500/600) sesuai design system |
| Package manager | npm |
| Deploy (rencana) | VPS (Node + PM2/Docker + Nginx) atau Vercel; jangan menambah konfigurasi deploy tanpa diminta |

Jangan menambah dependensi besar tanpa alasan. Jelaskan dulu dan tunggu persetujuan.

## 3. Perintah Penting

```bash
npm install
npm run dev                 # http://localhost:3000
npm run build && npm start  # uji produksi
npm run lint
npx prisma migrate dev      # migrasi database (dev)
npx prisma db seed          # data awal + akun super admin pertama
npx prisma studio
```

Setelah perubahan signifikan, jalankan `npm run lint` dan `npm run build`; jangan menyatakan selesai jika masih error.

## 4. Identitas Visual

### 4.1 Logo
Logo resmi dibuat dengan Gemini oleh pemilik (`assets/logo-prakovi-gemini.jpg`, raster, **jangan ditimpa**). Dari file itu sudah dibuat set vektor SVG di `assets/` (teks sudah berupa outline Montserrat, tanpa latar):

| File | Pemakaian |
|---|---|
| `logo-prakovi-horizontal.svg` | Navbar dan header (latar terang) |
| `logo-prakovi-horizontal-on-dark.svg` | Footer dan bagian gelap (ikon di atas plat putih, teks putih) |
| `logo-prakovi-vertical.svg` | Kartu, sampul, halaman login admin |
| `logo-prakovi-icon.svg` | Ikon saja, ukuran ≥ 48px (avatar, watermark) |
| `favicon.svg` | Favicon (iris/rana kamera, tetap terbaca di 16–32px) |

Salin ke `public/brand/` dan pakai sebagai `<img>`/`next/image` (SVG). Buat juga `favicon.ico`, `apple-touch-icon.png` (180px), dan `og-image.png` (1200×630) dari file-file ini.

Catatan penting:
- SVG ini hasil **auto-trace** dari raster: warna datar (gradasi halus hilang) dan tepinya sedikit tidak sempurna jika diperbesar sangat besar atau dicetak. Cukup untuk web; untuk cetak besar (spanduk, baliho), tetap perlu digambar ulang oleh desainer. Catat di `TODO-KONTEN.md`.
- Versi satu-warna (monokrom) belum ada karena ikonnya terlalu detail; footer memakai plat putih. Jangan membuat versi monokrom dengan filter CSS (hasilnya menjadi blob).
- Jangan ubah proporsi, warna, atau memutar logo. Jangan tampilkan ikon lebih kecil dari 32px (pakai `favicon.svg` untuk ukuran kecil).
- Pertimbangan hukum: logo hasil AI sulit dilindungi hak ciptanya di banyak yurisdiksi; sebelum mendaftarkan merek ke DJKI, rapikan ulang oleh desainer manusia dan cek kemiripan dengan merek lain.

### 4.2 Token, tipografi, komponen
Ikuti **`docs/design-system.md`** sepenuhnya untuk: palet (`prakovi-navy`, `magenta`, `cyan`, `gold`, `canvas`, `surface`, teks, border), skala tipografi, tombol, kartu (aksen garis atas saat hover), **Vector Anchor Frame** pada foto/hero, motif bezier + anchor point, dan gaya "clean canvas" (banyak ruang putih).

### 4.3 Koreksi kontras (WAJIB, mengalahkan design system untuk teks kecil)
Hasil pengukuran rasio kontras terhadap putih/`#FAFAFA`:

| Warna | Rasio | Status untuk teks kecil (<18px) |
|---|---|---|
| `magenta #E63946` | ≈ 4.0–4.2 | **Gagal** WCAG AA (min 4.5) |
| `cyan #2A9D8F` | ≈ 3.2–3.3 | **Gagal** |
| `gold #F4A261` | ≈ 2.0 | **Gagal** |
| `text-muted #64748B` | ≈ 4.6–4.8 | Lolos |
| putih di atas `magenta` (tombol hover) | ≈ 4.2 | **Gagal** untuk teks 14px |

Aturan:
- Warna aksen asli (`magenta`, `cyan`, `gold`) dipakai untuk **elemen non-teks dan teks besar** (≥24px, atau ≥18.66px bold): garis, ikon, badge latar, dekorasi, border atas kartu, blob geometris.
- Untuk **teks kecil berwarna** (eyebrow, link aktif, label kategori), pakai varian gelap: `magenta-text #C62A37` (≈5.5), `cyan-text #1F7A6F` (≈5.2), `gold-text #8A4F12` (≈6.5). Tambahkan sebagai token baru, jangan mengganti token asli.
- Hover tombol primer: ubah latar ke `magenta-text #C62A37` (bukan `#E63946`) agar teks putih tetap terbaca; atau pertahankan `#E63946` hanya jika teks tombol ≥ 18.66px bold.
- Di atas latar navy: cyan (≈4.8) dan gold (≈7.7) aman; magenta (≈3.8) hanya untuk elemen besar/dekoratif.
- Fokus keyboard harus terlihat jelas (outline 2px, kontras ≥ 3:1).

### 4.4 Catatan warna logo vs token
Warna di logo (merah muda-magenta, biru-cyan, kuning-emas) lebih cerah daripada token di design system; token dipakai untuk UI, bukan dicocokkan ulang ke logo. Jika pemilik ingin keduanya identik, minta kode warna resmi dari file vektor logo.

## 5. Situs Publik — Struktur Section

Urutan landing page `/` mengikuti `docs/design-system.md` Bagian 6, dengan tambahan yang diperlukan agar dinamis (ditandai ➕; gaya visualnya mengikuti design system):

1. **Navbar** — sticky, glassmorphism ringan; Tentang Kami, Program & Sertifikasi, Direktori Anggota, Berita & Wawasan, Kontak; CTA "Gabung Anggota".
2. **Hero** — 2 kolom asimetris, eyebrow + headline + sub + 2 CTA; kolase di dalam Vector Anchor Frame.
3. **Key Metrics / Trust Bar** — 4 angka; **semua diisi dari database (admin)**, lihat Bagian 8.
4. **Tentang Kami & Visi Misi** + 3 pilar (Advokasi, Kompetensi, Jejaring).
5. **Program Unggulan** — 3 kolom (data dari admin).
6. ➕ **Galeri Karya Anggota** — masonry + filter kategori + lightbox, dari upload admin.
7. **Struktur Pengurus / Dewan Pakar** — foto grayscale → warna saat hover, dengan bentuk geometris aksen.
8. **Berita & Artikel Terbaru** — 1 featured + 2 pendukung.
9. ➕ **Mitra** — logo mitra.
10. ➕ **FAQ** — `<details>`/accordion aksesibel.
11. **Call to Action penutup** — latar navy + kurva bezier cyan & gold.
12. ➕ **Kontak & Pendaftaran** — formulir tersimpan ke database + notifikasi email ke pengurus.
13. **Footer** — latar `#0D1526`, logo monokrom putih, alamat sekretariat, tautan cepat, media sosial.

Halaman tambahan: `/berita`, `/berita/[slug]`, `/karya`, `/direktori` (Direktori Anggota), `/daftar`, `404` bertema desain.

**Direktori Anggota:** hanya menampilkan anggota yang statusnya diterima **dan memberi persetujuan eksplisit (opt-in)** untuk profilnya ditampilkan; data yang tampil dibatasi (nama, bidang, kota, tautan portofolio). Jangan menampilkan telepon/email tanpa persetujuan terpisah.

## 6. Admin Dashboard (`/admin`)

Terlindungi login; semua rute `/admin/*` dan API admin wajib cek sesi + peran **di server**.

**Peran:** `SUPER_ADMIN` (semua akses + kelola pengguna) dan `EDITOR` (kelola konten).

| Modul | Fungsi |
|---|---|
| Dashboard | Pendaftar baru, pesan belum dibaca, konten terbaru |
| Pengaturan Situs | Nama, tagline, teks hero, kontak, alamat sekretariat, media sosial, SEO default, logo/OG image |
| Statistik (Trust Bar) | Edit angka dan label; boleh disembunyikan per item |
| Tentang | Sejarah, visi, misi, 3 pilar |
| Program & Sertifikasi | CRUD + urutan |
| Galeri Karya | Upload multi-file, judul, perupa, kategori, tahun, alt text wajib, status tayang |
| Berita & Kegiatan | CRUD, rich text, cover upload, slug otomatis, draft/terbit/jadwal, kategori berwarna |
| Pengurus / Dewan Pakar | CRUD, foto, jabatan, warna aksen, urutan |
| Mitra | CRUD, logo upload |
| FAQ | CRUD + urutan |
| Pendaftaran Anggota | Daftar pendaftar, detail, status (baru/diproses/diterima/ditolak), ekspor CSV |
| Direktori Anggota | Kelola profil publik anggota yang opt-in |
| Pesan Kontak | Inbox, tandai dibaca/arsip |
| Media Library | Semua file terunggah, pencarian, hapus (cek masih dipakai atau tidak) |
| Pengguna Admin | (SUPER_ADMIN) tambah/nonaktifkan, ganti peran, reset password |

UX admin: tabel dengan pencarian/paginasi, validasi jelas, pratinjau gambar sebelum upload, konfirmasi hapus, toast, responsif tablet. Gaya admin lebih sederhana dan fungsional, tetap memakai token dan font design system.

## 7. Model Data (acuan awal Prisma)

`User`, `SiteSetting`, `AboutContent`, `Pillar`, `Program`, `Artwork`, `Post`, `PostCategory`, `BoardMember`, `Partner`, `Faq`, `Stat`, `MembershipApplication`, `MemberProfile` (direktori, dengan `publicConsent`), `ContactMessage`, `MediaAsset`.

Aturan: setiap model punya `id`, `createdAt`, `updatedAt`; yang butuh urutan punya `order`; yang bisa tayang punya `status` (`DRAFT` | `PUBLISHED`); `Post` dan `Artwork` punya `slug` unik. Jelaskan setiap perubahan skema saat membuat migrasi.

## 8. Aturan Konten (PENTING)

- **Jangan mengarang fakta.** Pemilik sudah mengonfirmasi bahwa isi contoh di design system benar: `1.500+ Anggota Terdaftar`, `34 Provinsi Jangkauan`, `50+ Mitra Industri & Kampus`, `Sertifikasi Kompetensi BNSP`, program "Uji Kompetensi & Sertifikasi Praktisi DKV", "PRAKOVI Design Conference & Exhibition", dan "Klinik HAKI & Konsultasi Standar Tarif Desain". Boleh dipakai sebagai **data awal (seed)**, tetapi tetap disimpan di database dan diubah lewat admin, bukan hardcode.
- Data lain yang **belum** ada tidak boleh dikarang; pakai placeholder jelas (mis. `[ISI: tahun berdiri]`) dan catat di `TODO-KONTEN.md`: tahun berdiri, nomor akta/SK Kemenkumham, nama pengurus dan dewan pakar, nama mitra, alamat sekretariat, kontak, isi artikel, serta detail sertifikasi BNSP (nama skema/LSP). Sarankan pemilik menyimpan dokumen pendukung klaim (SK, MoU mitra, lisensi/kerja sama sertifikasi) karena klaim publik harus dapat dipertanggungjawabkan.
- Semua angka Trust Bar dan daftar program dibaca dari database; **tidak ada hardcode di komponen**.
- Gunakan Bahasa Indonesia yang ramah; hindari klaim berlebihan ("terbaik", "nomor satu").
- Jangan memakai foto/logo pihak lain tanpa izin; pakai placeholder atau ilustrasi geometris buatan sendiri.

## 9. Struktur Folder

```
prakovi/
├─ CLAUDE.md
├─ TODO-KONTEN.md
├─ .env.example
├─ docs/design-system.md        # sumber kebenaran visual
├─ assets/                      # logo-prakovi-gemini.jpg (asli) + set SVG (lihat 4.1)
├─ prisma/ (schema.prisma, seed.ts)
├─ public/brand/                # turunan logo, favicon, og-image
├─ uploads/                     # file unggahan (di-.gitignore)
└─ src/
   ├─ app/
   │  ├─ (site)/                # halaman publik
   │  ├─ admin/                 # dashboard
   │  └─ api/                   # upload, form publik, auth
   ├─ components/
   │  ├─ site/                  # Hero, AnchorFrame, MetricsBar, Gallery, ...
   │  ├─ admin/                 # tabel, form, uploader
   │  └─ ui/                    # Button, Card, Input, Modal, Toast
   ├─ lib/                      # prisma, auth, storage, validators, utils
   ├─ server/                   # server actions & query per modul
   └─ styles/
```

Pisahkan akses data (`src/server`) dari tampilan. Server Components untuk membaca data; Client Components hanya untuk interaksi.

## 10. Keamanan (WAJIB)

- Hash password `argon2`/`bcrypt`; rate limit login; cookie sesi `httpOnly`, `secure`, `sameSite`.
- Otorisasi di **setiap** server action dan route handler admin; jangan percaya data dari klien.
- Validasi semua input dengan Zod di server; query Prisma terparameter, tanpa SQL mentah dari input.
- **Upload:** whitelist tipe (JPEG, PNG, WebP; SVG hanya dari admin dan disanitasi; PDF bila perlu), cek MIME **dan** ekstensi, batas ukuran (mis. 10 MB), nama file diacak (UUID), file unggahan tidak pernah dieksekusi, hapus EXIF, proses via `sharp`.
- Sanitasi HTML rich text saat render (XSS).
- Form publik: honeypot + rate limit per IP; jangan membocorkan detail error internal.
- Header keamanan (CSP, `X-Content-Type-Options`, `Referrer-Policy`) via `next.config`/middleware.
- Rahasia hanya di `.env` (masuk `.gitignore`); sediakan `.env.example`.
- Akun super admin pertama dibuat lewat seed dengan kata sandi dari env, wajib diganti saat login pertama.
- Data pribadi pendaftar dan anggota diperlakukan sebagai data pribadi (UU PDP): tampil hanya di admin kecuali ada persetujuan, sediakan halaman Kebijakan Privasi dan pernyataan persetujuan pada formulir.

## 11. Aksesibilitas, SEO, Performa

- HTML semantik, satu `h1` per halaman, `alt` bermakna (wajib diisi di admin), fokus keyboard terlihat, lightbox bisa ditutup dengan Esc dan fokus terkunci, kontras sesuai Bagian 4.3.
- Hormati `prefers-reduced-motion`: semua animasi punya versi tanpa gerak. Animasi 200–600ms, tidak boleh menyebabkan layout shift.
- SEO: `generateMetadata` per halaman, Open Graph/Twitter Card, `sitemap.ts`, `robots.ts`, JSON-LD `Organization` dan `Article`.
- Performa: `next/image` dengan ukuran tepat, `priority` hanya untuk hero, lazy load galeri, ISR/`revalidate` + `revalidatePath` setelah admin menyimpan, target Lighthouse ≥ 90.

## 12. Standar Kode

- TypeScript `strict`; hindari `any`. Komponen PascalCase, file utilitas kebab-case.
- Komentar singkat Bahasa Indonesia untuk logika yang tidak jelas; identifier dalam Bahasa Inggris.
- Warna/ukuran lewat token Tailwind, bukan nilai acak. Mobile-first; uji di 360px, 768px, 1280px.
- Prettier + ESLint; jangan mengubah gaya kode yang tidak terkait tugas.
- Pesan error ramah untuk pengguna; detail hanya di log server.

## 13. Cara Kerja Agent

1. Untuk tugas besar, **ajukan rencana singkat dulu**, lalu kerjakan per fase/modul agar mudah ditinjau.
2. Kerjakan satu hal pada satu waktu; jangan merombak file yang tidak terkait.
3. Perubahan skema database: buat migrasi, jelaskan dampaknya, jangan menghapus data tanpa konfirmasi.
4. Setelah selesai: jalankan lint + build, ringkas file yang berubah dan apa yang perlu dicek pemilik. Untuk perubahan visual, jalankan dev server dan periksa tampilan di lebar mobile dan desktop.
5. Jangan menjalankan perintah destruktif (`rm -rf`, `git reset --hard`, `git push --force`, `prisma migrate reset`) tanpa konfirmasi.
6. Jika instruksi ambigu atau data belum ada, **tanyakan atau pakai placeholder**.
7. Commit kecil dengan pesan jelas (mis. `feat(admin): modul galeri karya`), hanya jika diminta.

## 14. Fase Pengerjaan yang Disarankan

1. **Fondasi:** Next.js + TS + Tailwind, token dan font dari design system (termasuk token teks-gelap Bagian 4.3), logo SVG dari `assets/` ke `public/brand/`, Prisma + database, `.env.example`.
2. **Auth & kerangka admin:** login, proteksi rute, layout dashboard, manajemen pengguna.
3. **Storage & Media Library:** `StorageProvider`, upload aman, komponen uploader.
4. **Komponen UI dasar:** Button, Card (aksen atas saat hover), AnchorFrame, Badge, Input.
5. **Modul konten admin:** Pengaturan Situs → Statistik → Tentang/Pilar → Program → Galeri → Berita → Pengurus → Mitra → FAQ.
6. **Situs publik:** Navbar, Hero, Trust Bar, lalu section lain membaca data dari database.
7. **Galeri, berita, direktori:** masonry/lightbox, halaman detail, direktori opt-in.
8. **Formulir publik:** pendaftaran & kontak → database + email, inbox di admin.
9. **Polesan:** animasi, aksesibilitas, SEO, performa, keamanan, uji responsif.
10. **Deploy:** panduan VPS/Docker bila diminta.

## 15. Prompt Awal yang Bisa Dipakai

> Baca CLAUDE.md dan docs/design-system.md. Kerjakan Fase 1: inisialisasi Next.js (App Router, TypeScript, Tailwind), terapkan token warna, font Montserrat dan Plus Jakarta Sans dari design system (plus token teks-gelap di Bagian 4.3 CLAUDE.md), salin set logo SVG dari assets/ ke public/brand/ (buat favicon.ico, apple-touch-icon, og-image dari file tersebut), siapkan Prisma dengan PostgreSQL dan .env.example. Jalankan lint dan build, lalu ringkas hasilnya sebelum lanjut ke Fase 2.
