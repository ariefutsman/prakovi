# Design System & UI/UX Specification: Website Company Profile PRAKOVI

## 1. Project Context & AI Agent Instructions

* **Organization:** Perkumpulan Praktisi Komunikasi Visual Indonesia (PRAKOVI)
* **Domain:** Asosiasi Profesi Desain Komunikasi Visual (DKV), Kreatif, & Industri Visual Indonesia.
* **Objective:** Membangun website *company profile* yang modern, kredibel, dinamis, dan mencerminkan identitas visual baru PRAKOVI.
* **Instructions for AI Coding Agent (Claude):**
  * Gunakan dokumen ini sebagai *Single Source of Truth* untuk seluruh keputusan *styling*, *layout*, warna, tipografi, dan komponen UI.
  * Implementasikan menggunakan **Tailwind CSS** (konfigurasi tema kustom disediakan di bawah) dan komponen modular (React/Next.js atau HTML/Alpine.js sesuai kebutuhan).
  * Pastikan desain mengadopsi estetika **Modern Vector & Geometric Grid** (terinspirasi dari *anchor points/bezier curves*, rana kamera, dan mata pena pada logo PRAKOVI).

---

## 2. Visual Identity & Aesthetic Direction

* **Core Theme:** *Modern Visual Communication* — bersih, presisi, berani, namun tetap terasa profesional sebagai organisasi tingkat nasional.
* **Key Visual Motifs (Elemen Dekoratif UI):**
  * **Bezier Curves & Anchor Points:** Gunakan garis tipis dengan kotak kecil (*node/anchor*) di sudut-sudut *card* atau sebagai pembatas antar *section* untuk merepresentasikan software vektor.
  * **Aperture / Geometric Shapes:** Gunakan potongan bentuk geometris warna-warni (Cyan, Magenta, Gold) sebagai aksen latar belakang (*background blobs* yang tajam/geometris) pada foto pengurus atau acara.
  * **Clean Canvas:** Dominasi ruang putih (*whitespace*) yang luas (`#FAFAFA` dan `#FFFFFF`) agar elemen warna-warni terlihat menonjol dan tidak berantakan.

---

## 3. Color System (Design Tokens)

Gunakan palet warna yang diekstrak langsung dari logo resmi PRAKOVI:

| Token Name | Hex Code | RGB | Usage / Role |
| :--- | :--- | :--- | :--- |
| `primary-navy` | `#14213D` | `20, 33, 61` | Warna dominan: Teks utama (Heading), Navbar, Footer, Primary Button. |
| `accent-magenta` | `#E63946` | `230, 57, 70` | Aksen energi & kreativitas: Badge kategori, Hover state penting, Highlight. |
| `accent-cyan` | `#2A9D8F` | `42, 157, 143` | Aksen teknologi & modernitas: Ikon fitur, Link aktif, Dekorasi geometris. |
| `accent-gold` | `#F4A261` | `244, 162, 97` | Aksen optimisme & prestasi: Highlight penghargaan, Sertifikasi, Callout. |
| `bg-canvas` | `#FAFAFA` | `250, 250, 250` | Latar belakang utama halaman (*Off-white* bersih). |
| `bg-surface` | `#FFFFFF` | `255, 255, 255` | Latar belakang *Card*, Modal, dan Navbar melayang. |
| `text-body` | `#334155` | `51, 65, 85` | Teks paragraf agar nyaman dibaca (Slate 700). |
| `text-muted` | `#64748B` | `100, 116, 139` | Teks keterangan, tanggal, sub-judul kecil (Slate 500). |
| `border-subtle` | `#E2E8F0` | `226, 232, 240` | Garis tepi *card* dan *divider* tipis. |

### Tailwind CSS Configuration (`tailwind.config.js`)

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        prakovi: {
          navy: '#14213D',
          magenta: '#E63946',
          cyan: '#2A9D8F',
          gold: '#F4A261',
          canvas: '#FAFAFA',
          surface: '#FFFFFF',
        }
      },
      fontFamily: {
        heading: ['Montserrat', 'sans-serif'],
        body: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      }
    }
  }
}
```

---

## 4. Typography System

* **Heading Font:** `Montserrat` (Weights: `700 Bold`, `800 ExtraBold`)
  * *Karakteristik:* Geometris, tegas, mencerminkan kata "PRAKOVI" pada logo. Gunakan *letter-spacing* sedikit rapat (`-0.02em`) untuk judul besar.
* **Body Font:** `Plus Jakarta Sans` atau `Inter` (Weights: `400 Regular`, `500 Medium`, `600 SemiBold`)
  * *Karakteristik:* Sangat mudah dibaca di layar untuk artikel, profil, dan informasi keanggotaan.

### Type Scale

* **Hero Headline (H1):** `3rem` (48px) / Line-height `1.15` / Font-weight `800` / Color `primary-navy`
* **Section Title (H2):** `2.25rem` (36px) / Line-height `1.2` / Font-weight `700` / Color `primary-navy`
* **Card Title (H3):** `1.25rem` (20px) / Line-height `1.4` / Font-weight `700` / Color `primary-navy`
* **Body Text:** `1rem` (16px) / Line-height `1.6` / Font-weight `400` / Color `text-body`
* **Eyebrow / Tagline:** `0.875rem` (14px) / Line-height `1.2` / Font-weight `700` / Uppercase / Tracking `0.1em` / Color `accent-cyan` atau `accent-magenta`

---

## 5. UI Components & Styling Rules

### A. Buttons

1. **Primary Button (CTA Utama):**
   * Background: `#14213D` (`prakovi-navy`)
   * Text: `#FFFFFF`, Font: `Montserrat SemiBold`, `14px`
   * Border-radius: `6px` (tegas, sedikit membulat, tidak *pill*)
   * Hover: Background bergeser ke `#E63946` (`prakovi-magenta`) dengan transisi halus `200ms`.
