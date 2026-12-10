# FocusFlow

FocusFlow is a Pomodoro timer and task manager organized as an npm-workspaces monorepo. The React client is built with Vite and Tailwind CSS; the Express server provides the API entry point and serves the production client build.

## Requirements

- Node.js 20.19+ or 22.12+
- npm 10 or newer

## Development

Install dependencies and run both workspaces:

```sh
npm install
npm run dev
```

The client runs at `http://localhost:5173`, and requests to `/api` are proxied to the Express server at `http://localhost:3000`. The server health endpoint is `http://localhost:3000/api/health`.
Set `PORT` to change the server's default port of `3000`.

Run either workspace independently:

```sh
npm run dev:client
npm run dev:server
```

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
    app.js                  Express routes and production static hosting
    index.js                HTTP server bootstrap
```

## Features

- Three Pomodoro modes, configurable durations, an animated circular timer, and focus streak tracking
- Task creation, categories, priorities, completion, filters, and timer-linked focus tasks
- Local persistence for tasks, settings, themes, and daily focus statistics
- Seven animated Hero & HUD themes, dark/light modes, keyboard shortcuts, completion chimes, and confetti
- Local piano ambience with selectable tracks and volume control
- Creator and Team Lyntica attribution
