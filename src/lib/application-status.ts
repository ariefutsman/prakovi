import type { BadgeTone } from "@/components/ui/Badge";

export const APPLICATION_STATUSES = ["NEW", "IN_REVIEW", "ACCEPTED", "REJECTED"] as const;
export type ApplicationStatusKey = (typeof APPLICATION_STATUSES)[number];

export const APPLICATION_STATUS_LABEL: Record<ApplicationStatusKey, string> = {
  NEW: "Baru",
  IN_REVIEW: "Diproses",
  ACCEPTED: "Diterima",
  REJECTED: "Ditolak",
};

export const APPLICATION_STATUS_TONE: Record<ApplicationStatusKey, BadgeTone> = {
  NEW: "gold",
  IN_REVIEW: "navy",
  ACCEPTED: "cyan",
  REJECTED: "neutral",
};
