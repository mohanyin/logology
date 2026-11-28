# AGENTS.md

Guidance for AI coding agents working in this repository.

## Project overview

Logology is a browser-based word/tile game. React 19 + TypeScript (strict) + Vite, with Tailwind CSS 4, TanStack Router, Jotai for state (`src/atoms/`), motion for animation, and sql.js for the in-browser dictionary (`src/hooks/useDictionary.ts`).

Layout: game logic lives in `src/utils/`, powerups are self-contained files in `src/powerups/` (each exports a default `Powerup` object), UI in `src/components/`, types in `src/types/`.

## Commands

- Install dependencies: `pnpm install`
- Dev server: `pnpm dev`
- Lint: `pnpm lint` (auto-fix: `pnpm lint:fix`)
- Format: `pnpm format` (check only: `pnpm format:check`)
- Type-check + build: `pnpm build`

There is no test suite. Verify your changes with `pnpm lint` and `pnpm build`, and play-test UI changes with agent-browser (below).

A husky pre-commit hook runs ESLint --fix and Prettier on staged files; formatting is enforced by Prettier (double quotes, semicolons, 2-space indent, trailing commas) — don't hand-format.

## Play-testing with agent-browser

UI changes can be verified for real by driving a browser from the shell: `agent-browser` (npm). Install once if it's missing: `npm i -g agent-browser && agent-browser install`.

- Start the dev server on a free port: `pnpm dev --port 5199 --strictPort`.
- Get a session name so you don't take over another agent's browser: `agent-browser session id --scope worktree --prefix test`, then pass it before every command: `agent-browser --session <name> <command>`.
- `open http://localhost:5199`, then `snapshot -i` prints the interactive tree with `@refs`. Tiles are plain divs without refs — click them by CSS selector: `click '[data-tile="1,0"]'`.
- Play a real turn: click adjacent tiles, `snapshot` to read the word display and score breakdown, click the submit button's ref, then `snapshot` again to confirm the score and the refilled board.
- `screenshot <path>` for visual proof when the DOM can't show it; `close` when done.

The session's browser has its own profile, so game progress saved there (localStorage) never touches the user's browser.

## Code style

- TypeScript strict mode; keep types explicit and honest.
- Import from `src/` using the `@/` alias, e.g. `import { isVowel } from "@/utils/tiles"`.
- Keep game logic in pure functions (see `src/utils/scoring.ts`); React components stay thin and presentational.
- **Naming:** use descriptive variable and function names that someone unfamiliar with the code would understand on first reading. Prefer `maxRetriggersPerLetter` over `maxRt`, `isPalindrome` over `palChk`.
