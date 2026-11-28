import type { ReactNode } from "react";
import {
  CURL_FRAME_PATH,
  CURL_PATH,
  HEXAGON_PATH,
  ROLL_PATH,
  SPARKLE_TRANSFORMS,
  SWIRL_PATH,
} from "@/components/board/scorePaths";

interface ScoreBreakdownProps {
  basePoints: number;
  multiplier: number;
  totalScore: number;
}

/** Golden hexagon sigil on the base-points banner. */
function HexagonSigil() {
  return (
    <svg
      width="26.28"
      height="25.62"
      viewBox="17.09 15.13 26.28 25.62"
      fill="none"
      aria-hidden="true"
    >
      <path d={HEXAGON_PATH} className="fill-orange-800" />
      <mask id="score-hexagon-stroke" fill="white">
        <path d={HEXAGON_PATH} />
      </mask>
      <path
        d={HEXAGON_PATH}
        className="stroke-orange-400"
        strokeWidth="2.22316"
        mask="url(#score-hexagon-stroke)"
      />
      <path d={SWIRL_PATH} className="fill-orange-400" />
    </svg>
  );
}

/** Green curl in a diamond frame on the multiplier banner. */
function CurlSigil() {
  return (
    <svg
      width="29.6"
      height="29.6"
      viewBox="207.2 12.7 29.6 29.6"
      fill="none"
      aria-hidden="true"
    >
      <path d={CURL_FRAME_PATH} className="stroke-green-400" />
      <path d={CURL_PATH} className="fill-green-400" />
    </svg>
  );
}

/** Parchment roll at the left end of the total plaque. */
function ScrollRoll() {
  return (
    <svg
      width="29.4"
      height="31.4"
      viewBox="25.8 88 29.4 31.4"
      fill="none"
      aria-hidden="true"
    >
      <path d={ROLL_PATH} className="fill-neutral-400" />
    </svg>
  );
}

/** Small blue sparkle at either end of the total plaque. */
function Sparkle({ side }: { side: "left" | "right" }) {
  const transforms = SPARKLE_TRANSFORMS[side];
  const viewBox =
    side === "left" ? "7.7 97.9 10.7 11.2" : "359.6 97.9 10.7 11.2";
  return (
    <svg
      width="10.7"
      height="11.2"
      viewBox={viewBox}
      fill="none"
      aria-hidden="true"
    >
      <rect
        width="7.61926"
        height="7.61926"
        className="fill-blue-600"
        transform={transforms.diamond}
      />
      <rect
        width="7.77817"
        height="7.45695"
        className="fill-blue-600"
        transform={transforms.bar}
      />
    </svg>
  );
}

/**
 * One banner plate: a rounded plate over a slightly wider backing band, with
 * round caps on the plate's ends, rivet dots on the caps, a sigil at the
 * left end, and the number right-aligned on the plate.
 */
function Banner({
  value,
  plateClassName,
  dotClassName,
  valueClassName,
  sigil,
}: {
  value: number;
  plateClassName: string;
  dotClassName: string;
  valueClassName: string;
  sigil: ReactNode;
}) {
  return (
    <div className="relative h-14 min-w-0 flex-1">
      <div
        aria-hidden="true"
        className={`absolute inset-y-2 right-[11px] left-[15px] rounded-[1px] ${plateClassName}`}
      />
      <div
        aria-hidden="true"
        className={`absolute inset-y-0 right-[16px] left-[20px] rounded-lg ${plateClassName}`}
      />
      <div
        aria-hidden="true"
        className={`absolute top-1/2 left-[20px] size-[33px] -translate-x-1/2 -translate-y-1/2 rounded-full ${plateClassName}`}
      />
      <div
        aria-hidden="true"
        className={`absolute top-1/2 right-[16px] size-[33px] translate-x-1/2 -translate-y-1/2 rounded-full ${plateClassName}`}
      />

      {/* Rivet dots must paint after the caps — as in the SVG export — or
          the caps cover them. */}
      <span
        aria-hidden="true"
        className={`absolute top-1/2 left-[7px] size-[6px] -translate-y-1/2 rounded-full ${dotClassName}`}
      />
      <span
        aria-hidden="true"
        className={`absolute top-1/2 right-[5px] size-[6px] -translate-y-1/2 rounded-full ${dotClassName}`}
      />

      <div
        aria-hidden="true"
        className="absolute top-1/2 left-[30px] -translate-x-1/2 -translate-y-1/2"
      >
        {sigil}
      </div>

      {/* Pirata One's digits sit high in the line box; nudge down 2px to the
          design's optical center. */}
      <div
        className={`absolute inset-y-0 right-[18px] flex translate-y-[2px] items-center text-3xl leading-none ${valueClassName}`}
      >
        {value}
      </div>
    </div>
  );
}

/** The total's scroll plaque: stepped plates, rolled left end, and sparkles. */
function Plaque({ value }: { value: number }) {
  return (
    <div className="relative h-[62px] w-full">
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-[21px] left-[22px] rounded-[4px] bg-neutral-800"
      />
      <div
        aria-hidden="true"
        className="absolute inset-y-1 right-[17px] left-[18px] rounded-[1px] bg-neutral-800"
      />
      <div
        aria-hidden="true"
        className="absolute inset-y-[7px] right-[14px] left-[15px] rounded-[4px] bg-neutral-800"
      />
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-0 h-[33px] w-[32px] -translate-y-1/2 rounded-full bg-neutral-800"
      />
      <div
        aria-hidden="true"
        className="absolute top-1/2 right-0 h-[33px] w-[32px] -translate-y-1/2 rounded-full bg-neutral-800"
      />

      <div aria-hidden="true" className="absolute top-[15px] left-[24px]">
        <ScrollRoll />
      </div>

      <div aria-hidden="true" className="absolute top-[24.9px] left-[5.7px]">
        <Sparkle side="left" />
      </div>
      <div aria-hidden="true" className="absolute top-[24.9px] right-[5.7px]">
        <Sparkle side="right" />
      </div>

      <div className="absolute inset-y-0 right-[30px] flex translate-y-[2px] items-center text-[38px] leading-none text-neutral-200">
        {value}
      </div>
    </div>
  );
}

export default function ScoreBreakdown({
  basePoints,
  multiplier,
  totalScore,
}: ScoreBreakdownProps) {
  return (
    <div className="font-family-display flex w-full flex-col gap-[17px]">
      <div className="flex w-full items-center gap-[6px]">
        <Banner
          value={basePoints}
          plateClassName="bg-orange-800"
          dotClassName="bg-orange-600"
          valueClassName="text-orange-200"
          sigil={<HexagonSigil />}
        />
        <span
          aria-hidden="true"
          className="translate-y-[-2px] text-3xl leading-none text-neutral-600"
        >
          x
        </span>
        <Banner
          value={multiplier}
          plateClassName="bg-green-800"
          dotClassName="bg-orange-400"
          valueClassName="text-green-200"
          sigil={<CurlSigil />}
        />
      </div>
      <Plaque value={totalScore} />
    </div>
  );
}
