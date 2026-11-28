import type { Rarity } from "@/types/powerups";

/** Shared palette for powerup cards, chips and badges. */
export const rarityColors: Record<
  Rarity,
  { bg: string; border: string; badge: string }
> = {
  common: {
    bg: "bg-neutral-800/60",
    border: "border-neutral-600/40",
    badge: "bg-neutral-600 text-neutral-200",
  },
  uncommon: {
    bg: "bg-green-600/60",
    border: "border-green-400/40",
    badge: "bg-green-400 text-neutral-200",
  },
  rare: {
    bg: "bg-blue-600/60",
    border: "border-blue-400/40",
    badge: "bg-blue-400 text-neutral-200",
  },
  legendary: {
    bg: "bg-orange-600/60",
    border: "border-orange-400/40",
    badge: "bg-orange-400 text-neutral-200",
  },
};
