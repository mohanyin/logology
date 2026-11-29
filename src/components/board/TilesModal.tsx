import { Fragment, useMemo, useState } from "react";
import { useAtom } from "jotai";
import { remainingTileListAtom } from "@/atoms/game";
import type { Tile as TileType } from "@/utils/tiles";
import Tile from "@/components/board/Tile";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";

type SortMode = "letter" | "points";

/** A run of tiles sharing the active sort's key — every A, say. */
interface TileSection {
  key: string;
  tiles: TileType[];
}

/** Splits sorted tiles into one section per letter (or per point value). */
function sectionTiles(tiles: TileType[], sort: SortMode): TileSection[] {
  const sections: TileSection[] = [];
  for (const tile of tiles) {
    const key = sort === "letter" ? tile.letter : String(tile.points);
    const last = sections[sections.length - 1];
    if (last?.key === key) {
      last.tiles.push(tile);
    } else {
      sections.push({ key, tiles: [tile] });
    }
  }
  return sections;
}

interface TilesModalProps {
  onClose: () => void;
}

export default function TilesModal({ onClose }: TilesModalProps) {
  const [remaining] = useAtom(remainingTileListAtom);
  const [sort, setSort] = useState<SortMode>("letter");

  // Never render the bag in draw order — that would give away exactly which
  // tiles are coming next. Grouped into a section per letter (or point
  // value), separated by rule lines.
  const sections = useMemo(() => {
    const sorted = [...remaining].sort((a, b) =>
      sort === "letter"
        ? a.letter.localeCompare(b.letter) || b.points - a.points
        : b.points - a.points || a.letter.localeCompare(b.letter),
    );
    return sectionTiles(sorted, sort);
  }, [remaining, sort]);

  return (
    <Modal
      label="Tiles left in the bag"
      onClose={onClose}
      className="max-w-sm border-blue-400"
    >
      <div className="flex flex-col items-center gap-1">
        <span className="font-family-display text-2xl text-neutral-200">
          {remaining.length} tiles left
        </span>
        <div className="flex gap-1" role="group" aria-label="Sort tiles">
          {(
            [
              ["letter", "A–Z"],
              ["points", "Points"],
            ] as const
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setSort(mode)}
              aria-pressed={sort === mode}
              className={`cursor-pointer rounded-full px-3 py-1 text-[10px] font-semibold tracking-wider uppercase transition-colors ${
                sort === mode
                  ? "bg-blue-400 text-neutral-200"
                  : "border border-neutral-600/40 bg-neutral-800 text-neutral-400"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {remaining.length === 0 ? (
        <p className="py-6 text-sm text-neutral-400">The bag is empty.</p>
      ) : (
        <div className="min-h-0 w-full overflow-y-auto">
          <div className="flex flex-col gap-3">
            {sections.map((section, i) => (
              <Fragment key={section.key}>
                {i > 0 && (
                  <div
                    aria-hidden="true"
                    className="h-px w-full bg-neutral-400"
                  />
                )}
                <div
                  role="group"
                  aria-label={`${section.tiles.length} ${section.key}${sort === "letter" ? " tiles" : "-point tiles"}`}
                  className="flex flex-wrap justify-center gap-2"
                >
                  {section.tiles.map((tile, j) => (
                    <div key={j} className="aspect-60/62 w-14">
                      <Tile
                        letter={tile.letter}
                        points={tile.points}
                        material={tile.material}
                      />
                    </div>
                  ))}
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      )}

      <Button color="blue" onClick={onClose}>
        Close
      </Button>
    </Modal>
  );
}
