import { useCallback, useEffect } from "react";
import { useAtom } from "jotai";
import {
  goldAtom,
  removeTileOffersAtom,
  tileRemovalCostAtom,
  tileRemovalsAtom,
  tilesAtom,
} from "@/atoms/game";
import { saveRun } from "@/utils/persistence";
import { REMOVE_TILE_OFFERS_COUNT } from "@/utils/constants";
import {
  sampleTilesFromBag,
  isVowel,
  type Tile as TileType,
} from "@/utils/tiles";
import type { ScatteredTile } from "@/types/stops";
import Tile from "@/components/board/Tile";
import StopShell from "@/components/stops/StopShell";

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));

const jitter = (range: number) => (Math.random() * 2 - 1) * range;

/**
 * A loose 5x2 grid of cells, each tile landing near its cell center with a
 * random offset and tilt — arranged enough not to stack, random enough to
 * look dropped.
 */
function scatterSlot(index: number): Pick<ScatteredTile, "x" | "y" | "rotate"> {
  const COLS = 5;
  const ROWS = 2;
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  return {
    x: clamp(((col + 0.5) / COLS) * 100 + jitter(7), 8, 92),
    y: clamp(((row + 0.5) / ROWS) * 100 + jitter(10), 14, 86),
    rotate: jitter(24),
  };
}

function rollOffers(bag: TileType[]): ScatteredTile[] {
  return sampleTilesFromBag(bag, REMOVE_TILE_OFFERS_COUNT).map((tile, i) => ({
    ...tile,
    ...scatterSlot(i),
  }));
}

export default function RemoveTileStop() {
  const [offers, setOffers] = useAtom(removeTileOffersAtom);
  const [gold, setGold] = useAtom(goldAtom);
  const [cost] = useAtom(tileRemovalCostAtom);
  const [, setTileRemovals] = useAtom(tileRemovalsAtom);
  const [bag, setBag] = useAtom(tilesAtom);

  // Drop the pile once per visit and keep it in an atom, so a reload shows
  // the same tiles in the same spots.
  useEffect(() => {
    if (offers) return;
    setOffers(rollOffers(bag));
    saveRun();
    // The bag is only read to roll the pile; deliberate once-per-visit roll.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offers, setOffers]);

  const handleRemove = useCallback(
    (drop: ScatteredTile) => {
      if (gold < cost) return;
      setGold((prev) => prev - cost);
      setTileRemovals((prev) => prev + 1);
      setBag((prev) => {
        const i = prev.findIndex((tile) => tile.letter === drop.letter);
        return i === -1 ? prev : prev.filter((_, index) => index !== i);
      });
      setOffers((prev) => prev?.filter((tile) => tile !== drop) ?? prev);
      saveRun();
    },
    [cost, gold, setBag, setGold, setOffers, setTileRemovals],
  );

  const scattered = offers ?? [];
  const canAfford = gold >= cost;

  return (
    <StopShell title="Dropped Tiles">
      <p className="max-w-md text-sm text-neutral-600">
        A pile of tiles from your bag lies where they fell. Pay to be rid of
        them — the price climbs with every one you remove.
      </p>

      <div className="flex items-center gap-2">
        <span className="text-xl font-bold text-orange-400">{cost}g</span>
        <span className="text-sm text-neutral-600">to remove a tile</span>
      </div>

      <div className="relative h-72 w-full max-w-md rounded-xl border border-neutral-400 bg-neutral-200">
        {scattered.map((drop, index) => (
          <button
            key={index}
            type="button"
            onClick={() => handleRemove(drop)}
            style={{
              left: `${drop.x}%`,
              top: `${drop.y}%`,
              transform: `translate(-50%, -50%) rotate(${drop.rotate}deg)`,
            }}
            aria-label={`Remove tile ${drop.letter}, worth ${drop.points} ${isVowel(drop.letter) ? "multiplier" : "points"}, for ${cost} gold`}
            className={`absolute w-16 touch-none select-none ${
              canAfford ? "cursor-pointer" : "cursor-not-allowed opacity-60"
            }`}
          >
            <Tile
              letter={drop.letter}
              points={drop.points}
              material={drop.material}
            />
          </button>
        ))}

        {scattered.length === 0 && (
          <p className="absolute inset-0 flex items-center justify-center text-sm text-neutral-600">
            Nothing left to remove.
          </p>
        )}
      </div>
    </StopShell>
  );
}
