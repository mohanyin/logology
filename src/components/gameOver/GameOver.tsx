import { useAtom } from "jotai";
import {
  goalAtom,
  playedWordsAtom,
  restartRun,
  roundAtom,
  scoreAtom,
} from "@/atoms/game";
import { saveRun } from "@/utils/persistence";

export default function GameOver() {
  const [round] = useAtom(roundAtom);
  const [score] = useAtom(scoreAtom);
  const [goal] = useAtom(goalAtom);
  const [playedWords] = useAtom(playedWordsAtom);

  return (
    <div className="flex h-full w-full flex-col items-center gap-6 px-4 py-8">
      <h1 className="font-family-display text-3xl text-neutral-800">
        Out of words
      </h1>

      <p className="text-center text-neutral-600">
        You needed {goal} and finished on {score}.
      </p>

      <div className="flex w-full max-w-xs flex-col gap-2">
        <div className="flex items-center justify-between border-b border-neutral-400 py-2">
          <span className="text-sm text-neutral-600">Round reached</span>
          <span className="font-family-display text-2xl text-neutral-800">
            {round + 1}
          </span>
        </div>
        <div className="flex items-center justify-between border-b border-neutral-400 py-2">
          <span className="text-sm text-neutral-600">Final score</span>
          <span className="font-family-display text-2xl text-neutral-800">
            {score}
          </span>
        </div>
        <div className="flex items-center justify-between border-b border-neutral-400 py-2">
          <span className="text-sm text-neutral-600">Words played</span>
          <span className="font-family-display text-2xl text-neutral-800">
            {playedWords.length}
          </span>
        </div>
      </div>

      {playedWords.length > 0 && (
        <p className="max-w-xs text-center text-sm tracking-wider text-neutral-600 uppercase">
          {playedWords.join(" · ")}
        </p>
      )}

      <button
        onClick={() => {
          restartRun();
          saveRun();
        }}
        className="mt-4 rounded-lg bg-green-400 px-8 py-3 text-lg font-bold text-neutral-200 transition-colors hover:bg-green-600"
      >
        Play again
      </button>
    </div>
  );
}
