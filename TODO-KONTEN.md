# TODO Konten PRAKOVI

Daftar data yang **belum tersedia** dan tidak boleh dikarang (CLAUDE.md Bagian 8).
Di situs, data ini tampil sebagai placeholder `[ISI: ...]` sampai diisi lewat admin.

## Identitas organisasi
- [ ] Tahun berdiri
- [ ] Nomor akta pendirian & SK Kemenkumham
- [ ] Alamat sekretariat
- [ ] Kontak resmi (email, telepon/WhatsApp)
- [ ] Akun media sosial resmi (Instagram, LinkedIn, YouTube, dll.)
- [ ] Teks sejarah singkat, visi, dan misi

## Orang & mitra
- [ ] Nama, jabatan, dan foto pengurus (dengan izin pemakaian foto)
- [ ] Nama dan foto dewan pakar
- [ ] Nama dan logo mitra (dengan izin pemakaian logo)

## Program & sertifikasi
- [ ] Detail sertifikasi BNSP: nama skema, nama LSP, nomor lisensi/kerja sama
- [ ] Deskripsi lengkap tiap program unggulan, jadwal, dan biaya (jika ada)

## Konten
- [ ] Isi artikel/berita awal
- [ ] Foto karya anggota untuk galeri (dengan izin perupa)
- [ ] Daftar FAQ beserta jawabannya
- [ ] Kebijakan Privasi (UU PDP): draf sudah ada di /kebijakan-privasi (disusun dari cara kerja sistem).
      Lengkapi [ISI: tanggal berlaku], [ISI: penyedia/lokasi server], [ISI: masa simpan data],
      lalu tinjau oleh ahli hukum sebelum situs dipublikasikan.

## Dokumen pendukung klaim (disarankan disimpan pemilik)
Klaim publik harus dapat dipertanggungjawabkan. Simpan arsip:
- [ ] SK Kemenkumham
- [ ] Data jumlah anggota (dasar klaim "1.500+ Anggota Terdaftar")
- [ ] Data sebaran provinsi (dasar klaim "34 Provinsi Jangkauan")
- [ ] MoU/perjanjian mitra (dasar klaim "50+ Mitra Industri & Kampus")
- [ ] Lisensi/kerja sama sertifikasi BNSP

## Logo & aset
- [ ] Logo SVG saat ini hasil **auto-trace** dari raster (warna datar, tepi kurang presisi
      bila diperbesar). Untuk cetak besar (spanduk, baliho) perlu digambar ulang desainer.
- [ ] Gambar mata di huruf P sudah dihapus atas permintaan pemilik (Des 2026): area mata diisi
      perpanjangan pita warna P, lensa dipertahankan. Isian ini dibuat otomatis (bidang warna
      bersudut dari pusat lensa); minta desainer merapikannya saat logo digambar ulang.
- [ ] Versi logo monokrom belum ada (ikon terlalu detail); footer memakai plat putih.
- [ ] Sebelum mendaftarkan merek ke DJKI: rapikan logo oleh desainer manusia dan cek
      kemiripan dengan merek lain (logo hasil AI sulit dilindungi hak cipta).
- [ ] Kode warna resmi logo (jika token UI ingin disamakan dengan logo).
- [ ] File asli `assets/logo-prakovi-gemini.jpg` tidak ditemukan di repo — mohon disimpan kembali.

## Teks statis beranda (Fase 6) — mohon ditinjau
Judul dan pengantar section di bawah ini ditulis di kode (bukan klaim fakta). Jika ingin
diubah lewat admin, beri tahu agent agar dipindahkan ke Pengaturan Situs.
- [ ] Tentang: "Rumah bersama praktisi komunikasi visual."
- [ ] Program: "Program unggulan" — "Kegiatan yang dirancang untuk memperkuat kompetensi, perlindungan, dan jejaring praktisi."
- [ ] Galeri: "Karya anggota" — "Sebagian karya praktisi PRAKOVI, ditampilkan atas izin perupanya."
      (Pastikan setiap karya yang ditayangkan memang sudah mendapat izin perupa.)
- [ ] Pengurus: "Pengurus & dewan pakar"; Berita: "Kabar terbaru"; Mitra: "Bekerja sama dengan"
- [ ] CTA penutup: "Tumbuh bersama komunitas praktisi visual Indonesia." — "Terbuka bagi praktisi, akademisi, maupun mahasiswa desain komunikasi visual yang ingin berkembang dan berjejaring."
- [ ] Kontak: "Mari terhubung" — "Punya pertanyaan seputar keanggotaan, program, atau kerja sama? Hubungi sekretariat PRAKOVI."

## Operasional (Fase 8)
- [ ] Notifikasi email ke pengurus belum aktif (keputusan pemilik). Pendaftar baru & pesan
      kontak terlihat di dashboard dan badge menu admin. Bila ingin email, minta agent
      menambahkannya di src/server/notify.ts (perlu akun SMTP).
- [ ] Tentukan siapa yang memantau inbox Pendaftaran & Pesan Kontak dan seberapa sering.
- [ ] Simpan bukti persetujuan anggota yang profilnya ditambahkan manual di menu Direktori.

## Sebelum go-live — langkah teknis lengkap di DEPLOY-VERCEL.md (Vercel) atau DEPLOY.md (VPS)
- [ ] Isi `NEXT_PUBLIC_SITE_URL` dengan domain resmi (https://…) **sebelum build produksi**.
      Nilai ini dipakai sitemap.xml, robots.txt, JSON-LD, dan Open Graph; jika memakai https,
      header HSTS dan `upgrade-insecure-requests` otomatis aktif.
- [ ] Daftarkan sitemap (`/sitemap.xml`) di Google Search Console setelah domain aktif.
- [ ] Jika kelak menyematkan layanan pihak ketiga (YouTube, Google Maps, analitik), CSP di
      `next.config.ts` perlu ditambah domainnya; saat ini semua sumber dibatasi ke domain sendiri.
