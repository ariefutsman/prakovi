import { BezierCurve } from "@/components/site/Decor";

type Stat = { id: string; value: string; label: string };

/** Trust Bar (design system 6.3): latar navy, angka emas (≈7.7:1), label putih. Semua data dari admin. */
export function MetricsBar({ stats }: { stats: Stat[] }) {
  if (stats.length === 0) return null;
  return (
    <section aria-labelledby="metrics-title" className="relative overflow-hidden bg-prakovi-navy">
      <h2 id="metrics-title" className="sr-only">
        PRAKOVI dalam angka
      </h2>
      <BezierCurve
        tone="text-white/15"
        nodeFill="#14213D"
        handles={false}
        className="absolute inset-x-0 bottom-0 h-10 w-full"
        points={[
          [4, 150],
          [120, 30],
          [280, 210],
          [396, 60],
        ]}
      />
      <dl className="relative mx-auto grid max-w-7xl grid-cols-2 gap-y-10 px-4 py-12 sm:px-6 lg:grid-cols-4 lg:px-8 lg:py-14">
        {stats.map((s, i) => (
          <div
            key={s.id}
            className={
              "flex flex-col-reverse gap-2 px-3 text-center lg:px-6 " +
              // Garis pemisah vertikal antar-angka di desktop.
              (i > 0 ? "lg:border-l lg:border-white/15" : "")
            }
          >
            <dt className="text-sm font-medium text-white/85 sm:text-base">{s.label}</dt>
            <dd className="font-heading text-3xl font-extrabold tracking-tight text-prakovi-gold sm:text-4xl">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
