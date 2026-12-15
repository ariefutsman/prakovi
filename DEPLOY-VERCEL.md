# Panduan Deploy PRAKOVI ke Vercel

Panduan ini untuk orang yang memasang situs PRAKOVI di Vercel. Hampir semua langkah dilakukan lewat browser (github.com dan vercel.com). Hanya langkah 1 yang memakai terminal di komputer tempat kode berada.

(Panduan untuk server sendiri/VPS ada di `DEPLOY.md`. Kode yang sama mendukung keduanya.)

## Gambaran umum

| Bagian | Layanan | Catatan |
|---|---|---|
| Situs + admin | **Vercel** | Region fungsi: Singapura (`sin1`, diatur di `vercel.json`) |
| Database | **Neon** PostgreSQL, dibuat dari dashboard Vercel | Pilih region Singapura |
| File unggahan admin | **Vercel Blob**, store dengan akses **Private** | File hanya bisa dibuka lewat situs (`/media/...`), tidak langsung dari domain Blob |

Yang berjalan otomatis di setiap deploy (`npm run build:vercel`):

1. migrasi database (tabel baru, jika ada);
2. seed data awal; aman diulang karena hanya membuat data yang belum ada, dan isi yang sudah diubah lewat admin tidak ditimpa;
3. build situs.

Batasan di Vercel yang perlu diketahui pengurus:

- **Upload maksimal 4 MB per file** (batas request Vercel 4,5 MB). Foto yang lebih besar perlu dikecilkan dulu. Di admin, batas ini ditampilkan dan dicek sebelum upload.
- **Paket gratis (Hobby) Vercel hanya untuk penggunaan pribadi non-komersial.** Untuk situs resmi organisasi, baca ketentuan Vercel dan pertimbangkan paket Pro. Neon dan Blob juga punya kuota gratis; pantau pemakaiannya di dashboard.

## 1. Unggah kode ke GitHub

Repo git lokal sudah disiapkan di folder `prakovi`, dan sudah ada commit pertama di cabang `main`.

1. Di github.com, buat repositori baru, **Private**, tanpa README/.gitignore/license. Misalnya namanya `prakovi`.
2. Di terminal, dari folder proyek:

```bash
cd /Users/apple/Documents/prakovi
git remote add origin https://github.com/<akun-atau-organisasi>/prakovi.git
git push -u origin main
```

File `.env`, folder `uploads/`, dan `node_modules/` tidak ikut terunggah (sudah diatur di `.gitignore`).

## 2. Buat project di Vercel

1. Login ke vercel.com, pilih **Add New… → Project**, lalu **Import** repositori `prakovi` dari GitHub.
2. Framework terdeteksi otomatis sebagai Next.js. Jangan ubah Build Command (sudah diatur di `vercel.json`).
3. Buka bagian **Environment Variables** dan isi:

| Nama | Nilai |
|---|---|
| `AUTH_SECRET` | String acak panjang. Buat di terminal: `openssl rand -base64 32` |
| `SEED_ADMIN_EMAIL` | Email super admin pertama |
| `SEED_ADMIN_PASSWORD` | Kata sandi sementara, minimal 12 karakter (wajib diganti saat login pertama) |

4. Klik **Deploy**. **Deploy pertama ini akan gagal** karena database belum ada. Itu normal; lanjutkan ke langkah 3.

## 3. Hubungkan database (Neon) dan storage (Blob)

Di halaman project Vercel, buka tab **Storage**:

1. **Database:** pilih **Create Database → Neon** (Serverless Postgres), lalu:
   - region **Singapore**;
   - hubungkan ke project `prakovi` dengan environment **Production**.

   Vercel otomatis menambahkan `DATABASE_URL` dan `DATABASE_URL_UNPOOLED`.
2. **File unggahan:** pilih **Create → Blob**, lalu:
   - akses **Private**;
   - hubungkan ke project `prakovi` dengan environment **Production**.

   Vercel otomatis menambahkan `BLOB_READ_WRITE_TOKEN`.

Lalu buka tab **Deployments**, klik deploy yang gagal, pilih **⋯ → Redeploy**. Kali ini build menjalankan migrasi dan seed, lalu situs tampil di alamat `https://<nama-project>.vercel.app`.

