# FocusFlow

## Project overview

### Problem

Managing tasks and focus sessions across separate tools interrupts work.

### Architecture

A React and Vite client communicates with an Express API in an npm workspaces monorepo. Vercel routes API requests to a serverless function.

### Impact

Combines task management, configurable Pomodoro sessions and progress review in one workspace.


FocusFlow is a Pomodoro timer and task manager for intentional work. It is an npm-workspaces monorepo with a React 19 + Vite client and an Express API, designed to deploy together on Vercel.

## Requirements

- Node.js 20.19+ or 22.12+
- npm 10+

## Getting started

Install dependencies from the repository root:

```sh
npm install
```

Create local environment files from the examples. In PowerShell:

```powershell
Copy-Item client/.env.example client/.env
Copy-Item server/.env.example server/.env
```

Or in macOS/Linux:

```sh
cp client/.env.example client/.env
cp server/.env.example server/.env
```

Optionally set `PEXELS_API_KEY` in `server/.env` for Pexels wallpapers. Without a key, the API returns curated Unsplash wallpapers. Environment files are ignored by Git.

Run the client and API together:

```sh
npm run dev
```

The Vite client is at `http://localhost:5173`; the Express API is at `http://localhost:5000`. Check `http://localhost:5000/api/health` for server health. The Vite development server proxies `/api` requests to Express. The client and server can also be started separately with `npm run dev:client` and `npm run dev:server`.

Build the client with:

```sh
npm run build
```

## Architecture

```text
api/
  [...path].js                        Vercel serverless Express function
client/
  public/
    (Binary assets are intentionally excluded; the logo is text-based.)
  src/
    components/
      audio/                          Locally generated ambient sound mixer
      background/                     Wallpaper, HUD, and backdrop controls
      brand/                          Logo, header badge, and creator footer
      layout/                          App layout, settings, and toasts
      tasks/                          Task composer, list, and task rows
      timer/                          Timer ring, modes, controls, and themes
    config/                            Themes and app configuration
    hooks/                             Timer, audio, and keyboard behavior
    App.jsx
    main.jsx
    styles.css
server/
  index.js                             Shared Express export and local entrypoint
  routes/
    wallpapers.js                      Themed Pexels API and curated fallback
  src/
    app.js                             Express app, API routes, and local static hosting
vercel.json                            Vercel build and SPA rewrite configuration
```

Binary assets are intentionally not distributed in this repository. Files added
under `client/public/assets/` and `client/public/favicon.svg` are ignored by Git.
Ambient sound effects are generated locally by the app and do not require bundled
audio files.

## Hero & HUD themes

Choose a theme above the timer to update accent colors, glow, and badges:

| Theme | Style |
| --- | --- |
| Classic Noir | Matte black with crimson accents (default) |
| Stark HUD | Crimson and arc-reactor gold |
| Web-Slinger | Web red and electric blue |
| Dark Knight | Tactical charcoal and bat-yellow |
| Vibranium Pulse | Midnight black and neon violet |
| Powerpuff | Pink, cyan, and lime |
| Robo-Cat | Sky blue, red, and bell yellow |

The backdrop control switches between wallpaper with animated HUD, a minimal solid background, and adjustable blur. Wallpaper images use the Pexels API when configured and curated fallbacks otherwise.

## Keyboard shortcuts

Shortcuts are disabled while typing in an input, select, or text area.

| Key | Action |
| --- | --- |
| `Space` | Start or pause the timer |
| `R` | Reset the timer |
| `S` | Skip to the next timer mode |
| `/` | Focus the quick-task input |
| `Escape` | Close the settings dialog |

## Deploy to Vercel

Import the repository into Vercel and use the repository root as the project root. Vercel installs the workspace dependencies from the root. The root `vercel.json` runs `npm run build` (which builds `@focusflow/client`), publishes `client/dist`, routes `/api/*` to the Express serverless function, and rewrites other paths to the SPA entrypoint. Requests under `/assets/` are never rewritten, so a stale cached `index.html` pointing at an old hashed file gets a real 404 instead of HTML served as JavaScript; hashed assets are cached for a year.

Set `PEXELS_API_KEY` in Vercel project environment variables if you want live Pexels wallpapers; it is optional. Do not set `VITE_API_BASE_URL` for the combined deployment: production requests use the same-origin relative `/api/wallpapers` path. For local development, the client `.env.example` points to `http://localhost:5000`.

## Creators

- [Murtaza Ali Khan](https://github.com/murtazakhanpro) - Lead Software Engineer & AI/ML Engineer
- [Fiza Baneen Khan](https://www.fizabaneen.com) - Software Engineer

## License

FocusFlow is available under the [MIT License](./LICENSE).
