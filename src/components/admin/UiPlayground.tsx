"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";

/** Demo interaktif untuk halaman Panduan UI: modal, konfirmasi, toast, dan field form. */
export function UiPlayground() {
  const [open, setOpen] = useState(false);
  const confirm = useConfirm();
  const toast = useToast();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Buka modal
        </Button>
        <Button
          variant="secondary"
          onClick={async () => {
            const ok = await confirm({
              title: "Hapus item contoh?",
              description: "Aksi ini tidak dapat dibatalkan.",
              confirmLabel: "Hapus",
              tone: "danger",
            });
            if (ok) toast.success("Item contoh dihapus.");
            else toast.info("Dibatalkan.");
          }}
        >
          Konfirmasi hapus
        </Button>
        <Button variant="ghost" onClick={() => toast.success("Perubahan disimpan.")}>
          Toast sukses
        </Button>
        <Button variant="ghost" onClick={() => toast.error("Gagal menyimpan. Silakan coba lagi.")}>
          Toast error
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Input label="Nama lengkap" placeholder="Contoh: Nama Anda" hint="Sesuai identitas resmi." />
        <Input label="Email" type="email" defaultValue="bukan-email" error="Format email tidak valid." />
        <Select label="Bidang" defaultValue="">
          <option value="" disabled>
            Pilih bidang
          </option>
          <option>Desain grafis</option>
          <option>Ilustrasi</option>
          <option>Fotografi</option>
        </Select>
        <Textarea label="Pesan" placeholder="Tulis pesan Anda" rows={3} />
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Contoh modal"
        description="Fokus terkunci di dalam modal. Tekan Esc atau klik area gelap untuk menutup."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setOpen(false);
                toast.success("Disimpan dari modal.");
              }}
            >
              Simpan
            </Button>
          </>
        }
      >
        <Input label="Judul" placeholder="Ketik sesuatu" />
      </Modal>
    </div>
  );
}
