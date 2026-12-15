import type { Metadata } from "next";
import Link from "next/link";
import { Alert } from "@/components/ui/Alert";
import { SitePageHeader } from "@/components/site/PageHeader";
import { getSiteSettings } from "@/server/site/queries";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description: "Cara PRAKOVI mengumpulkan, menggunakan, dan melindungi data pribadi Anda.",
  alternates: { canonical: "/kebijakan-privasi" },
};

/*
 * DRAF berdasarkan cara kerja sistem yang sebenarnya (data yang dikumpulkan formulir, akses admin,
 * direktori opt-in). Bagian bertanda [ISI: ...] wajib dilengkapi, dan seluruh teks sebaiknya ditinjau
 * ahli hukum sebelum situs dipublikasikan (lihat TODO-KONTEN.md).
 */
export default async function PrivacyPage() {
  const s = await getSiteSettings();
  const org = "Perkumpulan Praktisi Komunikasi Visual Indonesia (PRAKOVI)";
  const contact = s?.contactEmail ?? "[ISI: email resmi]";
  const address = s?.address ?? "[ISI: alamat sekretariat]";

  return (
    <>
      <SitePageHeader eyebrow="Kebijakan Privasi" title="Kebijakan privasi" intro="Bagaimana kami mengumpulkan, menggunakan, dan melindungi data pribadi Anda." />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
        <Alert tone="info">
          Dokumen ini masih berupa draf dan sedang ditinjau pengurus. Berlaku sejak: [ISI: tanggal berlaku].
        </Alert>

        <div className="prakovi-prose mt-10">
          <h2>1. Siapa kami</h2>
          <p>
            Situs ini dikelola oleh {org}. Untuk pertanyaan tentang data pribadi Anda, hubungi kami melalui email {contact} atau di alamat
            sekretariat: {address}.
          </p>

          <h2>2. Data yang kami kumpulkan</h2>
          <ul>
            <li>
              <strong>Formulir pendaftaran anggota:</strong> nama lengkap, email, telepon/WhatsApp, kota/kabupaten, provinsi, bidang praktik,
              tautan portofolio, dan alasan bergabung, beserta waktu Anda memberi persetujuan.
            </li>
            <li>
              <strong>Formulir kontak:</strong> nama, email, subjek, dan isi pesan.
            </li>
            <li>
              <strong>Data teknis terbatas:</strong> alamat IP dipakai sementara untuk membatasi jumlah pengiriman formulir dan mencegah spam.
              Data ini tidak dipakai untuk pelacakan.
            </li>
          </ul>

          <h2>3. Tujuan penggunaan</h2>
          <ul>
            <li>Memproses dan menindaklanjuti pendaftaran keanggotaan.</li>
            <li>Menanggapi pesan yang Anda kirim.</li>
            <li>Menampilkan profil Anda di Direktori Anggota, hanya jika Anda menyetujuinya (lihat bagian 4).</li>
          </ul>
          <p>
            Kami memproses data pribadi berdasarkan persetujuan Anda, sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data
            Pribadi. Kami tidak menjual data pribadi Anda.
          </p>

          <h2>4. Direktori Anggota</h2>
          <p>
            Profil anggota hanya ditampilkan di <Link href="/direktori">Direktori Anggota</Link> jika anggota yang bersangkutan sudah diterima
            dan memberi persetujuan. Yang ditampilkan terbatas pada nama, bidang, kota, dan tautan portofolio. Email dan telepon hanya
            ditampilkan dengan persetujuan terpisah. Persetujuan dapat dicabut kapan saja dengan menghubungi kami.
          </p>

          <h2>5. Siapa yang dapat mengakses data Anda</h2>
          <p>
            Data dari formulir hanya dapat diakses oleh pengurus yang berwenang melalui panel admin yang dilindungi kata sandi. Kami tidak
            membagikan data Anda kepada pihak lain, kecuali diwajibkan oleh peraturan perundang-undangan.
          </p>

          <h2>6. Penyimpanan dan keamanan</h2>
          <p>
            Data disimpan di server [ISI: penyedia/lokasi server] dengan pembatasan akses dan koneksi terenkripsi. Data pendaftaran dan
            pesan disimpan selama [ISI: masa simpan data], kemudian dihapus atau dianonimkan.
          </p>

          <h2>7. Hak Anda</h2>
          <p>
            Anda berhak meminta akses, perbaikan, atau penghapusan data pribadi Anda, serta menarik persetujuan yang telah diberikan. Kirim
            permintaan ke {contact}; kami akan menanggapinya sesuai ketentuan yang berlaku.
          </p>

          <h2>8. Cookie</h2>
          <p>
            Situs publik ini tidak memakai cookie pelacak atau iklan. Cookie sesi hanya dipakai di panel admin untuk menjaga pengurus tetap
            masuk.
          </p>

          <h2>9. Perubahan kebijakan</h2>
          <p>Kebijakan ini dapat diperbarui sewaktu-waktu. Versi terbaru selalu tersedia di halaman ini.</p>
        </div>
      </div>
    </>
  );
}
