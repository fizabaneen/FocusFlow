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
    Local scenes and logo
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
    sessions.js                        Per-device focus completion records
  src/
    app.js                             Express app, API routes, and local static hosting
vercel.json                            Vercel build and SPA rewrite configuration
```

## Focus, recovery and audio

The default cycle is 50 minutes of focus, then a 10-minute guided break. Every fourth focus session leads to a 20-minute long break. Settings control durations, auto-start, automatic music, the completion chime and optional break cues. Reset removes temporary five-minute extensions. The mini timer shares the main timer's deadline and controls. It uses Document Picture-in-Picture where supported and otherwise opens a small window.

Each recovery routine uses the current break duration to schedule its prompts. Use the arrows to preview instructions and the checkbox to mark each step complete. The current checklist survives a reload. Voice cues use the browser's speech service.

The mixer synthesizes nine original loops locally: lo-fi, siren song (inspired by The Odyssey), pads, plucked strings, binaural tones, rain, ocean waves, campfire and brown noise. Each built-in wallpaper has a matching track that starts with focus sessions and changes with the wallpaper. Adjust the layers separately. A browser may require a click on Play after reloading. The mixer can also open the official “Sirens” track from The Odyssey in an embedded YouTube player; the recording is streamed from YouTube and is not part of this repository. For an optional external player, set `VITE_FOCUS_AUDIO_URL` in `client/.env` or the Vercel build environment to an HTTPS audio or YouTube URL you have permission to use. The URL is public in the client bundle. Restart Vite or rebuild after changes. The direct stream stays available when the mixer closes. The video player closes with the mixer.

## Session storage

Tasks, pinned task IDs, preferences, daily totals, streaks and individual session records live in browser storage. Completed focus sessions are queued locally and retried after reconnecting. Focus analytics shows the pending count. Clearing browser storage also removes the device token and any unsynced records.

- Local Express uses `server/.sessions/` by default. Set `FOCUSFLOW_DATA_DIR` to use a different writable directory.
- On Vercel, set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in the server environment. The equivalent `KV_REST_API_URL` and `KV_REST_API_TOKEN` pair is also supported. Without a durable store the serverless route returns 503 and the browser retains its queue. Keep these credentials out of client environment variables.
- `GET /api/sessions` and `POST /api/sessions` require `Authorization: Bearer <random UUID v4>`. A new browser generates its own device token. Anyone holding that token can read and append to that device's session history. This is anonymous device storage. It does not provide account recovery or cross-device sign-in.
- POST accepts a session UUID v4 in `id`, an integer `minutes` from 1 to 180, a UTC ISO timestamp with milliseconds in `completedAt`, and an optional `category` of Work, Study, Personal, Creative or Other. Task names stay local. A creation returns 201, an identical replay returns 200, and conflicting reuse of the same ID returns 409.

Run `npm test` at the repository root to exercise the session API, simulated Redis storage, routine timing and generated sound buffers.

## Keyboard shortcuts

Shortcuts are disabled while typing in an input, select, or text area.

| Key | Action |
| --- | --- |
| `Space` | Start or pause the timer |
| `R` | Reset the timer |
| `S` | Skip to the next timer mode |
| `/` | Focus the quick-task input |
| `Z` | Toggle Zen mode |
| `?` | Show keyboard shortcuts |
| `Escape` | Close the current dialog or exit Zen mode |

## Deploy to Vercel

Import the repository into Vercel and use the repository root as the project root. Vercel installs the workspace dependencies from the root. The root `vercel.json` runs `npm run build` (which builds `@focusflow/client`), publishes `client/dist`, routes `/api/*` to the Express serverless function, and rewrites other paths to the SPA entrypoint. Requests under `/assets/` are never rewritten, so a stale cached `index.html` pointing at an old hashed file gets a real 404 instead of HTML served as JavaScript; hashed assets are cached for a year.

Set `PEXELS_API_KEY` in Vercel project environment variables if you want live Pexels wallpapers; it is optional. Do not set `VITE_API_BASE_URL` for the combined deployment: production requests use the same-origin relative `/api/wallpapers` path. For local development, the client `.env.example` points to `http://localhost:5000`.

## Creators

- [Murtaza Ali Khan](https://github.com/murtazakhanpro) - Lead Software Engineer & AI/ML Engineer
- [Fiza Baneen Khan](https://www.fizabaneen.com) - Software Engineer

## License

FocusFlow is available under the [MIT License](./LICENSE).
