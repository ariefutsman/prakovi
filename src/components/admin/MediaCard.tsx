"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { FileText, Link2, Trash2 } from "lucide-react";
import { deleteMediaAction, updateMediaAltAction } from "@/server/media/actions";
import { Button } from "@/components/ui/Button";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";

type Props = {
  id: string;
  url: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  alt: string | null;
  uploadedAt: string;
  uploadedBy: string | null;
};

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${Number((bytes / 1024 / 1024).toFixed(1))} MB`;
}

export function MediaCard(props: Props) {
  const { id, url, originalName, mimeType, sizeBytes, width, height, uploadedAt, uploadedBy } = props;
  const [alt, setAlt] = useState(props.alt ?? "");
  const confirm = useConfirm();
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const isImage = mimeType.startsWith("image/");
  const dirty = alt !== (props.alt ?? "");

  return (
    <li className="flex flex-col overflow-hidden rounded-card border border-border-subtle bg-prakovi-surface shadow-card">
      <div className="relative aspect-[4/3] bg-prakovi-canvas">
        {isImage ? (
          <Image
            src={url}
            alt={props.alt ?? ""}
            fill
            sizes="(min-width: 1280px) 20vw, (min-width: 768px) 33vw, 50vw"
            className="object-contain p-2"
            unoptimized={mimeType === "image/svg+xml"}
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-text-muted">
            <FileText aria-hidden className="size-10" />
            <span className="text-xs font-semibold">PDF</span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-3">
        <div className="min-w-0 text-xs text-text-muted">
          <p className="truncate text-sm font-medium text-prakovi-navy" title={originalName}>
            {originalName}
          </p>
          <p>
            {formatBytes(sizeBytes)}
            {width && height ? ` · ${width}×${height}` : ""}
          </p>
          <p>
            {uploadedAt}
            {uploadedBy ? ` · ${uploadedBy}` : ""}
          </p>
        </div>

        {isImage && (
          <form
            className="space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              startTransition(async () => {
                toast.result(await updateMediaAltAction({ id, alt }));
              });
            }}
          >
            <label htmlFor={`alt-${id}`} className="text-xs font-semibold text-prakovi-navy">
              Teks alternatif
            </label>
            <textarea
              id={`alt-${id}`}
              value={alt}
              maxLength={300}
              rows={2}
              onChange={(e) => setAlt(e.target.value)}
              className="w-full resize-none rounded-btn border border-border-subtle px-2 py-1.5 text-sm text-prakovi-navy"
            />
            {!alt && <p className="text-xs text-prakovi-gold-text">Belum ada teks alternatif.</p>}
            {dirty && (
              <Button type="submit" size="sm" disabled={pending}>
                Simpan
              </Button>
            )}
          </form>
        )}

        <div className="mt-auto flex gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={async () => {
              await navigator.clipboard.writeText(new URL(url, location.origin).toString());
              toast.success("URL disalin.");
            }}
          >
            <Link2 aria-hidden className="size-4" /> Salin URL
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="ml-auto text-prakovi-magenta-text"
            disabled={pending}
            aria-label={`Hapus ${originalName}`}
            onClick={async () => {
              const ok = await confirm({
                title: "Hapus file ini?",
                description: (
                  <>
                    <strong className="break-all">{originalName}</strong> akan dihapus permanen. File yang masih dipakai
                    konten tidak akan dihapus.
                  </>
                ),
                confirmLabel: "Hapus",
                tone: "danger",
              });
              if (!ok) return;
              startTransition(async () => toast.result(await deleteMediaAction(id)));
            }}
          >
            <Trash2 aria-hidden className="size-4" /> Hapus
          </Button>
        </div>
      </div>
    </li>
  );
}
