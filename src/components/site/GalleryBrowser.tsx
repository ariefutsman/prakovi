"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export type GalleryItem = {
  id: string;
  title: string;
  artist: string;
  category: string;
  year: number | null;
  imageUrl: string;
  imageAlt: string;
  width: number | null;
  height: number | null;
};

const STEP = 24;

/** Galeri /karya: filter kategori (tombol aria-pressed), masonry, "tampilkan lebih banyak", dan lightbox. */
export function GalleryBrowser({ items }: { items: GalleryItem[] }) {
  const categories = useMemo(() => [...new Set(items.map((i) => i.category))].sort((a, b) => a.localeCompare(b, "id")), [items]);
  const [category, setCategory] = useState<string | null>(null);
  const [visible, setVisible] = useState(STEP);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const triggers = useRef(new Map<string, HTMLButtonElement>());

  const filtered = useMemo(() => (category ? items.filter((i) => i.category === category) : items), [items, category]);
  const shown = filtered.slice(0, visible);

  const choose = (c: string | null) => {
    setCategory(c);
    setVisible(STEP);
  };

  const close = useCallback(() => {
    // Kembalikan fokus ke karya yang terakhir dilihat di lightbox (penting untuk pengguna keyboard).
    const id = openIndex !== null ? filtered[openIndex]?.id : undefined;
    setOpenIndex(null);
    if (id) requestAnimationFrame(() => triggers.current.get(id)?.focus());
  }, [filtered, openIndex]);

  return (
    <>
      {categories.length > 1 && (
        <div role="group" aria-label="Saring berdasarkan kategori" className="mb-10 flex flex-wrap gap-2">
          {[null, ...categories].map((c) => {
            const active = category === c;
            return (
              <button
                key={c ?? "semua"}
                type="button"
                aria-pressed={active}
                onClick={() => choose(c)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors",
                  active ? "border-prakovi-navy bg-prakovi-navy text-white" : "border-border-subtle bg-white text-prakovi-navy hover:border-prakovi-navy",
                )}
              >
                {c ?? "Semua"}
              </button>
            );
          })}
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {filtered.length} karya{category ? ` dalam kategori ${category}` : ""}.
      </p>

      <ul className="columns-1 gap-5 min-[420px]:columns-2 md:columns-3 lg:columns-4 [&>li]:mb-5">
        {shown.map((art, index) => (
          <li key={art.id} className="break-inside-avoid">
            <figure className="group overflow-hidden rounded-card border border-border-subtle bg-white">
              <button
                type="button"
                ref={(el) => {
                  if (el) triggers.current.set(art.id, el);
                  else triggers.current.delete(art.id);
                }}
                onClick={() => setOpenIndex(index)}
                className="block w-full overflow-hidden focus-visible:outline-offset-[-4px]"
                aria-label={`Perbesar karya "${art.title}" oleh ${art.artist}`}
              >
                <Image
                  src={art.imageUrl}
                  alt={art.imageAlt}
                  width={art.width ?? 800}
                  height={art.height ?? 800}
                  sizes="(min-width: 1024px) 300px, (min-width: 768px) 33vw, (min-width: 420px) 50vw, 100vw"
                  className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              </button>
              <figcaption className="border-t border-border-subtle px-4 py-3">
                <span className="block font-heading text-sm font-bold text-prakovi-navy">{art.title}</span>
                <span className="block text-sm text-text-muted">
                  {art.artist}
                  {art.year ? ` · ${art.year}` : ""}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      {filtered.length > visible && (
        <div className="mt-10 text-center">
          <Button variant="secondary" onClick={() => setVisible((v) => v + STEP)}>
            Tampilkan lebih banyak ({filtered.length - visible} lagi)
          </Button>
        </div>
      )}

      {openIndex !== null && filtered[openIndex] && (
        <Lightbox
          items={filtered}
          index={openIndex}
          onIndex={(i) => {
            setOpenIndex(i);
            // Pastikan karya yang sedang dilihat ikut tampil di grid saat lightbox ditutup.
            setVisible((v) => Math.max(v, i + 1));
          }}
          onClose={close}
        />
      )}
    </>
  );
}

function Lightbox({ items, index, onIndex, onClose }: { items: GalleryItem[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const art = items[index]!;
  const count = items.length;
  const prev = () => onIndex((index - 1 + count) % count);
  const next = () => onIndex((index + 1) % count);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    // Kunci gulir halaman di belakang lightbox.
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevOverflow;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="lightbox-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        if (count < 2) return;
        if (e.key === "ArrowLeft") prev();
        if (e.key === "ArrowRight") next();
      }}
      onClick={(e) => {
        // Klik di area gelap (bukan konten) menutup lightbox.
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-prakovi-navy-deep/95 p-0 text-white backdrop:bg-transparent"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <p className="text-sm text-white/75" aria-live="polite">
            {index + 1} / {count}
          </p>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="inline-flex size-11 items-center justify-center rounded-btn text-white hover:bg-white/10 focus-visible:outline-white"
          >
            <X aria-hidden className="size-6" />
            <span className="sr-only">Tutup</span>
          </button>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20" onClick={(e) => e.target === e.currentTarget && onClose()}>
          <div className="relative h-full w-full max-w-5xl">
            <Image key={art.id} src={art.imageUrl} alt={art.imageAlt} fill sizes="100vw" className="object-contain" />
          </div>
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={prev}
                className="absolute left-2 top-1/2 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-white sm:left-4"
              >
                <ChevronLeft aria-hidden className="size-6" />
                <span className="sr-only">Karya sebelumnya</span>
              </button>
              <button
                type="button"
                onClick={next}
                className="absolute right-2 top-1/2 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-white sm:right-4"
              >
                <ChevronRight aria-hidden className="size-6" />
                <span className="sr-only">Karya berikutnya</span>
              </button>
            </>
          )}
        </div>

        <div className="px-4 py-5 text-center sm:px-6">
          <h2 id="lightbox-title" className="font-heading text-lg font-bold text-white">
            {art.title}
          </h2>
          <p className="mt-1 text-sm text-white/80">
            {[art.artist, art.category, art.year].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>
    </dialog>
  );
}
