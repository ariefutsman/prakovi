# Panduan Deploy PRAKOVI (VPS + Docker)

Panduan ini untuk orang yang memasang situs PRAKOVI di server (VPS). Anda perlu bisa memakai terminal Linux lewat SSH. Semua perintah dijalankan di VPS kecuali disebutkan lain.

## Gambaran umum

```
Pengunjung ──HTTPS──> Nginx (di VPS, port 80/443)
                        │  meneruskan ke 127.0.0.1:3000
                        ▼
                 ┌──────────────── Docker Compose ───────────────┐
                 │  app  : situs + admin (Next.js)               │
                 │  db   : PostgreSQL (tidak terbuka ke internet)│
                 │  volume "uploads" : file unggahan admin       │
                 │  volume "db-data" : isi database              │
                 └───────────────────────────────────────────────┘
```

Hal penting yang perlu dipahami sejak awal:

- **Situs di-build saat container aplikasi pertama kali start, bukan saat image dibuat.** Halaman publik dirender dari isi database, jadi build butuh database yang sudah berjalan. Konsekuensinya: setiap kali aplikasi diperbarui, situs tidak bisa diakses sekitar 1–3 menit (Nginx menampilkan halaman "Situs sedang diperbarui").
- Restart biasa (mis. VPS reboot) **tidak** mengulang build.
- Image Docker tidak menyimpan kata sandi apa pun; semua rahasia ada di file `.env` di VPS.

## 1. Kebutuhan

| Kebutuhan | Minimum |
|---|---|
| Sistem operasi | Ubuntu 24.04 LTS (64-bit) |
| CPU / RAM | 2 vCPU, **2 GB RAM** (build Next.js butuh memori; jika RAM 1 GB, wajib tambah swap 2 GB, lihat langkah 2) |
| Disk | 20 GB |
| Domain | Record DNS `A` (dan `AAAA` bila ada IPv6) untuk `domainanda` dan `www.domainanda` sudah mengarah ke IP VPS |

Di panduan ini domain ditulis sebagai **`prakovi.example`**. Ganti dengan domain asli di setiap perintah.

## 2. Persiapan server (sekali saja)

Masuk sebagai user biasa yang punya akses `sudo` (bukan `root`).

```bash
# Pembaruan sistem + pembaruan keamanan otomatis
sudo apt update && sudo apt upgrade -y
sudo apt install -y unattended-upgrades nginx certbot git
sudo dpkg-reconfigure -plow unattended-upgrades

# Firewall: hanya SSH, HTTP, HTTPS
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable

# Docker resmi (termasuk plugin compose)
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER"
# Keluar lalu login SSH lagi agar grup docker berlaku, lalu cek:
docker compose version
```

Jika RAM hanya 1 GB, tambahkan swap:

```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

Disarankan juga: login SSH hanya dengan kunci (matikan login kata sandi di `/etc/ssh/sshd_config`: `PasswordAuthentication no`).

## 3. Salin kode ke server

Pilih salah satu.

**A. Dari repositori git** (jika kode sudah ada di GitHub/GitLab privat):

```bash
sudo mkdir -p /opt/prakovi && sudo chown "$USER" /opt/prakovi
git clone <URL-repositori> /opt/prakovi
```

**B. Dari komputer pengembang** (dijalankan di komputer Anda, bukan di VPS):

```bash
rsync -az --delete \
  --exclude node_modules --exclude .next --exclude .env --exclude uploads \
  --exclude src/generated --exclude graphify-out --exclude .git \
  ./ user@IP-VPS:/opt/prakovi/
```

Jangan pernah menyalin file `.env` dari komputer pengembang ke server. Server punya `.env` sendiri.

## 4. Isi konfigurasi `.env`

```bash
cd /opt/prakovi
cp deploy/env.production.example .env
chmod 600 .env