2. **Secondary / Outline Button:**
   * Background: `transparent`
   * Border: `2px solid #14213D`
   * Text: `#14213D`
   * Hover: Background `#14213D`, Text `#FFFFFF`.

### B. Cards (Program, Berita, Profil Pengurus)

* Background: `#FFFFFF`
* Border: `1px solid #E2E8F0`
* Border-radius: `8px`
* Shadow: `0 4px 20px -2px rgba(20, 33, 61, 0.05)`
* **Signature Detail:** Tambahkan aksen garis atas (*top border accent*) setebal `4px` menggunakan salah satu warna aksen (`cyan`, `magenta`, atau `gold`) saat di-*hover*.

### C. Vector Anchor Frame (Custom Component untuk Foto/Hero)

* Bungkus gambar utama di Hero Section dengan kotak bergaris tipis `#14213D` (1px) dan tambahkan 4 kotak kecil putih ber-border `#14213D` (`8px x 8px`) di keempat sudutnya menyerupai *bounding box* pada Adobe Illustrator/Figma.

---

## 6. Website Sitemap & Section Blueprint

Bangun halaman utama (*Landing Page*) dengan struktur urutan sebagai berikut:

1. **Navbar (Sticky, Glassmorphism ringan `bg-white/90 backdrop-blur-md`):**

   * Kiri: Logo PRAKOVI + Teks "PRAKOVI".
   * Tengah: Menu (`Tentang Kami`, `Program & Sertifikasi`, `Direktori Anggota`, `Berita & Wawasan`, `Kontak`).
   * Kanan: Tombol CTA `"Gabung Anggota"` (`Primary Button`).

2. **Hero Section (2 Kolom - Asymmetric Split):**

   * **Kiri:**
     * Eyebrow: `PERKUMPULAN PRAKTISI KOMUNIKASI VISUAL INDONESIA`
     * Headline: *"Wadah Kolaborasi & Standarisasi Praktisi Visual Indonesia."*
     * Sub-headline: Deskripsi singkat mengenai peran PRAKOVI dalam memajukan ekosistem desain grafis, ilustrasi, fotografi, dan media kreatif nasional.
     * CTA Group: `"Daftar Keanggotaan"` (Primary) & `"Pelajari Profil"` (Secondary).
   * **Kanan:**
     * Kolase visual dinamis yang dibingkai dengan **Vector Anchor Frame**, menampilkan aktivitas desainer, elemen rana kamera, dan bentuk geometris warna-warni (Magenta, Cyan, Gold).

3. **Key Metrics / Trust Bar:**

   * Bar horizontal dengan latar `#14213D` (`prakovi-navy`) dan teks putih/emas.
   * Menampilkan 4 angka kunci: `1.500+ Anggota Terdaftar`, `34 Provinsi Jangkauan`, `50+ Mitra Industri & Kampus`, `Sertifikasi Kompetensi BNSP`.

4. **Tentang Kami & Visi Misi (Grid 2 Kolom):**

   * Penjelasan singkat sejarah & tujuan PRAKOVI.
   * 3 Pilar Utama dalam bentuk *Card* dengan ikon vektor geometris:
     1. *Advokasi & Perlindungan Profesi* (Aksen Magenta)
     2. *Peningkatan Kompetensi & Sertifikasi* (Aksen Cyan)
     3. *Jejaring & Kolaborasi Industri* (Aksen Gold)

5. **Program Unggulan (3-Column Grid):**

   * Uji Kompetensi & Sertifikasi Praktisi DKV.
   * PRAKOVI Design Conference & Exhibition.
   * Klinik HAKI & Konsultasi Standar Tarif Desain.

6. **Struktur Pengurus / Dewan Pakar (Carousel / Grid 4 Kolom):**

   * Foto profil *grayscale* yang berubah menjadi berwarna penuh saat di-*hover*, dilengkapi latar belakang bentuk geometris warna aksen.

7. **Berita & Artikel Terbaru (Editorial Grid):**

   * 1 Artikel Utama (*Featured*) di kiri + 2 Artikel Pendukung di kanan dengan *badge* kategori berwarna (`#E63946` / `#2A9D8F`).

8. **Call to Action (Banner Penutup):**

   * Kotak besar dengan latar `#14213D` dan dekorasi kurva *bezier* tipis berwarna Cyan & Gold.
   * Ajakan bergabung bagi praktisi, akademisi, maupun mahasiswa DKV.

9. **Footer:**

   * Latar `#0D1526` (Navy lebih gelap), Logo versi monokrom putih, alamat sekretariat, tautan cepat, dan ikon media sosial.