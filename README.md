# FocusFlow

FocusFlow is a Pomodoro timer and task manager organized as an npm-workspaces monorepo. The React client is built with Vite and Tailwind CSS; the Express server provides the API, Pexels-backed wallpaper endpoint, and production client hosting.

## Requirements

- Node.js 20.19+ or 22.12+
- npm 10 or newer

## Development

Install dependencies and run both workspaces:

```sh
npm install
npm run dev
```

The client runs at `http://localhost:5173`, and the Express server runs at `http://localhost:5000`. The server health endpoint is `http://localhost:5000/api/health`.

The client and server each have `.env.example` files. Their local `.env` files are ignored by Git. Set `PEXELS_API_KEY` in `server/.env` to enable Pexels wallpapers; without a key, the API serves curated Unsplash fallbacks.

Run either workspace independently:

```sh
npm run dev:client
npm run dev:server
```

`GET /api/wallpapers?theme=classic` supports the app's theme IDs and returns themed wallpaper URLs. Wallpaper settings are available from the header; the HUD animation pulses while a Pomodoro is running.

## Production

Build the client, then start the server with `NODE_ENV=production` so Express serves `client/dist`:

```sh
npm run build
```

On PowerShell:

```powershell
$env:NODE_ENV = "production"
npm start
```

## Repository structure

```text
client/
  public/assets/audio/      Local piano tracks
  src/
    components/             Brand, timer, task, audio, layout, and background UI
    config/                 Theme palettes, app constants, and local-storage adapters
    hooks/                  Timer, audio, keyboard, confetti, and toast behavior
    App.jsx
    main.jsx
    styles.css
server/
  src/
    app.js                  Express middleware and production static hosting
    index.js                HTTP server bootstrap
  routes/
    wallpapers.js           Pexels wallpaper search and curated fallbacks
```

## Features

- Three Pomodoro modes, configurable durations, an animated circular timer, and focus streak tracking
- Task creation, categories, priorities, completion, filters, and timer-linked focus tasks
- Local persistence for tasks, settings, themes, and daily focus statistics
- Seven animated Hero & HUD themes, dark/light modes, keyboard shortcuts, completion chimes, and confetti
- Local piano ambience with selectable tracks and volume control
- Creator and Team Lyntica attribution
