import { cn } from "@/lib/cn";

type Tone = "error" | "success" | "info";

const tones: Record<Tone, string> = {
  error: "border-prakovi-magenta bg-prakovi-magenta/5 text-prakovi-magenta-text",
  success: "border-prakovi-cyan bg-prakovi-cyan/5 text-prakovi-cyan-text",
  info: "border-prakovi-gold bg-prakovi-gold/10 text-prakovi-gold-text",
};

export function Alert({ tone = "info", children, className }: { tone?: Tone; children: React.ReactNode; className?: string }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("rounded-btn border-l-4 px-4 py-3 text-sm font-medium", tones[tone], className)}
    >
      {children}
    </div>
  );
}
