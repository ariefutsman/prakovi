"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Archive, ArchiveRestore, ChevronDown, Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { deleteMessageAction, setMessageStatusAction } from "@/server/messages/actions";

type Message = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  status: "UNREAD" | "READ" | "ARCHIVED";
  createdAtLabel: string;
  createdAtIso: string;
};

/** Satu pesan: klik untuk membuka; pesan belum dibaca otomatis ditandai dibaca saat dibuka. */
export function MessageItem({ msg, canDelete }: { msg: Message; canDelete: boolean }) {
  const [open, setOpen] = useState(false);
  // Ditandai dibaca otomatis saat dibuka: cukup ubah tampilan lokal (tanpa refresh) agar panel tidak tertutup
  // dan pesan tidak hilang dari folder "Belum dibaca" selagi dibaca.
  const [readLocally, setReadLocally] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const panelId = `pesan-${msg.id}`;

  const run = (fn: () => Promise<{ ok: boolean; message?: string }>) =>
    startTransition(async () => {
      const result = await fn();
      toast.result(result as Parameters<typeof toast.result>[0]);
      router.refresh();
    });

  const status = msg.status === "UNREAD" && readLocally ? "READ" : msg.status;
  const unread = status === "UNREAD";

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next && unread) {
      setReadLocally(true);
      void setMessageStatusAction(msg.id, "READ", { silent: true }).then((r) => {
        if (!r.ok) {
          setReadLocally(false);
          toast.result(r);
        }
      });
    }
  };
  return (
    <li className={cn("rounded-card border bg-prakovi-surface shadow-card", unread ? "border-prakovi-navy/40" : "border-border-subtle")}>
      <button type="button" onClick={toggle} aria-expanded={open} aria-controls={panelId} className="flex w-full items-start gap-3 p-4 text-left">
        <span aria-hidden className={cn("mt-2 size-2 shrink-0 rounded-full", unread ? "bg-prakovi-magenta" : "bg-transparent")} />
        <span className="min-w-0 flex-1">
          <span className={cn("block truncate text-prakovi-navy", unread ? "font-bold" : "font-medium")}>
            {msg.subject || "(Tanpa subjek)"}
            {unread && <span className="sr-only"> (belum dibaca)</span>}
          </span>
          <span className="block truncate text-sm text-text-muted">
            {msg.name} · {msg.email}
          </span>
        </span>
        <span className="hidden shrink-0 text-sm text-text-muted sm:block">
          <time dateTime={msg.createdAtIso}>{msg.createdAtLabel}</time>
        </span>
        {status === "ARCHIVED" && (
          <Badge tone="neutral" variant="soft" className="shrink-0">
            Arsip
          </Badge>
        )}
        <ChevronDown aria-hidden className={cn("mt-0.5 size-5 shrink-0 text-text-muted transition-transform", open && "rotate-180")} />
      </button>
      <div id={panelId} hidden={!open} className="border-t border-border-subtle px-4 pb-4 pt-3 sm:pl-9">
        <p className="text-sm text-text-muted sm:hidden">
          <time dateTime={msg.createdAtIso}>{msg.createdAtLabel}</time>
        </p>
        <p className="mt-2 whitespace-pre-line break-words text-text-body">{msg.message}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: ${msg.subject || "Pesan Anda ke PRAKOVI"}`)}`}
            className="inline-flex h-9 items-center gap-2 rounded-btn bg-prakovi-navy px-3 font-heading text-sm font-semibold text-white hover:bg-prakovi-magenta-text"
          >
            <Reply aria-hidden className="size-4" />
            Balas via email
          </a>
          {status === "READ" && (
            <Button
              variant="ghost"
              size="sm"
              disabled={pending}
              onClick={() => {
                setReadLocally(false);
                run(() => setMessageStatusAction(msg.id, "UNREAD"));
              }}
            >
              <Mail aria-hidden className="size-4" />
              Tandai belum dibaca
            </Button>
          )}
          {status === "ARCHIVED" ? (
            <Button variant="ghost" size="sm" disabled={pending} onClick={() => run(() => setMessageStatusAction(msg.id, "READ"))}>
              <ArchiveRestore aria-hidden className="size-4" />
              Kembalikan ke kotak masuk
            </Button>
          ) : (
            <Button variant="ghost" size="sm" disabled={pending} onClick={() => run(() => setMessageStatusAction(msg.id, "ARCHIVED"))}>
              <Archive aria-hidden className="size-4" />
              Arsipkan
            </Button>
          )}
          {unread && (
            <Button variant="ghost" size="sm" disabled={pending} onClick={() => run(() => setMessageStatusAction(msg.id, "READ"))}>
              <MailOpen aria-hidden className="size-4" />
              Tandai dibaca
            </Button>
          )}
          {canDelete && (
            <Button
              variant="ghost"
              size="sm"
              className="text-prakovi-magenta-text"
              disabled={pending}
              onClick={async () => {
                const ok = await confirm({
                  title: "Hapus pesan ini?",
                  description: "Pesan dihapus permanen (mis. atas permintaan pengirim). Gunakan Arsip untuk menyimpan.",
                  confirmLabel: "Hapus",
                  tone: "danger",
                });
                if (ok) run(() => deleteMessageAction(msg.id));
              }}
            >
              <Trash2 aria-hidden className="size-4" />
              Hapus
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}
