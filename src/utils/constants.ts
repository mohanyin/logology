export const GRID_SIZE = 4;
export const BOARD_TILE_COUNT = GRID_SIZE * GRID_SIZE;

export const BASE_ROUND_COUNT = 4;

export const BASE_GOAL_SCORE = 25;
export const SCORE_SCALING_FACTOR = 1.75;

export const SHOP_OPTIONS = 4;

export const STARTING_GOLD = 5;
/** Clearing a round pays a flat base plus a bonus per unused word. */
export const GOLD_PER_CHALLENGE = 4;
export const GOLD_PER_WORD_REMAINING = 1;
export const GOLD_PER_REROLL = 2;
export const GOLD_PER_REROLL_INCREASE = 1;

export const DISCARDS_PER_ROUND = 4;
export const SHUFFLES_PER_ROUND = 4;

export const MAX_POWERUPS = 8;

/** Chance any one vendor tile rolls a special material. */
export const MATERIAL_SPECIAL_CHANCE = 0.1;

/** Gilded tiles add this to their natural contribution. */
export const MATERIAL_GILDED_BONUS = 10;

/** Extra gold over the base tile price, per material. */
export const MATERIAL_GILDED_COST = 2;
export const MATERIAL_WILD_COST = 4;

/** Add Tile stop: single-tile offers, plus one discounted bundle. */
export const ADD_TILE_COUNT = 3;
export const TILE_BUNDLE_SIZE = 3;
export const TILE_ADD_COST = 3;
export const TILE_BUNDLE_COST = 7;

/** Tile Peddler restock: redraw the whole table. Climbs per use. */
export const TILE_RESTOCK_COST = 3;
export const TILE_RESTOCK_COST_INCREASE = 2;

/** Remove Tile stop: tiles pulled from the bag for this visit. */
export const REMOVE_TILE_OFFERS_COUNT = 10;
/** Removing gets pricier with every removal, for the whole run. */
export const TILE_REMOVE_BASE_COST = 3;
export const TILE_REMOVE_COST_INCREASE = 1;

/**
 * Between-rounds stops, visited after the shop. One is picked per round;
 * future screens just get appended here.
 */
export const BETWEEN_ROUND_STOPS = [
  { id: "add-tile", path: "/add-tile" },
  { id: "remove-tile", path: "/remove-tile" },
] as const;

/** Scoring animation: each step lasts DECAY x the previous, down to MIN. */
export const SCORE_STEP_BASE_MS = 400;
export const SCORE_STEP_DECAY = 0.8;
export const SCORE_STEP_MIN_MS = 50;
/** Beat held after the last step, before the score is committed. */
export const SCORE_SEQUENCE_HOLD_MS = 500;
export const SHAKE_DURATION_MS = 180;

/** Safety cap so a misbehaving retrigger powerup cannot stall a word. */
export const MAX_RETRIGGERS_PER_LETTER = 16;
