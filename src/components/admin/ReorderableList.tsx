"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import type { ActionResult } from "@/lib/action-result";
import { useToast } from "@/components/ui/Toast";

type Item = { id: string; label: string; content: React.ReactNode };

type Props = {
  items: Item[];
  /** Server action menerima id dalam urutan baru. */
  reorderAction: (ids: string[]) => Promise<ActionResult>;
  emptyText?: string;
};

/**
 * Daftar berurutan dengan tombol naik/turun (dapat dipakai dengan keyboard & pembaca layar,
 * tidak seperti drag-and-drop). Perubahan langsung tampil lalu disimpan; dikembalikan jika gagal.
 */
export function ReorderableList({ items, reorderAction, emptyText = "Belum ada data." }: Props) {
  const [order, setOrder] = useState(items);
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  // Sinkron dengan data server setelah tambah/hapus/edit (pola "derive state from props").
  const [prevItems, setPrevItems] = useState(items);
  if (items !== prevItems) {
    setPrevItems(items);
    setOrder(items);
  }

  function move(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= order.length) return;
    const previous = order;
    const next = [...order];
    [next[index], next[target]] = [next[target]!, next[index]!];
    setOrder(next);
    startTransition(async () => {
      const result = await reorderAction(next.map((i) => i.id));
      if (!result.ok) {
        setOrder(previous);
        toast.error(result.message);
      }
    });
  }

  if (order.length === 0) {
    return <p className="rounded-card border border-dashed border-border-subtle p-8 text-center text-sm text-text-muted">{emptyText}</p>;
  }

  const btn =
    "rounded-btn p-1.5 text-text-muted hover:bg-border-subtle hover:text-prakovi-navy disabled:pointer-events-none disabled:opacity-30";

  return (
    <ol className="divide-y divide-border-subtle overflow-hidden rounded-card border border-border-subtle bg-prakovi-surface shadow-card">
      {order.map((item, index) => (
        <li key={item.id} className="flex items-start gap-2 p-3 sm:items-center sm:p-4">
          <div className="flex shrink-0 flex-col sm:flex-row">
            <button type="button" className={btn} disabled={pending || index === 0} onClick={() => move(index, -1)} aria-label={`Naikkan ${item.label}`}>
              <ArrowUp aria-hidden className="size-4" />
            </button>
            <button
              type="button"
              className={btn}
              disabled={pending || index === order.length - 1}
              onClick={() => move(index, 1)}
              aria-label={`Turunkan ${item.label}`}
            >
              <ArrowDown aria-hidden className="size-4" />
            </button>
          </div>
          <div className="min-w-0 flex-1">{item.content}</div>
        </li>
      ))}
    </ol>
  );
}
