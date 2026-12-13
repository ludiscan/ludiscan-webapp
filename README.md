<p align="center">
  <img src="public/favicon/web-app-manifest-192x192.png" width="88" alt="" />
</p>

<h1 align="center">Ludiscan</h1>

<p align="center">
  Play logs from your game, drawn on the map they were played on.
</p>

<p align="center">
  <a href="https://ludiapp.matuyuhi.com">Open the app</a> ·
  <a href="https://ludiapp.matuyuhi.com/heatmap/docs">Docs</a> ·
  <a href="https://ludiscan.github.io/ludiscan-webapp">Storybook</a>
</p>

<p align="center">
  <img src="docs/images/viewer-replay.jpg" alt="A recorded session replayed on the level model, with the heat map on the floor" width="100%" />
</p>

This repository is the web app of Ludiscan. While a game is played, it sends player positions and
events to the Ludiscan API. This app draws them over the level's own 3D model, so you can see where
players went, where they stopped, and where things happened.

## A look around

<p align="center">
  <img src="docs/images/viewer-events.jpg" alt="The whole level with the event list open" width="49%" />
  <img src="docs/images/viewer-hotspots.jpg" alt="Hotspots drawn over the heat map" width="49%" />
</p>
<p align="center">
  <img src="docs/images/viewer-heatmap-settings.jpg" alt="Heat map settings in the side panel" width="49%" />
  <img src="docs/images/docs.jpg" alt="The in-app documentation" width="49%" />
</p>

- **Heat map in 3D or 2D.** Position logs become a heat map on top of the level model
  (OBJ, FBX, glTF or GLB). Switch to a flat 2D view when you want the whole map at once.
- **Replay.** Scrub the timeline or press play and watch each player move through a session.
- **Events on the map.** Deaths, successes and any custom event your game logs show up as markers.
  Pick one from the event log and the timeline jumps to that moment.
- **Hotspots and field objects.** Circle the busiest areas, and see the items and enemies the game
  reported.
- **Filters.** Narrow sessions down by platform, app version, date or your own metadata.
- **Route Coach.** Ask for route suggestions based on how players actually moved.
- **Sharing.** Create an embed link that expires, export a zip that opens offline, or save a
  screenshot.

The interface comes in English and Japanese, with light and dark themes.

## How it fits together

```
your game  ──▶  Ludiscan API  ──▶  this web app
(Unity client)   (ludiscan-api-v0)
```

| Repository | What it is |
| --- | --- |
| [ludiscan-webapp](https://github.com/ludiscan/ludiscan-webapp) | The viewer and project pages (this repository) |
| [ludiscan-api-v0](https://github.com/ludiscan/ludiscan-api-v0) | The API that stores logs and builds heat maps |
| [ludiscan-api-specs](https://github.com/ludiscan/ludiscan-api-specs) | OpenAPI specs for each API version |
| [ludiscan-unity-api-client](https://github.com/ludiscan/ludiscan-unity-api-client) | Unity package that sends logs from a game |

## Run it locally

You need [Bun](https://bun.sh) 1.4.4 or later, and a Ludiscan API to talk to.

```bash
bun install
cp .env.example .env   # point NEXT_PUBLIC_API_BASE_URL at your API
bun run dev            # http://localhost:5173
```

| Task | Command |
| --- | --- |
| Dev server | `bun run dev` |
| Production build | `bun run build:prod` |
| Lint / auto-fix | `bun run lint` / `bun run fix` |
| Format | `bun run format` |
| Type check | `bun run type` |
| Tests | `bun run test` |
| Storybook | `bun run storybook` |

Before pushing, run them all:

```bash
bun install && bun run fix && bun run format && bun run type && bun run lint
```

## Inside the code

Next.js (Pages Router) with React and TypeScript. The 3D view is three.js through
@react-three/fiber, styles are Emotion, UI state is Redux Toolkit, and server data goes through
TanStack Query.

```
src/
  pages/       routes (*.page.tsx) and API routes (*.api.ts)
  component/   shared UI: atoms, molecules, organisms, templates
  features/    the heat map viewer, docs and session screens
  hooks/       shared hooks
  slices/      Redux slices
  modeles/     API client and models
  utils/       helpers
  locales/     English and Japanese strings
  styles/      themes and design tokens
  docs/        the Markdown behind the in-app docs
```

The API client is typed from `swagger.json`. After the API changes, replace that file and run
`bun run generate:api-schemes`, or run the **Update API Client** workflow with the new API version
and it opens a pull request for you.

More notes live next to the code: [design system](DESIGN_SYSTEM.md), [security](SECURITY.md),
[visual tests with Argos](ARGOS_SETUP.md) and the [mock API](src/modeles/MOCK_API_GUIDE.md).

## Branches and releases

- `develop` is the default branch. Pull requests go here.
- `main` is production. Every push to it is deployed by AWS Amplify (see `amplify.yml`), and
  Storybook is published to GitHub Pages.
- The **Bump Version** workflow opens a version pull request, and **Deploy** opens the pull request
  from `develop` to `main`. A version tag is created once the new version reaches `main`.

## License

[MIT](LICENSE)
