import { useCallback, useEffect } from "react";
import { useAtom } from "jotai";
import {
  addTileOffersAtom,
  goldAtom,
  peddlerRestockCostAtom,
  tilesAtom,
} from "@/atoms/game";
import { saveRun } from "@/utils/persistence";
import {
  ADD_TILE_COUNT,
  TILE_ADD_COST,
  TILE_BUNDLE_COST,
  TILE_BUNDLE_SIZE,
  TILE_RESTOCK_COST_INCREASE,
} from "@/utils/constants";
import { MATERIALS } from "@/utils/materials";
import { rollTileMaterial, sampleTilesFromConfig } from "@/utils/tiles";
import type { Tile as TileType } from "@/utils/tiles";
import type { AddTileOffer } from "@/types/stops";
import Tile from "@/components/board/Tile";
import Button from "@/components/ui/Button";
import StopShell from "@/components/stops/StopShell";

/** The bundle's saving over buying its tiles one at a time. */
const BUNDLE_SAVING = TILE_ADD_COST * TILE_BUNDLE_SIZE - TILE_BUNDLE_COST;

function rollOffers(): AddTileOffer[] {
  const singles: AddTileOffer[] = Array.from(
    { length: ADD_TILE_COUNT },
    (_, i) => ({
      id: `single-${i}`,
      kind: "single",
      tiles: [rollTileMaterial(sampleTilesFromConfig(1)[0])],
      taken: false,
    }),
  );
  return [
    ...singles,
    {
      id: "bundle",
      kind: "bundle",
      tiles: Array.from({ length: TILE_BUNDLE_SIZE }, () =>
        rollTileMaterial(sampleTilesFromConfig(1)[0]),
      ),
      taken: false,
    },
  ];
}

/** Extra gold a tile's material adds to whatever contains it. */
const materialAddon = (tile: TileType) =>
  tile.material ? MATERIALS[tile.material].priceAddon : 0;

const offerPrice = (offer: AddTileOffer) =>
  (offer.kind === "bundle" ? TILE_BUNDLE_COST : TILE_ADD_COST) +
  offer.tiles.reduce((sum, tile) => sum + materialAddon(tile), 0);

/** What the offer would cost if its tiles were bought one at a time. */
const offerFullPrice = (offer: AddTileOffer) =>
  offer.tiles.reduce(
    (sum, tile) => sum + TILE_ADD_COST + materialAddon(tile),
    0,
  );

const offerLabel = (offer: AddTileOffer) => {
  if (offer.kind === "bundle") return `Bundle · save ${BUNDLE_SAVING}g`;
  const material = offer.tiles[0].material;
  return material ? `${MATERIALS[material].label} tile` : "Tile";
};

export default function AddTileStop() {
  const [offers, setOffers] = useAtom(addTileOffersAtom);
  const [gold, setGold] = useAtom(goldAtom);
  const [, setTiles] = useAtom(tilesAtom);
  const [restockCost, setRestockCost] = useAtom(peddlerRestockCostAtom);

  // Roll once per visit and keep the result in an atom, so a reload shows
  // the same offers instead of handing out a free reroll.
  useEffect(() => {
    if (offers) return;
    setOffers(rollOffers());
    saveRun();
  }, [offers, setOffers]);

  const handleBuy = useCallback(
    (offer: AddTileOffer) => {
      const price = offerPrice(offer);
      if (offer.taken || gold < price) return;
      setGold((prev) => prev - price);
      setTiles((prev) => [...prev, ...offer.tiles]);
      setOffers(
        (prev) =>
          prev?.map((o) => (o.id === offer.id ? { ...o, taken: true } : o)) ??
          prev,
      );
      saveRun();
    },
    [gold, setGold, setOffers, setTiles],
  );

  // Redraw the whole table — taken offers reset, bought tiles stay bought.
  const handleRestock = useCallback(() => {
    if (gold < restockCost) return;
    setGold((prev) => prev - restockCost);
    setRestockCost((prev) => prev + TILE_RESTOCK_COST_INCREASE);
    setOffers(rollOffers());
    saveRun();
  }, [gold, restockCost, setGold, setOffers, setRestockCost]);

  return (
    <StopShell
      title="Tile Peddler"
      actions={
        <Button
          color="orange"
          count={restockCost}
          onClick={handleRestock}
          disabled={gold < restockCost}
        >
          Restock
        </Button>
      }
    >
      <p className="max-w-md text-sm text-neutral-600">
        Fresh tiles for the bag. The bundle is cheaper, but you take what you're
        given.
      </p>

      <div className="grid w-full max-w-md grid-cols-4 gap-3">
        {(offers ?? []).map((offer) => {
          const price = offerPrice(offer);
          const canAfford = gold >= price;
          const bundle = offer.kind === "bundle";

          return (
            <div
              key={offer.id}
              className="flex flex-col items-center gap-2 rounded-xl border border-neutral-400 bg-neutral-800 p-3"
            >
              <div className="flex items-center justify-center gap-1">
                {offer.tiles.map((tile, i) => (
                  <div
                    key={i}
                    className={bundle ? "w-9" : "w-16"}
                    style={{
                      transform: bundle
                        ? `rotate(${(i - 1) * 9}deg)`
                        : undefined,
                    }}
                  >
                    <Tile
                      letter={tile.letter}
                      points={tile.points}
                      material={tile.material}
                    />
                  </div>
                ))}
              </div>

              <span className="text-[10px] font-semibold tracking-wider text-neutral-600 uppercase">
                {offerLabel(offer)}
              </span>

              <button
                type="button"
                onClick={() => handleBuy(offer)}
                disabled={offer.taken || !canAfford}
                className={`w-full rounded-lg px-2 py-1.5 text-sm font-bold transition-colors ${
                  offer.taken
                    ? "cursor-not-allowed bg-neutral-400 text-neutral-600"
                    : !canAfford
                      ? "cursor-not-allowed bg-neutral-400 text-neutral-600 opacity-50"
                      : "cursor-pointer bg-orange-400 text-neutral-200 hover:bg-orange-600"
                }`}
              >
                {offer.taken
                  ? "Added"
                  : bundle
                    ? `${offerFullPrice(offer)}g → ${price}g`
                    : `${price}g`}
              </button>
            </div>
          );
        })}
      </div>
    </StopShell>
  );
}
