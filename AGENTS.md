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

There is no test suite. Verify your changes with `pnpm lint` and `pnpm build`.

A husky pre-commit hook runs ESLint --fix and Prettier on staged files; formatting is enforced by Prettier (double quotes, semicolons, 2-space indent, trailing commas) — don't hand-format.

## Code style

- TypeScript strict mode; keep types explicit and honest.
- Import from `src/` using the `@/` alias, e.g. `import { isVowel } from "@/utils/tiles"`.
- Keep game logic in pure functions (see `src/utils/scoring.ts`); React components stay thin and presentational.
- **Naming:** use descriptive variable and function names that someone unfamiliar with the code would understand on first reading. Prefer `maxRetriggersPerLetter` over `maxRt`, `isPalindrome` over `palChk`.
