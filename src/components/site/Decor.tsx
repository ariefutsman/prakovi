import { cn } from "@/lib/cn";

/*
 * Motif dekoratif design system (Bagian 2): kurva bezier + anchor point dan rana kamera geometris.
 * Semuanya murni dekorasi: aria-hidden, tidak menerima fokus, dan tidak memengaruhi layout (pakai absolute di pemanggil).
 */

type Point = readonly [number, number];

type BezierProps = {
  className?: string;
  /** Kelas warna garis (stroke memakai currentColor), mis. "text-prakovi-cyan". */
  tone?: string;
  /** Titik awal, dua titik kontrol, titik akhir (koordinat viewBox 0–400 × 0–200). */
  points?: readonly [Point, Point, Point, Point];
  /** Tampilkan garis "handle" dari anchor ke titik kontrol seperti di software vektor. */
  handles?: boolean;
  /** Warna isi node anchor (default putih). */
  nodeFill?: string;
};

export function BezierCurve({
  className,
  tone = "text-prakovi-navy",
  points = [
    [8, 170],
    [120, 10],
    [260, 190],
    [392, 30],
  ],
  handles = true,
  nodeFill = "#ffffff",
}: BezierProps) {
  const [p0, c1, c2, p1] = points;
  const d = `M${p0[0]} ${p0[1]} C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p1[0]} ${p1[1]}`;
  const node = (p: Point, key: string) => (
    <rect key={key} x={p[0] - 4} y={p[1] - 4} width={8} height={8} fill={nodeFill} stroke="currentColor" strokeWidth={1.25} />
  );
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 400 200"
      fill="none"
      preserveAspectRatio="none"
      className={cn("pointer-events-none", tone, className)}
    >
      {handles && (
        <g stroke="currentColor" strokeWidth={1} strokeDasharray="3 3" opacity={0.7}>
          <line x1={p0[0]} y1={p0[1]} x2={c1[0]} y2={c1[1]} />
          <line x1={p1[0]} y1={p1[1]} x2={c2[0]} y2={c2[1]} />
          <circle cx={c1[0]} cy={c1[1]} r={3} fill="currentColor" />
          <circle cx={c2[0]} cy={c2[1]} r={3} fill="currentColor" />
        </g>
      )}
      <path d={d} stroke="currentColor" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      {node(p0, "a")}
      {node(p1, "b")}
    </svg>
  );
}

/**
 * Rana kamera (aperture) dari 6 bilah segitiga berwarna, terinspirasi ikon logo.
 * Titik pusat bilah sedikit digeser agar terbentuk "lubang" heksagon di tengah.
 */
export function ApertureMark({ className, ringClassName = "text-prakovi-navy" }: { className?: string; ringClassName?: string }) {
  const colors = ["#E63946", "#14213D", "#2A9D8F", "#F4A261", "#E63946", "#2A9D8F"];
  const R = 90;
  const r = 30; // jari-jari lubang tengah
  const pt = (radius: number, deg: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(100 + radius * Math.cos(a)).toFixed(2)},${(100 + radius * Math.sin(a)).toFixed(2)}`;
  };
  return (
    <svg aria-hidden focusable="false" viewBox="0 0 200 200" className={cn("pointer-events-none", className)}>
      {colors.map((fill, i) => {
        const a = i * 60;
        return <polygon key={i} points={`${pt(R, a)} ${pt(R, a + 60)} ${pt(r, a + 75)} ${pt(r, a + 15)}`} fill={fill} />;
      })}
      <circle cx={100} cy={100} r={R + 6} fill="none" stroke="currentColor" strokeWidth={1.5} className={ringClassName} />
    </svg>
  );
}

/** Blok geometris bersudut tajam sebagai aksen latar (bukan blob bulat). */
export function GeoShard({ className }: { className?: string }) {
  return (
    <svg aria-hidden focusable="false" viewBox="0 0 100 100" preserveAspectRatio="none" className={cn("pointer-events-none", className)}>
      <polygon points="0,18 72,0 100,64 30,100" fill="currentColor" />
    </svg>
  );
}
