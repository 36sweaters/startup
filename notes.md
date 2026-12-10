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
