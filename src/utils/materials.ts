import { MATERIAL_GILDED_COST, MATERIAL_WILD_COST } from "@/utils/constants";
import type { MaterialId } from "@/utils/tiles";

export interface MaterialInfo {
  /** Display name, e.g. on the vendor card. */
  label: string;
  /** Extra gold on top of the base tile price. */
  priceAddon: number;
  /** Tile body fill, replacing the classic blue-800. */
  bodyFill: string;
}

/** The classic tile's body color (blue-800). */
export const CLASSIC_BODY_FILL = "#1d1f35";

export const MATERIALS: Record<MaterialId, MaterialInfo> = {
  gilded: {
    label: "Gilded",
    priceAddon: MATERIAL_GILDED_COST,
    bodyFill: "#5b2b1b", // orange-800
  },
  wild: {
    label: "Wild",
    priceAddon: MATERIAL_WILD_COST,
    bodyFill: "#2e391b", // green-800
  },
};
