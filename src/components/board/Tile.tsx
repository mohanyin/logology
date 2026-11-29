import { MATERIAL_GILDED_BONUS } from "@/utils/constants";
import { CLASSIC_BODY_FILL, MATERIALS } from "@/utils/materials";
import { isVowel, type MaterialId } from "@/utils/tiles";

interface TileProps {
  letter: string;
  points: number;
  selected?: boolean;
  material?: MaterialId;
}

// Badge accents (see app.css): consonants orange-800/400, vowels
// green-800/400. A material recolors the body, not the badges.
const CONSONANT = { dark: "#5b2b1b", light: "#eaaa52" };
const VOWEL = { dark: "#2e391b", light: "#cac955" };

export default function Tile({
  letter,
  points,
  selected = false,
  material,
}: TileProps) {
  const vowel = isVowel(letter);
  const accent = vowel ? VOWEL : CONSONANT;
  const borderColor = selected ? "#dbf4e7" : "#2f6fa8";
  const bodyFill = material ? MATERIALS[material].bodyFill : CLASSIC_BODY_FILL;
  const wild = material === "wild";

  // Gilded tiles show the contribution they actually make.
  const badgeValue =
    material === "gilded" ? points + MATERIAL_GILDED_BONUS : points;

  const worth =
    material === "wild"
      ? `worth ${points} points and ${points} multiplier`
      : `worth ${badgeValue} ${vowel ? "multiplier" : "points"}`;

  return (
    <svg
      viewBox="0 0 60 62"
      className="block h-full w-full"
      role="img"
      aria-label={`Tile ${letter}, ${worth}${
        material ? `, ${MATERIALS[material].label.toLowerCase()}` : ""
      }`}
    >
      {/* Tile body */}
      <rect width="60" height="62" rx="4" fill={bodyFill} />
      <rect
        x="1.5"
        y="1.5"
        width="57"
        height="57"
        rx="2.5"
        fill={bodyFill}
        stroke={borderColor}
      />
      <rect
        x="10.6408"
        y="10.6409"
        width="38.7183"
        height="38.7183"
        rx="2.5"
        fill="none"
        stroke={borderColor}
      />

      {/* Ornamental frame (shared between variants) */}
      <g fill={accent.dark}>
        {/* Top edge */}
        <circle cx="44.8944" cy="6.65489" r="1.16197" />
        <circle
          cx="1.16197"
          cy="1.16197"
          r="1.16197"
          transform="matrix(-1 0 0 1 16.4789 5.49292)"
        />
        <circle
          cx="1.16197"
          cy="1.16197"
          r="1.16197"
          transform="matrix(-1 0 0 1 31.6902 4.01404)"
        />
        <path d="M37.1831 8.45064C38.9045 8.45065 42.5625 6.30798 41.7018 5.0224C40.8578 3.76177 37.6135 5.87943 37.1831 8.45064Z" />
        <path d="M31.4789 8.45066C33.5132 8.45066 37.8364 5.95089 36.8192 4.45104C35.8217 2.98031 31.9875 5.45091 31.4789 8.45066Z" />
        <path d="M23.8733 8.45064C22.1519 8.45065 18.4938 6.30798 19.3546 5.0224C20.1986 3.76177 23.4429 5.87943 23.8733 8.45064Z" />
        <path d="M29.5775 8.45066C27.5431 8.45066 23.22 5.95089 24.2372 4.45104C25.2347 2.98031 29.0689 5.45091 29.5775 8.45066Z" />
        {/* Bottom edge */}
        <circle
          cx="1.16197"
          cy="1.16197"
          r="1.16197"
          transform="matrix(1 0 0 -1 43.7324 54.2958)"
        />
        <circle
          cx="15.3169"
          cy="53.1338"
          r="1.16197"
          transform="rotate(-180 15.3169 53.1338)"
        />
        <circle
          cx="30.5282"
          cy="54.6127"
          r="1.16197"
          transform="rotate(-180 30.5282 54.6127)"
        />
        <path d="M31.4789 51.338C33.5132 51.338 37.8364 53.8378 36.8192 55.3377C35.8217 56.8084 31.9875 54.3378 31.4789 51.338Z" />
        <path d="M23.8733 51.3381C22.1519 51.338 18.4938 53.4807 19.3546 54.7663C20.1986 56.0269 23.4429 53.9093 23.8733 51.3381Z" />
        <path d="M29.5775 51.338C27.5431 51.338 23.22 53.8378 24.2372 55.3377C25.2347 56.8084 29.0689 54.3378 29.5775 51.338Z" />
        {/* Right edge */}
        <circle
          cx="53.345"
          cy="44.8944"
          r="1.16197"
          transform="rotate(90 53.345 44.8944)"
        />
        <circle
          cx="1.16197"
          cy="1.16197"
          r="1.16197"
          transform="matrix(4.37114e-08 -1 -1 -4.37114e-08 54.507 16.4789)"
        />
        <circle
          cx="1.16197"
          cy="1.16197"
          r="1.16197"
          transform="matrix(4.37114e-08 -1 -1 -4.37114e-08 55.9859 31.6901)"
        />
        <path d="M51.5493 31.4788C51.5492 33.5132 54.049 37.8363 55.5489 36.8191C57.0196 35.8216 54.549 31.9875 51.5493 31.4788Z" />
        <path d="M51.5493 23.8732C51.5492 22.1519 53.6919 18.4938 54.9775 19.3545C56.2381 20.1986 54.1205 23.4429 51.5493 23.8732Z" />
        <path d="M51.5492 29.5774C51.5492 27.5431 54.049 23.2199 55.5489 24.2372C57.0196 25.2346 54.549 29.0688 51.5492 29.5774Z" />
        {/* Left edge */}
        <circle
          cx="1.16197"
          cy="1.16197"
          r="1.16197"
          transform="matrix(-4.37114e-08 1 1 4.37114e-08 5.70423 43.7324)"
        />
        <circle
          cx="6.8662"
          cy="15.3169"
          r="1.16197"
          transform="rotate(-90 6.8662 15.3169)"
        />
        <circle
          cx="5.38733"
          cy="30.5281"
          r="1.16197"
          transform="rotate(-90 5.38733 30.5281)"
        />
        <path d="M8.66198 37.183C8.66198 38.9044 6.51932 42.5625 5.23373 41.7017C3.97311 40.8577 6.09076 37.6134 8.66198 37.183Z" />
        <path d="M8.66198 31.4788C8.66198 33.5132 6.16221 37.8363 4.66236 36.8191C3.19163 35.8216 5.66223 31.9875 8.66198 31.4788Z" />
        <path d="M8.66198 23.8732C8.66198 22.1519 6.51932 18.4938 5.23373 19.3545C3.97311 20.1986 6.09076 23.4429 8.66198 23.8732Z" />
        <path d="M8.66198 29.5774C8.66198 27.5431 6.16221 23.2199 4.66236 24.2372C3.19163 25.2346 5.66223 29.0688 8.66198 29.5774Z" />
        {/* Corner flourishes */}
        <path d="M6.10699 8.33489C4.56182 10.3328 7.83394 11.3318 9.65177 10.8777C9.74268 10.4236 10.4697 9.69711 11.1968 9.6063C11.1968 9.15222 11.2078 8.33487 11.106 7.51753C10.9251 6.06436 8.92465 5.42877 8.19751 6.33693C7.56126 6.06449 6.83401 5.95863 6.37966 6.33694C5.8343 6.79102 5.83431 7.60836 6.10699 8.33489Z" />
        <path d="M6.10699 51.8764C4.56182 49.8785 7.83394 48.8795 9.65177 49.3336C9.74268 49.7877 10.4697 50.5142 11.1968 50.605C11.1968 51.0591 11.2075 51.8764 11.106 52.6938C10.9251 54.1469 8.92465 54.7825 8.19751 53.8744C7.56126 54.1468 6.83401 54.2527 6.37966 53.8744C5.8343 53.4203 5.83431 52.6029 6.10699 51.8764Z" />
        <path d="M54.1043 8.33489C55.6494 10.3328 52.3773 11.3318 50.5595 10.8777C50.4686 10.4236 49.7416 9.69711 49.0144 9.6063C49.0144 9.15222 49.0034 8.33487 49.1052 7.51753C49.2862 6.06436 51.2866 5.42877 52.0138 6.33693C52.65 6.06449 53.3727 5.95863 53.8316 6.33694C54.377 6.79102 54.377 7.60836 54.1043 8.33489Z" />
      </g>

      {/* Letter */}
      <text
        x="30.5"
        y="30"
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="Texturina, serif"
        fontWeight="600"
        fontSize="34"
        fill="#eeede2"
      >
        {letter}
      </text>

      {/* Points badge: the vowel diamond, the consonant hexagon — wild gets
          both, nudged apart. */}
      {(vowel || wild) && (
        <g transform={wild ? "translate(5 0)" : undefined}>
          <rect
            x="47.3766"
            y="36.5273"
            width="15.438"
            height="15.438"
            transform="rotate(45 47.3766 36.5273)"
            fill={VOWEL.dark}
            stroke={VOWEL.dark}
          />
          <rect
            x="47.3766"
            y="34.9324"
            width="15.438"
            height="15.438"
            transform="rotate(45 47.3766 34.9324)"
            fill={VOWEL.dark}
            stroke={VOWEL.light}
          />
        </g>
      )}
      {(!vowel || wild) && (
        <g transform={wild ? "translate(-8 0)" : undefined}>
          <path
            d="M54.3848 42.1113L56.208 50.1016L51.0986 56.5098L42.9014 56.5098L37.791 50.1016L39.6143 42.1113L47 38.5537L54.3848 42.1113Z"
            fill={CONSONANT.dark}
            stroke={CONSONANT.dark}
          />
          <path
            d="M54.3848 41.1113L56.208 49.1016L51.0986 55.5098L42.9014 55.5098L37.791 49.1016L39.6143 41.1113L47 37.5537L54.3848 41.1113Z"
            fill={CONSONANT.dark}
            stroke={CONSONANT.light}
          />
        </g>
      )}

      {/* Points value */}
      {wild ? (
        <>
          <text
            x="39"
            y="47.3"
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily='"Pirata One", cursive'
            fontSize="13"
            fill={CONSONANT.light}
          >
            {points}
          </text>
          <text
            x="52"
            y="46.2"
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily='"Pirata One", cursive'
            fontSize="13"
            fill={VOWEL.light}
          >
            {points}
          </text>
        </>
      ) : (
        <text
          x="47"
          y={vowel ? 46.2 : 47.3}
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily='"Pirata One", cursive'
          fontSize="13"
          fill={accent.light}
        >
          {badgeValue}
        </text>
      )}
    </svg>
  );
}
