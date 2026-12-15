"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileText, ImageUp, Loader2, X, XCircle } from "lucide-react";
import { ACCEPT_ATTR, ALLOWED_EXTENSIONS } from "@/lib/upload/constants";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export type UploadedAsset = {
  id: string;
  url: string;
  mimeType: string;
  width: number | null;
  height: number | null;
  alt: string | null;
  originalName: string;
};

type Item = {
  id: string;
  file: File;
  previewUrl: string | null;
  alt: string;
  status: "ready" | "uploading" | "done" | "error";
  progress: number;
  message?: string;
};

type Props = {
  maxBytes: number;
  /** Dipanggil untuk setiap file yang berhasil diunggah (dipakai modul lain di fase berikutnya). */
  onUploaded?: (asset: UploadedAsset) => void;
};

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${Number((bytes / 1024 / 1024).toFixed(1))} MB`;
}

// XHR (bukan fetch) agar progres unggahan bisa ditampilkan.
function uploadFile(file: File, alt: string, onProgress: (pct: number) => void) {
  return new Promise<{ ok: boolean; message?: string; asset?: UploadedAsset }>((resolve) => {
    const body = new FormData();
    body.append("file", file);
    body.append("alt", alt);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/media");
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      const res = xhr.response as { ok?: boolean; message?: string; asset?: UploadedAsset } | null;
      resolve(xhr.status < 300 && res?.ok ? { ok: true, asset: res.asset } : { ok: false, message: res?.message ?? "Gagal mengunggah." });
    };
    xhr.onerror = () => resolve({ ok: false, message: "Koneksi terputus." });
    xhr.send(body);
  });
}

export function MediaUploader({ maxBytes, onUploaded }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  // Salinan state terbaru untuk dibaca di dalam loop async dan cleanup.
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // Bebaskan object URL pratinjau saat komponen dilepas.
  useEffect(() => () => itemsRef.current.forEach((i) => i.previewUrl && URL.revokeObjectURL(i.previewUrl)), []);

  const update = (id: string, patch: Partial<Item>) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  function addFiles(files: FileList | File[]) {
    const next: Item[] = Array.from(files).map((file) => {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      // Pemeriksaan awal di klien hanya untuk kenyamanan; validasi sesungguhnya di server.
      let message: string | undefined;
      if (!(ALLOWED_EXTENSIONS as readonly string[]).includes(ext)) message = "Tipe file tidak didukung.";
      else if (file.size > maxBytes) message = `Melebihi batas ${formatBytes(maxBytes)}.`;
      const isImage = file.type.startsWith("image/");
      return {
        id: crypto.randomUUID(),
        file,
        previewUrl: isImage && !message ? URL.createObjectURL(file) : null,
        alt: "",
        status: message ? "error" : "ready",
        progress: 0,
        message,
      };
    });
    setItems((prev) => [...prev, ...next]);
  }

  function remove(id: string) {
    setItems((prev) => {
      const item = prev.find((i) => i.id === id);
      if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  }

  async function uploadAll() {
    setBusy(true);
    let anySuccess = false;
    for (const item of itemsRef.current.filter((i) => i.status === "ready")) {
      update(item.id, { status: "uploading", progress: 0 });
      const result = await uploadFile(item.file, item.alt, (progress) => update(item.id, { progress }));
      if (result.ok && result.asset) {
        anySuccess = true;
        update(item.id, { status: "done", progress: 100 });
        onUploaded?.(result.asset);
      } else {
        update(item.id, { status: "error", message: result.message });
      }
    }
    setBusy(false);
    if (anySuccess) router.refresh();
  }

  const readyCount = items.filter((i) => i.status === "ready").length;
  const finished = items.length > 0 && items.every((i) => i.status === "done" || i.status === "error");

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-card border-2 border-dashed px-6 py-8 text-center transition-colors duration-200",
          dragging ? "border-prakovi-cyan bg-prakovi-cyan/5" : "border-border-subtle bg-prakovi-canvas",
        )}
      >
        <ImageUp aria-hidden className="size-8 text-prakovi-cyan" />
        <p className="text-sm">
          Seret file ke sini, atau{" "}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="font-semibold text-prakovi-cyan-text underline underline-offset-4"
          >
            pilih dari perangkat
          </button>
        </p>
        <p className="text-sm text-text-muted">
          JPG, PNG, WebP, SVG, atau PDF · maks. {formatBytes(maxBytes)} per file. Gambar otomatis dikonversi ke WebP dan
          metadata (EXIF/lokasi) dihapus.
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT_ATTR}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {items.length > 0 && (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="flex flex-col gap-3 rounded-card border border-border-subtle bg-prakovi-surface p-3 sm:flex-row sm:items-center">
              <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-btn bg-prakovi-canvas">
                {item.previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- pratinjau lokal (blob URL), bukan aset situs
                  <img
                    src={item.previewUrl}
                    alt=""
                    className="size-full object-cover"
                    onError={() => update(item.id, { previewUrl: null })}
                  />
                ) : (
                  <FileText aria-hidden className="size-6 text-text-muted" />
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <p className="truncate text-sm font-medium text-prakovi-navy">
                  {item.file.name} <span className="font-normal text-text-muted">· {formatBytes(item.file.size)}</span>
                </p>
                {item.status === "ready" && item.previewUrl && (
                  <>
                    <label htmlFor={`alt-${item.id}`} className="sr-only">
                      Teks alternatif untuk {item.file.name}
                    </label>
                    <input
                      id={`alt-${item.id}`}
                      value={item.alt}
                      maxLength={300}
                      onChange={(e) => update(item.id, { alt: e.target.value })}
                      placeholder="Teks alternatif (deskripsi gambar untuk pembaca layar)"
                      className="h-9 w-full rounded-btn border border-border-subtle px-3 text-sm text-prakovi-navy"
                    />
                  </>
                )}
                {item.status === "uploading" && (
                  <div className="h-2 overflow-hidden rounded-full bg-border-subtle" role="progressbar" aria-valuenow={item.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Mengunggah ${item.file.name}`}>
                    <div className="h-full bg-prakovi-cyan transition-[width] duration-200" style={{ width: `${item.progress}%` }} />
                  </div>
                )}
                {item.status === "done" && (
                  <p className="flex items-center gap-1.5 text-sm text-prakovi-cyan-text">
                    <CheckCircle2 aria-hidden className="size-4" /> Berhasil diunggah
                  </p>
                )}
                {item.status === "error" && (
                  <p role="alert" className="flex items-center gap-1.5 text-sm text-prakovi-magenta-text">
                    <XCircle aria-hidden className="size-4 shrink-0" /> {item.message}
                  </p>
                )}
              </div>
              {item.status === "uploading" ? (
                <Loader2 aria-hidden className="size-5 animate-spin text-text-muted" />
              ) : (
                <Button variant="ghost" size="sm" onClick={() => remove(item.id)} disabled={busy} aria-label={`Hapus ${item.file.name} dari daftar`}>
                  <X aria-hidden className="size-4" />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}

      {items.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {(busy || readyCount > 0) && (
            <Button onClick={uploadAll} disabled={busy}>
              {busy ? "Mengunggah…" : `Unggah ${readyCount} file`}
            </Button>
          )}
          {finished && (
            <Button variant="secondary" onClick={() => setItems([])}>
              Bersihkan daftar
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
