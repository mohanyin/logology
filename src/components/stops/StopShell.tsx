import type { ReactNode } from "react";
import { useAtom } from "jotai";
import { goldAtom, startGame } from "@/atoms/game";
import { saveRun } from "@/utils/persistence";
import Button from "@/components/ui/Button";

interface StopShellProps {
  title: string;
  children: ReactNode;
  /** Extra controls beside Continue, e.g. the peddler's Restock. */
  actions?: ReactNode;
}

/** Shared chrome for a between-rounds stop: title, gold, body, continue. */
export default function StopShell({
  title,
  children,
  actions,
}: StopShellProps) {
  const [gold] = useAtom(goldAtom);

  const continueButton = (
    <Button
      color="green"
      onClick={() => {
        startGame();
        saveRun();
      }}
    >
      Continue
    </Button>
  );

  return (
    <div className="flex h-full w-full flex-col items-center gap-6 px-4 py-8">
      <h1 className="font-family-display text-3xl text-neutral-800">{title}</h1>

      <div className="flex items-center gap-2">
        <span className="text-xl font-bold text-orange-400">{gold}g</span>
        <span className="text-sm text-neutral-600">available</span>
      </div>

      {children}

      {actions ? (
        <div className="mt-4 flex w-full max-w-md gap-2">
          {actions}
          {continueButton}
        </div>
      ) : (
        continueButton
      )}
    </div>
  );
}
