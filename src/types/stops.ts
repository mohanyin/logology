import type { Tile } from "@/utils/tiles";

/** One purchasable option on the Add Tile stop. */
export interface AddTileOffer {
  id: string;
  kind: "single" | "bundle";
  tiles: Tile[];
  taken: boolean;
}

/** One tile dropped on the Remove Tile stop, with where it landed. */
export interface ScatteredTile extends Tile {
  /** Center position within the drop area, in percent. */
  x: number;
  y: number;
  /** Rotation in degrees. */
  rotate: number;
}
