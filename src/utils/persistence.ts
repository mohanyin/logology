import { getDefaultStore } from "jotai";
import {
  addTileOffersAtom,
  boardAtom,
  goldAtom,
  nextTileAtom,
  peddlerRestockCostAtom,
  playedWordsAtom,
  powerupsAtom,
  removeTileOffersAtom,
  rerollCostAtom,
  roundAtom,
  roundStopAtom,
  scoreAtom,
  shopOffersAtom,
  shufflesRemainingAtom,
  tileRemovalsAtom,
  tilesAtom,
  wordsRemainingAtom,
} from "@/atoms/game";
import { createPowerup } from "@/powerups/index";
import type { PowerupState } from "@/types/powerups";
import {
  BETWEEN_ROUND_STOPS,
  BOARD_TILE_COUNT,
  GRID_SIZE,
  TILE_RESTOCK_COST,
} from "@/utils/constants";
import type { AddTileOffer, ScatteredTile } from "@/types/stops";
import type { Tile } from "@/utils/tiles";

const SAVE_VERSION = 3;
const STORAGE_KEY = "logology.run";

interface SavedPowerup {
  name: string;
  state?: PowerupState;
}

interface SavedRun {
  version: number;
  round: number;
  score: number;
  gold: number;
  wordsRemaining: number;
  shufflesRemaining: number;
  tiles: Tile[];
  nextTile: number;
  /** Flat, row-major. null where the bag ran dry. */
  board: (Tile | null)[];
  playedWords: string[];
  /** Ordered — scoring reports powerups by index into this array. */
  powerups: SavedPowerup[];
  shopOffers: string[] | null;
  rerollCost: number;
  /** The peddler's current restock price. */
  peddlerRestockCost: number;
  /** Total tiles removed this run; drives the permanent removal price. */
  tileRemovals: number;
  /** Add Tile stop offers, if the run was saved there. */
  addTileOffers: AddTileOffer[] | null;
  /** Tiles dropped on the Remove Tile stop, if the run was saved there. */
  removeTileOffers: ScatteredTile[] | null;
  /** The random stop picked for this between-rounds phase, once past the shop. */
  roundStop: string | null;
}

/**
 * Snapshots the current run to storage.
 *
 * Called explicitly rather than by subscribing to the atoms: powerups mutate
 * their state in place without ever replacing the array in powerupsAtom, so
 * there is no atom write that marks a powerup bonus changing.
 */
export function saveRun(): void {
  const store = getDefaultStore();
  const offers = store.get(shopOffersAtom);

  const run: SavedRun = {
    version: SAVE_VERSION,
    round: store.get(roundAtom),
    score: store.get(scoreAtom),
    gold: store.get(goldAtom),
    wordsRemaining: store.get(wordsRemainingAtom),
    shufflesRemaining: store.get(shufflesRemainingAtom),
    tiles: store.get(tilesAtom),
    nextTile: store.get(nextTileAtom),
    board: store.get(boardAtom).flat(),
    playedWords: store.get(playedWordsAtom),
    powerups: store.get(powerupsAtom).map((p) => ({
      name: p.name,
      state: p.getState?.(),
    })),
    shopOffers: offers ? offers.map((p) => p.name) : null,
    rerollCost: store.get(rerollCostAtom),
    peddlerRestockCost: store.get(peddlerRestockCostAtom),
    tileRemovals: store.get(tileRemovalsAtom),
    addTileOffers: store.get(addTileOffersAtom),
    removeTileOffers: store.get(removeTileOffersAtom),
    roundStop: store.get(roundStopAtom),
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(run));
  } catch {
    // Private browsing or a full quota. Not worth interrupting play over.
  }
}