Tentang environment **Preview**: jangan hubungkan database produksi ke Preview. Setiap build preview menjalankan migrasi, dan migrasi dari cabang percobaan bisa mengubah database produksi. Jika ingin preview per cabang, aktifkan fitur *database branching* di integrasi Neon, sehingga setiap preview mendapat salinan database sendiri.

## 4. Setelah deploy pertama berhasil

1. Buka `https://<nama-project>.vercel.app/admin`, login dengan email dan kata sandi seed, lalu ganti kata sandi.
2. **Hapus `SEED_ADMIN_PASSWORD`** dari Settings → Environment Variables. Akun admin sudah dibuat, dan nilai ini tidak dipakai lagi.
3. Uji cepat:
   - Media Library: upload satu gambar (≤ 4 MB), pastikan pratinjaunya tampil, lalu hapus.
   - Halaman publik: beranda, `/berita`, `/karya`, `/direktori`, `/daftar`.
   - Kirim formulir kontak percobaan, lalu cek di admin → Pesan Kontak dan hapus.
4. Isi semua placeholder `[ISI: ...]` lewat admin (lihat `TODO-KONTEN.md`).

## 5. Domain sendiri

1. Buka Settings → **Domains**, tambahkan domain (mis. `prakovi.or.id` dan `www.prakovi.or.id`), lalu ikuti instruksi DNS yang ditampilkan Vercel. HTTPS dibuat otomatis.
2. Tambahkan env **`NEXT_PUBLIC_SITE_URL`** = `https://prakovi.or.id` (domain utama, tanpa garis miring di akhir).
3. Redeploy. Sitemap, robots.txt, data terstruktur (JSON-LD), dan Open Graph sekarang memakai domain tersebut.
4. Daftarkan `https://prakovi.or.id/sitemap.xml` di Google Search Console.

Sebelum domain sendiri dipasang, situs otomatis memakai alamat `*.vercel.app` produksi.

## 6. Memperbarui situs

Setiap `git push` ke cabang `main` otomatis memicu deploy baru. Migrasi database ikut berjalan, dan situs lama tetap tampil sampai deploy baru siap. Jika versi baru bermasalah, buka Deployments → deploy sebelumnya → **Promote to Production** (rollback instan).

Rollback kode tidak membatalkan migrasi database. Jika sebuah rilis mengubah struktur database, buat backup dulu (lihat langkah 7).

## 7. Backup

- **Database:**
  - Neon menyediakan pemulihan ke titik waktu tertentu (*point-in-time restore*); lama penyimpanannya tergantung paket.
  - Untuk salinan di luar Neon, jalankan dari komputer yang punya PostgreSQL client:

    ```bash
    pg_dump "<nilai DATABASE_URL_UNPOOLED dari Vercel>" --format=custom --no-owner -f prakovi-$(date +%Y%m%d).dump
    ```

    Simpan file ini di tempat aman. Isinya data pribadi pendaftar (UU PDP).
- **File unggahan (Blob):** tidak ada backup otomatis. Simpan juga file asli foto/logo penting di folder pengurus (mis. Google Drive organisasi).

## 8. Mengatasi masalah

| Gejala | Penyebab dan solusi |
|---|---|
| Build gagal: `DATABASE_URL` / `DatabaseNotReachable` | Database Neon belum dihubungkan ke environment Production (langkah 3), atau belum Redeploy setelah menghubungkan. |
| Upload gagal di admin | `BLOB_READ_WRITE_TOKEN` belum ada (Blob belum dihubungkan), atau store dibuat dengan akses Public. Buat store baru dengan akses **Private**, hubungkan, lalu Redeploy. |
| Upload ditolak "Melebihi batas 4 MB" | Batas Vercel. Kecilkan foto dulu, misalnya ekspor ulang dengan lebar 2560 px. |
| Login admin kembali ke halaman login terus | `AUTH_SECRET` belum diisi atau berubah. Isi, lalu Redeploy (semua admin perlu login ulang). |
| Sitemap/robots masih memakai `*.vercel.app` setelah pasang domain | `NEXT_PUBLIC_SITE_URL` belum diisi, atau belum Redeploy setelah mengisinya. |
| Isi yang diubah langsung di database (bukan lewat admin) tidak tampil | Halaman publik di-cache. Redeploy, atau simpan ulang data terkait lewat admin. |