# Buat rahasia, lalu tempel hasilnya ke .env
openssl rand -base64 32   # → AUTH_SECRET
openssl rand -hex 24      # → POSTGRES_PASSWORD
nano .env
```

Isi semua nilai:

- `NEXT_PUBLIC_SITE_URL` dan `AUTH_URL`: `https://prakovi.example`.
- `SEED_ADMIN_EMAIL` dan `SEED_ADMIN_PASSWORD`: email dan kata sandi sementara untuk akun super admin pertama (minimal 12 karakter).

`POSTGRES_PASSWORD` sebaiknya hanya huruf dan angka (hasil `openssl rand -hex`), karena dipakai di dalam URL koneksi database.

## 5. Deploy pertama

**Urutannya penting:** isi awal database (seed) harus ada **sebelum** aplikasi start pertama kali. Jika aplikasi sudah start dengan database kosong, beranda akan tetap kosong; lihat bagian 9 untuk cara memperbaikinya.

```bash
cd /opt/prakovi

# 1. Buat image aplikasi (beberapa menit; mengunduh dependensi)
docker compose build

# 2. Jalankan database
docker compose up -d db

# 3. Buat tabel + isi awal (statistik, pilar, program, akun super admin)
docker compose run --rm --entrypoint sh app -c \
  "npx --no-install prisma migrate deploy && npx --no-install prisma db seed"

# 4. Jalankan aplikasi (start pertama: build 1-3 menit)
docker compose up -d app
docker compose logs -f app     # tunggu "[prakovi] Server berjalan", lalu Ctrl+C
```

Cek dari VPS:

```bash
curl -I http://127.0.0.1:3000/     # harus HTTP/1.1 200
docker compose ps                  # app dan db: "healthy"
```

Setelah login pertama berhasil dan kata sandi admin sudah diganti, **hapus nilai `SEED_ADMIN_PASSWORD` dari `.env`**.

## 6. Nginx + HTTPS

```bash
cd /opt/prakovi
DOMAIN=prakovi.example   # ganti dengan domain asli

# Halaman "sedang diperbarui" dan folder verifikasi certbot
sudo mkdir -p /var/www/prakovi /var/www/certbot
sudo cp deploy/nginx/pemeliharaan.html /var/www/prakovi/

# Sertifikat HTTPS (Let's Encrypt). Nginx dihentikan sebentar saat sertifikat dibuat/diperpanjang.
sudo certbot certonly --standalone -d "$DOMAIN" -d "www.$DOMAIN" \
  --pre-hook "systemctl stop nginx" --post-hook "systemctl start nginx"

# Konfigurasi situs
sudo sed "s/prakovi\.example/$DOMAIN/g" deploy/nginx/prakovi.conf | sudo tee /etc/nginx/sites-available/prakovi > /dev/null
sudo ln -sf /etc/nginx/sites-available/prakovi /etc/nginx/sites-enabled/prakovi
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx

# Uji perpanjangan otomatis sertifikat (berjalan sendiri lewat timer certbot)
sudo certbot renew --dry-run
```

Buka `https://prakovi.example` dan `https://prakovi.example/admin` di browser.

## 7. Backup otomatis

`deploy/backup.sh` menyimpan dua file setiap kali berjalan:

- database: `db-WAKTU.dump`
- file unggahan: `uploads-WAKTU.tar.gz`

Backup disimpan di `/var/backups/prakovi` dan dihapus otomatis setelah 14 hari. File backup berisi data pribadi pendaftar dan anggota (UU PDP), jadi hanya bisa dibaca oleh pemiliknya.

```bash
sudo mkdir -p /var/backups/prakovi && sudo chown "$USER" /var/backups/prakovi
/opt/prakovi/deploy/backup.sh          # uji sekali

# Jadwalkan setiap hari pukul 02.00
crontab -e
# tambahkan baris:
0 2 * * * /opt/prakovi/deploy/backup.sh >> /var/backups/prakovi/backup.log 2>&1
```

Backup yang hanya ada di VPS yang sama tidak melindungi dari kerusakan VPS. **Salin backup secara berkala ke tempat lain**, misalnya penyimpanan cloud atau komputer pengurus, dengan akses terbatas.

