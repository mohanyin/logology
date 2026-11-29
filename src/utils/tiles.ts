import { MATERIAL_SPECIAL_CHANCE } from "@/utils/constants";

export interface Tile {
  letter: string;
  points: number;
  /** Absent on classic tiles; special materials change looks and scoring. */
  material?: MaterialId;
}

/** Special tile materials sold by the tile vendor. */
export type MaterialId = "gilded" | "wild";

export const VOWELS = new Set(["A", "E", "I", "O", "U"]);

export const isVowel = (letter: string): boolean =>
  VOWELS.has(letter.toUpperCase());

export type Letter = keyof typeof STARTING_TILE_CONFIG;

export const STARTING_TILE_CONFIG = {
  A: { count: 6, points: 1 },
  B: { count: 2, points: 3 },
  C: { count: 2, points: 3 },
  D: { count: 3, points: 2 },
  E: { count: 9, points: 1 },
  F: { count: 2, points: 4 },
  G: { count: 2, points: 2 },
  H: { count: 2, points: 4 },
  I: { count: 6, points: 1 },
  J: { count: 1, points: 8 },
  K: { count: 1, points: 5 },
  L: { count: 3, points: 1 },
  M: { count: 2, points: 3 },
  N: { count: 4, points: 1 },
  O: { count: 6, points: 1 },
  P: { count: 2, points: 3 },
  Q: { count: 1, points: 10 },
  R: { count: 4, points: 1 },
  S: { count: 3, points: 1 },
  T: { count: 4, points: 1 },
  U: { count: 3, points: 1 },
  V: { count: 2, points: 4 },
  W: { count: 2, points: 4 },
  X: { count: 1, points: 8 },
  Y: { count: 2, points: 4 },
  Z: { count: 1, points: 10 },
} as const;

export const createStartingTiles = (): Tile[] => {
  const tiles = Object.entries(STARTING_TILE_CONFIG).flatMap(
    ([letter, { count }]) =>
      Array(count).fill({
        letter,
        points: STARTING_TILE_CONFIG[letter as Letter].points,
      }),
  );
  return shuffleTiles(tiles);
};

export const shuffleTiles = (tiles: Tile[]): Tile[] => {
  const result = [...tiles];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

/** Draws `count` tiles using the starting bag's letter distribution. */
export function sampleTilesFromConfig(count: number): Tile[] {
  const pool = Object.entries(STARTING_TILE_CONFIG).flatMap(
    ([letter, { count: letterCount }]) =>
      Array<Letter>(letterCount).fill(letter as Letter),
  );
  return Array.from({ length: count }, () => {
    const letter = pool[Math.floor(Math.random() * pool.length)];
    return { letter, points: STARTING_TILE_CONFIG[letter].points };
  });
}

/**
 * Rolls a special material onto a freshly drawn vendor tile:
 * MATERIAL_SPECIAL_CHANCE to be special, split evenly between the two.
 */
export function rollTileMaterial(tile: Tile): Tile {
  if (Math.random() >= MATERIAL_SPECIAL_CHANCE) return tile;
  const material: MaterialId = Math.random() < 0.5 ? "gilded" : "wild";
  return { ...tile, material };
}

/** Draws `count` tiles without replacement from a bag. */
export function sampleTilesFromBag(bag: Tile[], count: number): Tile[] {
  const copy = [...bag];
  const drawn = Math.min(count, copy.length);
  for (let i = 0; i < drawn; i++) {
    const j = i + Math.floor(Math.random() * (copy.length - i));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, drawn);
}
