import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { BezierCurve } from "@/components/site/Decor";
import { JOIN_HREF } from "@/components/site/nav";

/** Banner penutup (design system 6.8): kotak navy dengan kurva bezier tipis cyan & emas. */
export function ClosingCta() {
  return (
    <section aria-labelledby="cta-title" className="px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-card bg-prakovi-navy px-6 py-14 sm:px-12 lg:px-16 lg:py-20">
        {/* Kurva hanya di area kosong (kanan & tepi bawah) agar tidak memotong teks. */}
        <BezierCurve
          tone="text-prakovi-gold"
          nodeFill="#14213D"
          className="absolute right-6 top-8 hidden h-40 w-1/3 lg:block"
          points={[
            [8, 30],
            [130, 210],
            [250, -10],
            [392, 150],
          ]}
        />
        <BezierCurve
          tone="text-prakovi-cyan"
          nodeFill="#14213D"
          handles={false}
          className="absolute inset-x-6 bottom-3 h-10 w-[calc(100%-3rem)] lg:bottom-6 lg:left-auto lg:right-6 lg:h-24 lg:w-1/2"
          points={[
            [8, 170],
            [140, 20],
            [260, 200],
            [392, 60],
          ]}
        />
        <div className="relative max-w-2xl">
          <p className="text-eyebrow uppercase text-prakovi-gold">Bergabung bersama PRAKOVI</p>
          <h2 id="cta-title" className="mt-4 text-3xl leading-tight font-bold text-white sm:text-section">
            Tumbuh bersama komunitas praktisi visual Indonesia.
          </h2>
          <p className="mt-5 text-lg text-white/85">
            Terbuka bagi praktisi, akademisi, maupun mahasiswa desain komunikasi visual yang ingin berkembang dan berjejaring.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={JOIN_HREF} size="lg" variant="inverse">
              Daftar Keanggotaan
              <ArrowRight aria-hidden className="size-4" />
            </ButtonLink>
            <ButtonLink
              href="/#kontak"
              size="lg"
              variant="outline-inverse"
            >
              Hubungi kami
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
