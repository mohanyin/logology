import {
  BASE_GOAL_SCORE,
  BASE_ROUND_COUNT,
  BETWEEN_ROUND_STOPS,
  BOARD_TILE_COUNT,
  GOLD_PER_REROLL,
  GRID_SIZE,
  SCORE_SCALING_FACTOR,
  SHUFFLES_PER_ROUND,
  STARTING_GOLD,
  TILE_REMOVE_BASE_COST,
  TILE_REMOVE_COST_INCREASE,
  TILE_RESTOCK_COST,
} from "@/utils/constants";
import { atom, getDefaultStore } from "jotai";
import type { Powerup } from "@/types/powerups";
import type { AddTileOffer, ScatteredTile } from "@/types/stops";
import { createStartingTiles, shuffleTiles, type Tile } from "@/utils/tiles";
import { router } from "@/router";

export const roundAtom = atom(0);

export const scoreAtom = atom(0);

export const wordsRemainingAtom = atom(BASE_ROUND_COUNT);

export const shufflesRemainingAtom = atom(SHUFFLES_PER_ROUND);

export const goldAtom = atom(STARTING_GOLD);

/** Deals the opening board off the top of a freshly shuffled bag. */
export const dealBoard = (tiles: Tile[]): (Tile | null)[][] =>
  Array.from({ length: GRID_SIZE }, (_, i) =>
    Array.from(
      { length: GRID_SIZE },
      (_, j) => tiles[GRID_SIZE * i + j] ?? null,
    ),
  );

const initialTiles = createStartingTiles();

export const tilesAtom = atom(initialTiles);

/** Index of the next tile to be drawn from the bag. */
export const nextTileAtom = atom(BOARD_TILE_COUNT);

/**
 * The tiles currently on the board. Not derivable from the bag: cells are
 * replaced from the draw cursor as words are played, shuffled in place, and
 * left null once the bag runs dry.
 */
export const boardAtom = atom<(Tile | null)[][]>(dealBoard(initialTiles));

/** The powerups this shop visit is offering, so a reload cannot reroll them. */
export const shopOffersAtom = atom<Powerup[] | null>(null);

/** Price of the next restock. Climbs per reroll, resets each shop visit. */
export const rerollCostAtom = atom(GOLD_PER_REROLL);

/** Price of the peddler's next restock. Resets each visit, like the shop's. */
export const peddlerRestockCostAtom = atom(TILE_RESTOCK_COST);

/** Add Tile stop offers for this visit, so a reload cannot reroll them. */
export const addTileOffersAtom = atom<AddTileOffer[] | null>(null);

/** Tiles dropped on the Remove Tile stop for this visit. */
export const removeTileOffersAtom = atom<ScatteredTile[] | null>(null);

/** The random stop (after the shop) for this between-rounds phase. */
export const roundStopAtom = atom<string | null>(null);

/** Total tiles removed this run. Drives the permanent removal price. */
export const tileRemovalsAtom = atom(0);

/** Price of the next tile removal: climbs with every removal, never resets. */
export const tileRemovalCostAtom = atom(
  (get) =>
    TILE_REMOVE_BASE_COST + TILE_REMOVE_COST_INCREASE * get(tileRemovalsAtom),
);

const resetRound = () => {
  const store = getDefaultStore();
  store.set(scoreAtom, 0);
  store.set(wordsRemainingAtom, BASE_ROUND_COUNT);
  store.set(shufflesRemainingAtom, SHUFFLES_PER_ROUND);
  const tiles = shuffleTiles(store.get(tilesAtom));
  store.set(tilesAtom, tiles);
  store.set(nextTileAtom, BOARD_TILE_COUNT);
  store.set(boardAtom, dealBoard(tiles));
  store.set(playedWordsAtom, []);
  store.set(shopOffersAtom, null);
  store.set(rerollCostAtom, GOLD_PER_REROLL);
  store.set(peddlerRestockCostAtom, TILE_RESTOCK_COST);
  store.set(addTileOffersAtom, null);
  store.set(removeTileOffersAtom, null);
  store.set(roundStopAtom, null);
};

/**
 * Leave the shop for this round's random stop. Picked once per round and
 * remembered until the next round starts, so back-navigation cannot reroll
 * a more favorable stop.
 */
export const continueToStop = () => {
  const store = getDefaultStore();
  const current = store.get(roundStopAtom);
  const stop =
    BETWEEN_ROUND_STOPS.find((s) => s.id === current) ??
    BETWEEN_ROUND_STOPS[Math.floor(Math.random() * BETWEEN_ROUND_STOPS.length)];
  store.set(roundStopAtom, stop.id);
  router.navigate({ to: stop.path });
};

/** Advance to the next round, keeping gold and powerups. */
export const startGame = () => {
  const store = getDefaultStore();
  resetRound();
  store.set(roundAtom, (prev) => prev + 1);
  router.navigate({ to: "/" });
};

/** Start a whole new run from round one, dropping gold and powerups. */
export const restartRun = () => {
  const store = getDefaultStore();
  resetRound();
  store.set(roundAtom, 0);
  store.set(goldAtom, STARTING_GOLD);
  store.set(powerupsAtom, []);
  store.set(tileRemovalsAtom, 0);
  const tiles = createStartingTiles();
  store.set(tilesAtom, tiles);
  store.set(boardAtom, dealBoard(tiles));
  router.navigate({ to: "/" });
};

/** The tiles still undrawn, in the order they will be dealt. */
export const remainingTileListAtom = atom((get) =>
  get(tilesAtom).slice(get(nextTileAtom)),
);

/** How many tiles are still undrawn. */
export const remainingTilesAtom = atom(
  (get) => get(remainingTileListAtom).length,
);

/** Active powerups for the current game. Hardcoded for now. */
export const powerupsAtom = atom<Powerup[]>([]);

/** Words played so far in the current challenge. */
export const playedWordsAtom = atom<string[]>([]);

export const goalAtom = atom((get) => {
  const round = get(roundAtom);
  const rawGoal =
    BASE_GOAL_SCORE *
    Math.pow(SCORE_SCALING_FACTOR, round) *
    Math.sqrt(round + 1);
  const goalDigits = Math.floor(rawGoal).toString().length;
  return (
    Math.floor(rawGoal / Math.pow(10, goalDigits - 2)) *
    Math.pow(10, goalDigits - 2)
  );
});
