"use client";

import { useCallback, useEffect, useId, useState, useTransition } from "react";
import Image from "next/image";
import { ImageIcon, Search, X } from "lucide-react";
import { listPickerMediaAction, type PickerMedia } from "@/server/media/actions";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/cn";

const DEFAULT_MAX = 4 * 1024 * 1024; // sama dengan bawaan maxUploadBytes(); server tetap memvalidasi
const isSvg = (url: string) => url.endsWith(".svg");

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** alt dari Media Library ikut dikirim agar pemanggil bisa mengisi teks alternatif otomatis. */
  onSelect: (url: string, alt: string | null) => void;
  selectedUrl?: string | null;
  maxUploadBytes?: number;
};

/** Dialog pilih gambar: tab Media Library (cari + paginasi) dan tab Unggah baru. */
export function MediaPickerDialog({ open, onClose, title, onSelect, selectedUrl, maxUploadBytes = DEFAULT_MAX }: DialogProps) {
  const [tab, setTab] = useState<"library" | "upload">("library");
  const [q, setQ] = useState("");
  const [data, setData] = useState<{ items: PickerMedia[]; page: number; pageCount: number }>();
  const [pending, startTransition] = useTransition();
  const searchId = useId();

  const load = useCallback((query: string, page: number) => {
    startTransition(async () => setData(await listPickerMediaAction({ q: query || undefined, page })));
  }, []);

  useEffect(() => {
    if (open && tab === "library") load(q, 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- muat ulang hanya saat dialog/tab dibuka
  }, [open, tab, load]);

  return (
    <Modal open={open} onClose={onClose} title={title} size="lg">
      <div role="tablist" aria-label="Sumber gambar" className="mb-4 flex gap-1 border-b border-border-subtle">
        {(
          [
            ["library", "Media Library"],
            ["upload", "Unggah baru"],
          ] as const
        ).map(([key, text]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={cn(
              "-mb-px border-b-2 px-3 py-2 text-sm font-semibold",
              tab === key ? "border-prakovi-navy text-prakovi-navy" : "border-transparent text-text-muted hover:text-prakovi-navy",
            )}
          >
            {text}
          </button>
        ))}
      </div>

      {tab === "library" ? (
        <div className="space-y-4">
          {/* Bukan <form>: dialog ini dirender di dalam form induk (Pengaturan/Berita), dan form bersarang tidak sah di HTML. */}
          <div role="search" className="flex gap-2">
            <label htmlFor={searchId} className="sr-only">
              Cari gambar
            </label>
            <input
              id={searchId}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault(); // jangan memicu submit form induk
                  load(q, 1);
                }
              }}
              placeholder="Cari nama file atau alt"
              className="h-9 min-w-0 flex-1 rounded-btn border border-border-subtle px-3 text-sm text-prakovi-navy"
            />
            <Button type="button" size="sm" variant="secondary" aria-label="Cari" onClick={() => load(q, 1)}>
              <Search aria-hidden className="size-4" />
            </Button>
          </div>

          {!data ? (
            <p className="py-8 text-center text-sm text-text-muted" role="status">
              Memuat…
            </p>
          ) : data.items.length === 0 ? (
            <p className="py-8 text-center text-sm text-text-muted">Tidak ada gambar. Gunakan tab &ldquo;Unggah baru&rdquo;.</p>
          ) : (
            <ul className={cn("grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4", pending && "opacity-60")}>
              {data.items.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(m.url, m.alt)}
                    className={cn(
                      "block w-full overflow-hidden rounded-btn border text-left hover:border-prakovi-navy",
                      selectedUrl === m.url ? "border-prakovi-navy ring-2 ring-prakovi-navy" : "border-border-subtle",
                    )}
                  >
                    <span className="relative block aspect-square bg-prakovi-canvas">
                      <Image src={m.url} alt="" fill sizes="160px" className="object-contain p-1" unoptimized={isSvg(m.url)} />
                    </span>
                    <span className="block truncate px-2 py-1 text-xs text-text-body">{m.alt || m.originalName}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {data && data.pageCount > 1 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-muted">
                Halaman {data.page} dari {data.pageCount}
              </span>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" disabled={data.page <= 1 || pending} onClick={() => load(q, data.page - 1)}>
                  Sebelumnya
                </Button>
                <Button size="sm" variant="secondary" disabled={data.page >= data.pageCount || pending} onClick={() => load(q, data.page + 1)}>
                  Berikutnya
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <MediaUploader
          maxBytes={maxUploadBytes}
          onUploaded={(asset) => {
            if (asset.mimeType.startsWith("image/")) onSelect(asset.url, asset.alt);
          }}
        />
      )}
    </Modal>
  );
}

type FieldProps = {
  label: string;
  value: string | null | undefined;
  onChange: (url: string, alt: string | null) => void;
  error?: string;
  hint?: string;
  maxUploadBytes?: number;
};

/** Field gambar untuk form: pratinjau + tombol pilih/lepas. */
export function MediaPicker({ label, value, onChange, error, hint, maxUploadBytes }: FieldProps) {
  const [open, setOpen] = useState(false);
  const labelId = useId();

  return (
    <div className="space-y-1.5">
      <p id={labelId} className="text-sm font-semibold text-prakovi-navy">
        {label}
      </p>
      <div
        role="group"
        aria-labelledby={labelId}
        className={cn(
          "flex items-center gap-4 rounded-btn border bg-prakovi-surface p-3",
          error ? "border-prakovi-magenta-text" : "border-border-subtle",
        )}
      >
        <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-btn bg-prakovi-canvas">
          {value ? (
            <Image src={value} alt="" fill sizes="80px" className="object-contain" unoptimized={isSvg(value)} />
          ) : (
            <ImageIcon aria-hidden className="size-6 text-text-muted" />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
            {value ? "Ganti gambar" : "Pilih gambar"}
          </Button>
          {value && (
            <Button size="sm" variant="ghost" onClick={() => onChange("", null)}>
              <X aria-hidden className="size-4" /> Lepas
            </Button>
          )}
        </div>
      </div>
      {hint && !error && <p className="text-sm text-text-muted">{hint}</p>}
      {error && (
        <p role="alert" className="text-sm text-prakovi-magenta-text">
          {error}
        </p>
      )}
      <MediaPickerDialog
        open={open}
        onClose={() => setOpen(false)}
        title={`Pilih: ${label}`}
        selectedUrl={value}
        maxUploadBytes={maxUploadBytes}
        onSelect={(url, alt) => {
          onChange(url, alt);
          setOpen(false);
        }}
      />
    </div>
  );
}
