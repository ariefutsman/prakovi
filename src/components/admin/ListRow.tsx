import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/cn";

const ACCENT_DOT = { MAGENTA: "bg-prakovi-magenta", CYAN: "bg-prakovi-cyan", GOLD: "bg-prakovi-gold" } as const;

type Props = {
  title: string;
  subtitle?: string | null;
  imageUrl?: string | null;
  /** true = tampilkan kotak gambar (placeholder jika kosong). */
  withImage?: boolean;
  accent?: keyof typeof ACCENT_DOT;
  status?: "DRAFT" | "PUBLISHED";
  badges?: React.ReactNode;
  actions: React.ReactNode;
};

/** Tampilan baris standar untuk daftar konten admin. */
export function ListRow({ title, subtitle, imageUrl, withImage, accent, status, badges, actions }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
      {withImage && (
        <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-btn bg-prakovi-canvas">
          {imageUrl ? (
            <Image src={imageUrl} alt="" fill sizes="48px" className="object-cover" unoptimized={imageUrl.endsWith(".svg")} />
          ) : (
            <ImageIcon aria-hidden className="size-5 text-text-muted" />
          )}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 font-medium text-prakovi-navy">
          {accent && <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", ACCENT_DOT[accent])} />}
          <span className="truncate">{title}</span>
        </p>
        {subtitle && <p className="line-clamp-1 text-sm text-text-muted">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {status && (
          <Badge tone={status === "PUBLISHED" ? "cyan" : "neutral"} variant="soft">
            {status === "PUBLISHED" ? "Tayang" : "Draf"}
          </Badge>
        )}
        {badges}
      </div>
      <div className="flex shrink-0 gap-1">{actions}</div>
    </div>
  );
}
