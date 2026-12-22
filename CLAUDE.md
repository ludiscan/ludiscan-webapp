# CLAUDE.md

## Project Overview

**ludiscan-webapp** (v1.0.0) - 3D/2D heatmap visualization tool built with Next.js 15 + React 19. Visualizes gameplay data with Three.js heatmaps, Route Coach AI suggestions, offline mode, and embeddable viewer.

## Commands

| Task | Command |
|------|---------|
| Dev server | `bun run dev` (port 5173) |
| Build | `bun run build:prod` |
| Lint/Fix | `bun run lint` / `bun run fix` |
| Format | `bun run format` |
| Type check | `bun run type` |
| Test | `bun run test` |
| Storybook | `bun run storybook` (port 6006) |
| Generate API | `bun run generate:api-schemes` |

## Architecture

```
src/
  pages/          → Pages Router (.page.tsx, .api.ts extensions)
  component/      → Atomic Design (atoms/molecules/organisms/templates)
  features/       → Business logic (heatmap/, docs/, session/)
  hooks/          → Custom hooks (useAuth, useLocale, useRouteCoach, etc.)
  slices/         → Redux slices (auth, canvas, selection, routeCoach, ui)
  modeles/        → API client & models (intentional spelling)
  utils/          → Utilities (heatmap/, docs/, security/)
  locales/        → i18n (en.ts, ja.ts)
  styles/         → Theme & constants
  config/         → Zod-validated env config
```

## Tech Stack

- **State**: Redux Toolkit (UI) + TanStack Query v5 (server)
- **Styling**: Emotion CSS-in-JS - always use `styled()`, never raw HTML
- **3D**: Three.js + @react-three/fiber
- **API**: openapi-fetch from swagger.json (`@generated/api.d.ts`)
- **i18n**: `useLocale()` hook with LocaleContext

## Key Patterns

- **Page extensions**: `.page.tsx`, `.page.ts`, `.api.ts`
- **Imports**: Use `@src/`, `@generated/` aliases
- **API calls**: Use `createClient()` from `src/modeles/qeury.ts`
- **Theme**: Access via `useSharedTheme()`
- **Mock API**: Toggle via `ApiClientContext` (see `src/modeles/MOCK_API_GUIDE.md`)

## Before a Push

Once, after the last code change:

```bash
bun run fix && bun run format && bun run type && bun run lint && bun run test
```

- Run `bun install` first only when `package.json` or `bun.lock` changed, or `node_modules` is missing.
- Do not rerun what passed unless the code changed since. CI also runs the build and the Storybook tests, but only when `src/`, `.storybook/`, `package.json` or `bun.lock` changed. For any other code or config change, run `bun run build:prod` too.
- Fix the errors your change caused. When errors that were already there would fail CI, fix the small ones and ask before a large fix.
- Do not hide an error with `any` or `@ts-ignore`.

## Working with Claude

- Write reports to the owner in Japanese. A pull request has a Japanese title and a short description in plain English.
- Do not benchmark or compare old and new unless asked. For a speed or size change, set one target number first, then measure once before and once after.
- When a number can judge an improvement (speed, size, memory), do not ask which ones to make: make them all, one draft pull request per topic. Ask first about design and behavior.
- Do what was asked. List other things you notice at the end, with the work you suggest next, and leave them alone.
- Check what another bot reports (a review, a subagent) against the code before acting on it. When it is wrong, answer with the evidence instead of following it.
- Outside tests, give a number that has a meaning a name.
- Check a bug that is hard to reproduce, or a change to sign-in or a release, as much as it needs.

## Automatic PR Review

Every push to a pull request that is not a draft gets a Claude review in Japanese (`.github/workflows/review.yml`, guidelines in `.github/review.md`). It ends with a verdict and the label `ready-to-merge` or `needs-human`. The label is a hint: nothing merges by it, and it is not the approval that `develop` requires. A draft gets its review when it is marked ready.

## Claude Skills

Located in `.claude/skills/`:
- **implementation-planning** - Structured planning templates
- **design-implementation-guide** - Accessibility & design tokens
- **ui-guidelines** - UI patterns & conventions

## Deployment

- **develop** → dev environment (manual)
- **main** → production (auto via AWS Amplify)
- Runtime: Node.js 24.9.x, Bun 1.4.4+