### Memulihkan dari backup

```bash
cd /opt/prakovi
deploy/restore.sh /var/backups/prakovi/db-20270101-020000.dump /var/backups/prakovi/uploads-20270101-020000.tar.gz
```

Skrip meminta Anda mengetik `PULIHKAN` sebagai konfirmasi, karena isi database saat ini akan diganti. Situs kembali tampil setelah build ulang selesai (1–3 menit). Sebaiknya uji pemulihan sesekali di server percobaan.

## 8. Memperbarui aplikasi

```bash
cd /opt/prakovi
deploy/backup.sh                 # selalu backup dulu
git pull                         # atau rsync ulang dari komputer pengembang (langkah 3B)
docker compose build app
docker compose up -d app         # migrasi database berjalan otomatis, lalu build 1-3 menit
docker compose logs -f app
```

Jika versi baru bermasalah, kembalikan kode ke versi sebelumnya (`git checkout <versi-lama>`), lalu jalankan `build` dan `up -d` lagi. Migrasi database tidak dibatalkan otomatis, jadi jika rilis baru mengubah struktur database, siapkan backup untuk dipulihkan.

## 9. Perintah yang sering dipakai

| Keperluan | Perintah (di `/opt/prakovi`) |
|---|---|
| Status | `docker compose ps` |
| Log aplikasi | `docker compose logs -f app` |
| Restart (tanpa build ulang) | `docker compose restart app` |
| **Paksa build ulang** (mis. setelah mengubah data langsung di database, atau beranda kosong karena seed terlambat) | `docker compose up -d --force-recreate app` |
| Ganti domain | ubah `NEXT_PUBLIC_SITE_URL` dan `AUTH_URL` di `.env`, lalu `docker compose up -d app` (build ulang otomatis) |
| Masuk ke database | `docker compose exec db psql -U prakovi prakovi` |

## 10. Mengatasi masalah

| Gejala | Penyebab dan solusi |
|---|---|
| Halaman "Situs sedang diperbarui" tidak hilang | Lihat `docker compose logs app`. Build gagal karena kehabisan memori: tambah swap (langkah 2). |
| Beranda kosong padahal data sudah diisi lewat seed/database | Situs di-build sebelum data ada. Jalankan `docker compose up -d --force-recreate app`. (Perubahan lewat admin tidak mengalami masalah ini.) |
| Upload gagal "413 Request Entity Too Large" | Naikkan `client_max_body_size` di konfigurasi Nginx, sesuaikan dengan `UPLOAD_MAX_BYTES`. |
| Tidak bisa login admin / kembali ke halaman login terus | Periksa `AUTH_URL` (harus `https://` + domain yang sama dengan di browser) dan `AUTH_TRUST_HOST="true"`. |
| Semua pengunjung terkena "terlalu banyak percobaan" | Nginx tidak meneruskan IP asli. Pastikan baris `proxy_set_header X-Forwarded-For $remote_addr;` ada. |
| `docker compose` menolak jalan: "Isi POSTGRES_PASSWORD" | File `.env` belum diisi atau tidak berada di `/opt/prakovi`. |

## 11. Daftar periksa sebelum situs diumumkan

- [ ] HTTPS aktif; `http://` dan `www.` dialihkan ke `https://prakovi.example`.
- [ ] Kata sandi super admin sudah diganti; `SEED_ADMIN_PASSWORD` dihapus dari `.env`.
- [ ] Semua placeholder `[ISI: ...]` sudah diisi lewat admin (lihat `TODO-KONTEN.md`).
- [ ] Kebijakan Privasi sudah dilengkapi dan ditinjau.
- [ ] Backup harian berjalan (`/var/backups/prakovi/backup.log`) dan ada salinan di luar VPS.
- [ ] Sitemap (`https://prakovi.example/sitemap.xml`) didaftarkan di Google Search Console.
- [ ] `.env` hanya bisa dibaca pemilik (`chmod 600 .env`), dan login SSH hanya dengan kunci.
