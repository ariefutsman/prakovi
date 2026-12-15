"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Select, Textarea } from "@/components/ui/Input";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { APPLICATION_STATUSES, APPLICATION_STATUS_LABEL, type ApplicationStatusKey } from "@/lib/application-status";
import { deleteApplicationAction, updateApplicationStatusAction } from "@/server/applications/actions";

export function ApplicationStatusForm({
  id,
  status: initialStatus,
  adminNote,
  hasProfile,
  directoryConsent,
}: {
  id: string;
  status: ApplicationStatusKey;
  adminNote: string;
  hasProfile: boolean;
  directoryConsent: boolean;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [note, setNote] = useState(adminNote);
  const [pending, startTransition] = useTransition();
  const toast = useToast();
  const confirm = useConfirm();
  const router = useRouter();

  const submit = async () => {
    if (status === "ACCEPTED" && initialStatus !== "ACCEPTED" && !hasProfile) {
      const ok = await confirm({
        title: "Terima pendaftar ini?",
        description: directoryConsent
          ? "Profil Direktori Anggota akan dibuat dan langsung tampil di situs sesuai persetujuan pendaftar."
          : "Profil Direktori Anggota akan dibuat, tetapi tidak tampil di situs karena pendaftar tidak memberi persetujuan.",
        confirmLabel: "Terima",
      });
      if (!ok) return;
    }
    startTransition(async () => {
      const result = await updateApplicationStatusAction(id, { status, adminNote: note });
      toast.result(result);
      if (result.ok) router.refresh();
    });
  };

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value as ApplicationStatusKey)}>
        {APPLICATION_STATUSES.map((s) => (
          <option key={s} value={s}>
            {APPLICATION_STATUS_LABEL[s]}
          </option>
        ))}
      </Select>
      <Textarea
        label="Catatan internal"
        hint="Hanya terlihat oleh pengurus."
        rows={4}
        maxLength={2000}
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Menyimpan…" : "Simpan"}
      </Button>
    </form>
  );
}

export function DeleteApplicationButton({ id, name }: { id: string; name: string }) {
  const [pending, startTransition] = useTransition();
  const confirm = useConfirm();
  const toast = useToast();
  const router = useRouter();
  return (
    <Button
      variant="danger"
      size="sm"
      disabled={pending}
      onClick={async () => {
        const ok = await confirm({
          title: `Hapus data "${name}"?`,
          description: "Data pendaftaran dihapus permanen (mis. atas permintaan pemilik data). Profil direktori yang sudah dibuat tidak ikut terhapus.",
          confirmLabel: "Hapus permanen",
          tone: "danger",
        });
        if (!ok) return;
        startTransition(async () => {
          const result = await deleteApplicationAction(id);
          toast.result(result);
          if (result.ok) router.push("/admin/pendaftaran");
        });
      }}
    >
      <Trash2 aria-hidden className="size-4" />
      Hapus data pendaftar
    </Button>
  );
}
