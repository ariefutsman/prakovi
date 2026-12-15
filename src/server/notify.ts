import "server-only";

export type AdminNotification = { type: "application" | "contact"; id: string };

/**
 * Titik tunggal notifikasi ke pengurus. Saat ini (keputusan pemilik, Fase 8) belum ada email:
 * pengurus melihat jumlah pendaftar baru & pesan belum dibaca di dashboard dan menu admin.
 * Untuk menambah email nanti, cukup kirim email di sini; pemanggil tidak perlu diubah.
 * Log sengaja tanpa data pribadi (UU PDP): hanya jenis dan ID.
 */
export async function notifyAdmins(event: AdminNotification): Promise<void> {
  console.info(`[notifikasi] ${event.type === "application" ? "Pendaftar baru" : "Pesan kontak baru"}: ${event.id}`);
}
