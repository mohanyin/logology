import { useCallback, useEffect } from "react";
import { useAtom } from "jotai";
import {
  continueToStop,
  goldAtom,
  powerupsAtom,
  rerollCostAtom,
  shopOffersAtom,
} from "@/atoms/game";
import { saveRun } from "@/utils/persistence";
import {
  GOLD_PER_REROLL_INCREASE,
  MAX_POWERUPS,
  SHOP_OPTIONS,
} from "@/utils/constants";
import { createAllPowerups } from "@/powerups/index";
import type { Powerup } from "@/types/powerups";
import { rarityColors } from "@/utils/rarity";
import Button from "@/components/ui/Button";
import PowerupsRow from "@/components/powerups/PowerupsRow";

function pickRandom(pool: Powerup[], count: number): Powerup[] {
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export default function Shop() {
  const [gold, setGold] = useAtom(goldAtom);
  const [powerups, setPowerups] = useAtom(powerupsAtom);

  const [shopChoices, setShopChoices] = useAtom(shopOffersAtom);
  const [rerollCost, setRerollCost] = useAtom(rerollCostAtom);

  const rollOffers = useCallback(() => {
    const all = createAllPowerups();
    const ownedNames = new Set(powerups.map((p) => p.name));
    const available = all.filter((p) => !ownedNames.has(p.name));
    setShopChoices(
      pickRandom(
        available.length >= SHOP_OPTIONS ? available : all,
        SHOP_OPTIONS,
      ),
    );
  }, [powerups, setShopChoices]);

  // Roll once per visit and keep the result in an atom, so a reload shows the
  // same shop instead of handing out a free restock.
  useEffect(() => {
    if (shopChoices) return;
    rollOffers();
    // Persist immediately — the run was last saved when the winning word
    // committed, before this shop existed.
    saveRun();
    // Deliberately rolls once per visit, not on every powerup change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shopChoices]);

  const handleRestock = useCallback(() => {
    if (gold < rerollCost) return;
    setGold((prev) => prev - rerollCost);
    setRerollCost((prev) => prev + GOLD_PER_REROLL_INCREASE);
    rollOffers();
    saveRun();
  }, [gold, rerollCost, rollOffers, setGold, setRerollCost]);

  const handleBuy = useCallback(
    (powerup: Powerup) => {
      if (gold < powerup.price) return;
      if (powerups.length >= MAX_POWERUPS) return;
      setGold((prev) => prev - powerup.price);
      setPowerups((prev) => [...prev, powerup]);
      saveRun();
    },
    [gold, powerups.length, setGold, setPowerups],
  );

  return (
    <div className="flex h-full w-full flex-col items-center gap-6 px-4 py-8">
      <h1 className="font-family-display text-3xl text-neutral-800">Shop</h1>

      <div className="flex items-center gap-2">
        <span className="text-xl font-bold text-orange-400">{gold}g</span>
        <span className="text-sm text-neutral-600">available</span>
      </div>

      <PowerupsRow />

      <div className="flex w-full max-w-md flex-col gap-4">
        {(shopChoices ?? []).map((powerup, i) => {
          const colors = rarityColors[powerup.rarity];
          const canAfford = gold >= powerup.price;
          const alreadyOwned = powerups.some((p) => p.name === powerup.name);
          const atCapacity = powerups.length >= MAX_POWERUPS;

          return (
            <div
              key={`${powerup.name}-${i}`}
              className={`flex items-center gap-4 rounded-xl border ${colors.border} ${colors.bg} p-4 backdrop-blur-sm`}
            >
              <img
                src={powerup.imagePath}
                alt={powerup.name}
                className="h-16 w-16 flex-none rounded-lg object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-neutral-200">
                    {powerup.name}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase ${colors.badge}`}
                  >
                    {powerup.rarity}
                  </span>
                </div>
                <p className="text-xs leading-tight text-neutral-400">
                  {powerup.description}
                </p>
              </div>
              <button
                onClick={() => handleBuy(powerup)}
                disabled={!canAfford || alreadyOwned || atCapacity}
                className={`flex-none rounded-lg px-4 py-2 text-sm font-bold transition-colors ${
                  alreadyOwned
                    ? "cursor-not-allowed bg-neutral-400 text-neutral-600"
                    : !canAfford || atCapacity
                      ? "cursor-not-allowed bg-neutral-400 text-neutral-600 opacity-50"
                      : "cursor-pointer bg-orange-400 text-neutral-200 hover:bg-orange-600"
                }`}
              >
                {alreadyOwned ? "Owned" : `${powerup.price}g`}
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex w-full max-w-md gap-2">
        <Button
          color="orange"
          count={rerollCost}
          onClick={handleRestock}
          disabled={gold < rerollCost}
        >
          Restock
        </Button>
        <Button
          color="green"
          onClick={() => {
            continueToStop();
            saveRun();
          }}
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
