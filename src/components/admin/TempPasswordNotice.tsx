"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";

// Password sementara hanya ditampilkan sekali; tidak disimpan dalam bentuk asli di mana pun.
export function TempPasswordNotice({ email, password, onClose }: { email: string; password: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <Alert tone="info" className="space-y-3">
      <p>
        Kata sandi sementara untuk <strong>{email}</strong>. Sampaikan lewat jalur aman; pengguna wajib menggantinya
        saat masuk. Kata sandi ini <strong>tidak akan ditampilkan lagi</strong>.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <code className="rounded-btn bg-prakovi-surface px-3 py-2 font-mono text-base text-prakovi-navy">{password}</code>
        <Button
          size="sm"
          variant="secondary"
          onClick={async () => {
            await navigator.clipboard.writeText(password);
            setCopied(true);
          }}
        >
          {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
          {copied ? "Tersalin" : "Salin"}
        </Button>
        <Button size="sm" variant="ghost" onClick={onClose}>
          Tutup
        </Button>
      </div>
    </Alert>
  );
}