export function clearRun(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

const isMaterial = (m: unknown): m is Tile["material"] =>
  m === undefined || m === "gilded" || m === "wild";

const isTile = (t: unknown): t is Tile =>
  typeof t === "object" &&
  t !== null &&
  typeof (t as Tile).letter === "string" &&
  Number.isFinite((t as Tile).points) &&
  isMaterial((t as Tile).material);

const isAddTileOffer = (o: unknown): o is AddTileOffer =>
  typeof o === "object" &&
  o !== null &&
  typeof (o as AddTileOffer).id === "string" &&
  ((o as AddTileOffer).kind === "single" ||
    (o as AddTileOffer).kind === "bundle") &&
  Array.isArray((o as AddTileOffer).tiles) &&
  (o as AddTileOffer).tiles.every(isTile) &&
  typeof (o as AddTileOffer).taken === "boolean";

const isScatteredTile = (t: unknown): t is ScatteredTile =>
  isTile(t) &&
  Number.isFinite((t as ScatteredTile).x) &&
  Number.isFinite((t as ScatteredTile).y) &&
  Number.isFinite((t as ScatteredTile).rotate);

function parse(raw: string): SavedRun | null {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;

  const run = data as SavedRun;
  if (run.version !== SAVE_VERSION) return null;

  const numbers = [
    run.round,
    run.score,
    run.gold,
    run.wordsRemaining,
    run.shufflesRemaining,
    run.nextTile,
    run.rerollCost,
  ];
  if (!numbers.every((n) => Number.isFinite(n))) return null;

  if (!Array.isArray(run.tiles) || !run.tiles.every(isTile)) return null;
  if (!Array.isArray(run.board) || run.board.length !== BOARD_TILE_COUNT) {
    return null;
  }
  if (!run.board.every((t) => t === null || isTile(t))) return null;
  if (!Array.isArray(run.playedWords)) return null;
  if (!Array.isArray(run.powerups)) return null;

  // New-in-v3 fields normalize here so a save written before an atom existed
  // still restores with defaults instead of tripping the setters below.
  const tileRemovals = Number.isFinite(run.tileRemovals) ? run.tileRemovals : 0;
  const addTileOffers = run.addTileOffers ?? null;
  const removeTileOffers = run.removeTileOffers ?? null;
  const roundStop = run.roundStop ?? null;
  const peddlerRestockCost = Number.isFinite(run.peddlerRestockCost)
    ? run.peddlerRestockCost
    : TILE_RESTOCK_COST;

  if (addTileOffers !== null && !addTileOffers.every(isAddTileOffer)) {
    return null;
  }
  if (removeTileOffers !== null && !removeTileOffers.every(isScatteredTile)) {
    return null;
  }
  if (
    roundStop !== null &&
    !BETWEEN_ROUND_STOPS.some((s) => s.id === roundStop)
  ) {
    return null;
  }

  return {
    ...run,
    tileRemovals,
    addTileOffers,
    removeTileOffers,
    roundStop,
    peddlerRestockCost,
  };
}

/**
 * Restores a saved run into the atoms. Returns false if there was nothing to
 * restore or the save no longer fits the code — a powerup that has since been
 * deleted or renamed, a bumped format — in which case the save is dropped and
 * play starts fresh.
 */
export function loadRun(): boolean {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return false;
  }
  if (!raw) return false;

  const run = parse(raw);
  if (!run) {
    clearRun();
    return false;
  }

  // Rebuild powerups before touching any atom, so an unknown name aborts the
  // whole restore rather than leaving the run half-applied.
  const powerups = [];
  for (const saved of run.powerups) {
    const powerup = createPowerup(saved.name, saved.state);
    if (!powerup) {
      clearRun();
      return false;
    }
    powerups.push(powerup);
  }

  const offers = [];
  for (const name of run.shopOffers ?? []) {
    const powerup = createPowerup(name);
    if (!powerup) {
      clearRun();
      return false;
    }
    offers.push(powerup);
  }

  const store = getDefaultStore();
  store.set(roundAtom, run.round);
  store.set(scoreAtom, run.score);
  store.set(goldAtom, run.gold);
  store.set(wordsRemainingAtom, run.wordsRemaining);
  store.set(shufflesRemainingAtom, run.shufflesRemaining);
  store.set(tilesAtom, run.tiles);
  store.set(nextTileAtom, run.nextTile);
  store.set(playedWordsAtom, run.playedWords);
  store.set(powerupsAtom, powerups);
  store.set(shopOffersAtom, run.shopOffers ? offers : null);
  store.set(rerollCostAtom, run.rerollCost);
  store.set(peddlerRestockCostAtom, run.peddlerRestockCost);
  store.set(tileRemovalsAtom, run.tileRemovals);
  store.set(addTileOffersAtom, run.addTileOffers);
  store.set(removeTileOffersAtom, run.removeTileOffers);
  store.set(roundStopAtom, run.roundStop);

  const board = [];
  for (let i = 0; i < run.board.length; i += GRID_SIZE) {
    board.push(run.board.slice(i, i + GRID_SIZE));
  }
  store.set(boardAtom, board);

  return true;
}
