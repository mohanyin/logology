interface SelectionTraceProps {
  /** The selected cells, in the order they were selected. */
  selected: [number, number][];
}

// Grid geometry, mirroring the classes on Grid's board element: keep these
// in sync with `grid-cols-4 gap-4 p-2` and the cells' `w-16 aspect-60/62`.
const CELL_WIDTH = 64;
const CELL_HEIGHT = (64 * 62) / 60;
const CELL_GAP = 16;
const GRID_PADDING = 8;

const BOARD_WIDTH = GRID_PADDING * 2 + 4 * CELL_WIDTH + 3 * CELL_GAP;
const BOARD_HEIGHT = GRID_PADDING * 2 + 4 * CELL_HEIGHT + 3 * CELL_GAP;

/** The newest segment is drawn fat; older ones have settled thinner. */
const FRESH_SEGMENT_WIDTH = 45;
const SETTLED_SEGMENT_WIDTH = 30;

/** Center of a cell, in board pixels. */
const tileCenter = ([i, j]: [number, number]) => ({
  x: GRID_PADDING + j * (CELL_WIDTH + CELL_GAP) + CELL_WIDTH / 2,
  y: GRID_PADDING + i * (CELL_HEIGHT + CELL_GAP) + CELL_HEIGHT / 2,
});

/**
 * The zigzag linking the selected tiles: straight orange segments behind
 * the tiles, thick while fresh, thinner once newer segments exist.
 */
export default function SelectionTrace({ selected }: SelectionTraceProps) {
  if (selected.length < 2) return null;

  const segments = selected.slice(0, -1).map((from, k) => ({
    ...tileCenter(from),
    x2: tileCenter(selected[k + 1]).x,
    y2: tileCenter(selected[k + 1]).y,
    width:
      k === selected.length - 2 ? FRESH_SEGMENT_WIDTH : SETTLED_SEGMENT_WIDTH,
  }));

  return (
    <svg
      viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      {segments.map((segment, k) => (
        <line
          key={k}
          x1={segment.x}
          y1={segment.y}
          x2={segment.x2}
          y2={segment.y2}
          className="stroke-orange-600"
          strokeWidth={segment.width}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}
