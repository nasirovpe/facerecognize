# Face recognize — attendance UI

React + Vite + Tailwind front end for camera-based check-in / check-out. It posts a captured frame to `/api/scan/` as JSON; if no backend is available, the app falls back to a built-in mock response for UI testing.

## Requirements

- Node.js 18+ (20+ recommended)
- npm

## Setup

```bash
npm install
```

## Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Camera access requires a secure context (HTTPS or `localhost`).

## Production build

```bash
npm run build
```

Output is written to `dist/`. Preview locally with `npm run preview`.

## Backend

Point your API at the same origin as the app (e.g. reverse proxy) or configure a dev proxy in `vite.config.js`. The client sends:

`POST /api/scan/` with `{ "image": "<data URL>", "action": "check-in" | "check-out" }`.

## License

Add a license file if you publish this repository publicly.
