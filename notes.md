# CS 260 Notes

This file represents what I have learned about web programming.
I love web programming!

- [My startup](https://startup.cs260.click)
- [My simon](https://simon.cs260.click)

## Helpful links

- [Course instruction](https://github.com/webprogramming260)
- [Canvas](https://byu.instructure.com)
- [MDN](https://developer.mozilla.org)

## AWS

Interesting things I have learned about AWS

## HTML

Interesting things I have learned about HTML

## React

- Vite starts the app from `index.html`, which mounts React through an ES module entry point.
- `BrowserRouter`, `Routes`, and `Route` provide client-side navigation; use `Link` or `NavLink` for internal links.
- Files in Vite's `public/` directory are copied unchanged into the build and can be referenced from the site root.
- `npm run build` creates the production bundle in `dist/`; deployment is a separate step.
- `useState` keeps form and view state in React; `useEffect` can persist it to local storage and start/clean up simulated live-update timers.
- Browser local storage is a useful mock for future database-backed teams, players, demo sessions, and coaching plans. Never store real passwords there.
- External integrations can be modeled with explicit local mock responses and UI feedback until a backend service is available.
- Keep frontend and backend npm dependencies in separate package manifests so deployment installs each app's dependencies in the right place.
- Vite's `/api` proxy lets frontend `fetch('/api/...')` calls reach a local Express service without exposing the backend port to browser code.
- Riot API keys belong in the backend environment, never in React source or `VITE_*` variables. Account-V1 uses a regional routing host; a tag such as `NA1` is not that routing region.
- Riot account IDs resolve to PUUIDs through Account-V1. The Riot tag selects the regional account-routing cluster and platform host; compare tier, division, then LP to choose a player's highest account rank.
- A roster player can link up to five distinct Riot IDs. Resolve and validate all accounts before saving the player so failed lookups do not create a partial roster entry.
- Store only bcrypt password hashes. An HttpOnly session cookie prevents frontend JavaScript from reading the authentication token.
- Express can serve the Vite `dist` bundle from a `public` folder after deployment, with a history fallback for React Router routes.
- JSON file storage is useful for a small coursework service but should be replaced by a database for production use or multiple server instances.
- WebSockets keep a persistent full-duplex connection after the HTTP upgrade, so they are useful for server-pushed live updates without polling.
- Authenticate WebSocket connections too: browser cookies are sent during the upgrade, and the backend must validate the session before opening the message channel.
- A shared Node HTTP server can host both Express routes and a `ws` WebSocketServer; handle upgrades on a dedicated `/ws` path.
- Send only owner-scoped WebSocket activity to connected clients, and keep MongoDB operations as the source of truth.
- Browser WebSocket URLs use `wss:` for HTTPS sites and `ws:` for local HTTP sites.
- Vite needs `ws: true` when proxying `/ws` during local development.
- Riot Match-V5 IDs and details should be queried through the account's regional match-routing cluster.
- Summarize the last 50 ranked Solo Queue matches and divide the data by Riot individual position: Top, Jungle, Middle, Bottom, Utility, or unclassified.
