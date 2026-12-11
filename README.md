# TeamView

[My Notes](notes.md)

TeamView is a coaching tool for amateur League of Legends teams. The website will allow coaches and team captains to get insights into each players performance within solo queue via Riot API, and have coaching recommendations pushed directly to your team discord server. The program itself will compare recent rank and game performance with historic levels, give insights into drafts and matchups your players don't know how to play, and show each player's greatest individual strengths.


### Elevator pitch

TeamView turns your amateur League of Legends team coaching experience from a disjointed mess of meaningless stats and numbers into a streamlined process completed through just a few clicks. TeamView takes the hard work out of your hands and lets the data speak for itself: showing you the best way to implement large amounts of solo queue data taken directly from the Riot API into your practice.

### Design

![Design image](design.jpg)

![image](diagram.jpg)
### Key features

- Secure login via HTTPS
- Create a team and attach player's accounts to multiple positions, including substitutes
- Pull statistics directly from riot api and compile them into an easy to read summary
- Push improvement stats and coaching plans from the website directly into Discord

### Technologies

I am going to use the required technologies in the following ways.

- **HTML** - Several webpages allowing for the creation and management of teams.
- **CSS** - Application styling that looks good on different screen sizes, uses good whitespace, color choice and contrast.
- **React** - Provides login, team creation/management, buttons to push coaching to Discord/update stats.
- **Service** - Backend Services including:
    - login
    - storage of player statistics to judge improvement of players over a given period
    - retrieval requests to Riot API @ https://developer.riotgames.com/
    - Discord integration
- **DB/Login** - Stores users and their teams in database. Stores players and stats in database. Register and login users. Credentials securely stored in database.
- **WebSocket** - Real-time communication between the backend and coaching dashboard

## 🚀 Specification Deliverable

> [!NOTE]
> Fill in this sections as the submission artifact for this deliverable. You can refer to this [example](https://github.com/webprogramming260/startup-example/blob/main/README.md) for inspiration.

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] I completed the prerequisites for this deliverable (Git commit requirement)
- [x] Proper use of Markdown
- [x] A concise and compelling elevator pitch
- [x] Description of key features
- [x] Description of how you will use each technology including your 3rd party API and use of WebSocket
- [x] One or more rough sketches of your application. Images must be embedded in this file using Markdown image references.

## 🚀 AWS deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **Rented EC2 server** - I did complete this part of the deliverable.
- [x] **Leased domain name** - I did complete this part of the deliverable.
- [x] **Server accessible** from my domain: [https://teamview.click](https://teamview.click)

## 🚀 HTML deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **Prerequisites** - I completed this part of the deliverable
- [x] **HTML pages** - Added `index.html` (home and login), `teams.html` (team list), `new-team.html` (team creation), `team.html` (team dashboard), `player.html` (player performance), and `coaching.html` (coaching workspace).
- [x] **Proper HTML element usage** - Each page uses semantic `header`, `nav`, `main`, and `footer` elements, with labeled sections, accessible forms, and structured tables where appropriate.
- [x] **Links** - Added navigation between the home, team list, team creation, dashboard, player, and coaching pages.
- [x] **Text** - Added TeamView-specific guidance, example team/player performance, and coaching-plan content based on the startup specification and sketches.
- [x] **3rd party API placeholder** - Documented planned Riot API profile and match-history retrieval on the team dashboard and player profile; no external API request is implemented.
- [x] **Images** - Added original local SVG illustrations for the home, team list, roster, player profiles, and coaching workspace; the home page uses a custom strategy illustration instead of the original sketch.
- [x] **Login placeholder** - Added a login form placeholder on the home page and a clearly labeled demo username on the prototype pages; authentication is not implemented.
- [x] **DB data placeholder** - Added clearly identified static sample team, roster, and performance content; no database connection or persistence is implemented.
- [x] **WebSocket placeholder** - Added disconnected status and example live-update output on the team dashboard and coaching workspace; no WebSocket connection is implemented.

The original pages were a static HTML prototype. Forms, authentication, persistence, Riot API access, Discord sharing, and WebSocket communication remain documented placeholders for later deliverables.

## 🚀 CSS deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **Prerequisites** - I completed this part of the deliverable.
- [x] **Visually appealing colors and layout** - Added a shared dark navy and teal visual theme, readable page hierarchy, styled cards, tables, forms, navigation, footer, and illustrations in `styles.css`.
- [x] **Use of a CSS framework** - Added Pico.css 2 through its jsDelivr stylesheet (not Bootstrap), with TeamView-specific CSS overrides.
- [x] **All visual elements styled using CSS** - Styled page layout, navigation, headings, links, forms, buttons, tables, figures, portraits, status output, and footer with the shared stylesheet.
- [x] **Responsive layout** - Used CSS Grid and Flexbox, fluid sizing, mobile breakpoints, and horizontally scrollable tables for narrow screens.
- [x] **Imported font** - Imported DM Sans and Space Grotesk from Google Fonts.
- [x] **Selector types** - Used element, class, ID, pseudo-class, pseudo-element, attribute, and media-query selectors in `styles.css`.
- [x] **Favicon** - Added a local TeamView SVG favicon and linked it from each HTML page.

The original HTML prototype used Pico.css. The React app now uses Bootstrap installed through npm, Google Fonts from their CDN, and the custom TeamView styling in `styles.css`.

## 🚀 React part 1: Routing deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **Simon prerequisite** - The Simon React version deployed at [simon.cs260.click](https://simon.cs260.click)
- [x] **GitHub link** - Added a prominent link to [the TeamView repository](https://github.com/36sweaters/startup) in the shared site header and home page footer.
- [x] **Vite and dependencies** - Added Vite scripts and npm dependencies for React, React DOM, React Router, Bootstrap, and the Vite React plugin in `package.json`; `index.html` now loads the React entry point.
- [x] **React components** - Converted the home, teams, create-team, roster, player profile, and coaching pages into React components under `src/pages/`, and added a shared header/navigation/footer layout.
- [x] **React Router** - Added client-side routes for all six pages and a fallback redirect to the home page. Internal navigation now uses React Router links.
- [x] **Assets and styles** - Moved runtime images and favicon into `public/`, preserved the custom stylesheet, and imported Bootstrap and TeamView CSS through the React entry point. Static sample data and integration placeholders remain unchanged in purpose.
- [x] **Deployment** - deployed.

## 🚀 React part 2: Reactivity deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **Simon prerequisite** - The Simon React app was deployed at [simon.cs260.click](https://simon.cs260.click).
- [x] **GitHub link and author name** - The shared header and footer display Carter Behrend and link to [the TeamView repository](https://github.com/36sweaters/startup).
- [x] **Interactive demo session** - The home page registers and signs into a backend account; the shared header provides sign out. Passwords are sent only to the backend for hashing and verification.
- [x] **Team and roster management** - Create and remove teams, add and remove roster players, search by name, and filter by position. Roster lists automatically sort Top, Jungle, Mid, Bottom, Support, then substitutes. Authenticated application data persists in MongoDB.
- [x] **Player profiles** - Select a team member, see each linked Riot account and its Solo/Duo rank, and refresh account data. Seeded sample ranks and LP values remain clearly identified as non-live data.
- [x] **Coaching plans** - Choose a team and recipient, then save and delete plans through the protected service. No Discord request is sent.
- [x] **External and realtime services** - Riot account refreshes call Riot Account-V1, Summoner-V4, and League-V4 through the backend. A `useEffect` interval polls the protected activity endpoint and cleans up when the page unmounts.
- [x] **React state and lifecycle** - Components use `useState` for forms, filters, selection, and feedback; the shared data provider persists changes with `useEffect`. Player summary data is passed through component props.
- [x] **Deployment** - deployed

Accounts, teams, players, coaching plans, and activity are now served by the Node service; clearing browser storage does not reset those records.

## 🚀 Service deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **Simon prerequisite** - Simon React and Simon Service were implemented previously. No Simon deployment was performed as part of this TeamView change.
- [x] **Node.js/Express HTTP service** - Added a separate backend app under `service/`; it listens on port 4000 by default and has a VS Code Node debugger configuration.
- [x] **Static middleware for frontend** - Express serves the Vite production bundle from `service/public` and falls back to the React entry page for client-side routes. Vite proxies local `/api` requests to port 4000.
- [x] **Third-party Riot API** - The service calls Riot Account-V1, Summoner-V4, and League-V4 to verify Riot IDs and retrieve each account's regional Solo/Duo rank. The frontend submits data to TeamView; the Riot API key remains server-side.
- [x] **Multiple accounts and highest rank** - Roster players can be created without Riot accounts, then later receive 1–5 distinct Riot IDs from the player profile. The roster displays each regional Solo/Duo rank and selects the player's highest rank by tier, division, and LP; rank refresh updates all linked accounts.
- [x] **Account linking and match summaries** - Linking an account from a player profile adds one Riot ID without replacing existing accounts. The refresh action retrieves ranks and summarizes up to the player's last 40 Solo Queue matches, including champion usage, win rate, K/D/A, and CS per minute when Match-V5 data is available.
- [x] **Roster presentation** - Team dashboards show the player's position, Riot profile icon, rank, coaching note, and profile action. The player profile uses the highest-ranked linked account's Riot profile icon beside the player name, and navigation actions use styled buttons instead of bare links.
- [x] **Riot profile icons** - Players with linked Riot accounts display the profile icon from their highest-ranked Solo Queue account. Accounts without a linked icon use a basic profile silhouette, and Refresh updates both rank and icon data.
- [x] **Backend application endpoints** - Added authenticated team, player, coaching plan, profile, and activity endpoints. TeamView persists application data in a JSON store on the service.
- [x] **Frontend service calls** - React uses `fetch` for authentication and protected application operations, including team and roster CRUD, coaching plans, Riot account/rank refresh, and activity polling.
- [x] **Authentication and authorization** - Added registration, login, logout, an authenticated profile endpoint, and account-scoped team/plan endpoints. Sessions use an HttpOnly cookie; team and plan data is scoped to the signed-in user.
- [x] **BCrypt password hashing** - New passwords are hashed with bcryptjs; only password hashes are stored.

### Running the service locally

Install Node.js, then in two terminals from the repository root:

1. Run `npm install`, then `npm run dev` for Vite at `http://localhost:5173`.
2. Run `cd service`, `npm install`, then `npm start` for Express at port 4000.
3. Copy `service/.env.example` to `service/.env`, add a valid Riot development API key as `RIOT_API_KEY`, and restart Express. Do not put the key in React/Vite environment variables or commit it.
4. Register an account from the home page. Create a team, then add a player to its roster without Riot account details or enter 1–5 distinct Riot IDs in `gameName#tagLine` form (for example, `Player#NA1` or `Player#EUW1`). Accounts can also be linked later from the player's profile. Supported platform tags select the correct regional account and ranked-league endpoints. When accounts are entered, a player is saved only if all entered accounts are found.

The Riot API key is configured in `service/.env` and remains server-only. Account lookup selects Riot's Americas, Europe, Asia, or SEA routing cluster from the Riot tag, then queries the matching platform for summoner and ranked data. The deployment script includes `service/.env` in the service package and also preserves an existing `/home/ubuntu/.config/startup/.env` server configuration between deployments. Set `SESSION_COOKIE_SECURE=true` for HTTPS production. Never put the Riot key in frontend code or the public deployment bundle.

The backend rank tests can be run from the `service` directory with `npm test`.

Account credentials and app records are now stored in MongoDB rather than a local JSON file. The Riot API key and database configuration are excluded from Git. Session cookies are HttpOnly; set `SESSION_COOKIE_SECURE=true` when serving the app over HTTPS.

## 🚀 DB deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **Prerequisites** - TeamView has a prominent GitHub repository link in the shared header and footer.
- [x] **MongoDB application data** - Teams, roster players, linked Riot account/rank data, coaching plans, and activity records are stored in MongoDB collections through the Node.js/Express service.
- [x] **MongoDB credentials** - Registration and login records are stored in MongoDB. Passwords are never stored directly: the service stores bcrypt password hashes and uses HttpOnly session cookies for authorized access.
- [x] **Authorization** - MongoDB reads and writes are scoped to the signed-in user's ID. Teams and coaching plans owned by another account cannot be viewed or modified.
- [x] **Database configuration** - Set `MONGODB_URI` and `MONGODB_DB_NAME` in `service/.env`, or provide `service/dbConfig.json` using `uri`/`connectionString` plus optional `databaseName` (both are excluded from Git). Existing coursework-style `hostname`, `userName`, and `password` dbConfig fields are also supported.

The service no longer uses `service/data/store.json` for accounts or application records. It creates indexes for users, sessions, teams, plans, and activity and uses a separate MongoDB document for each TeamView user and owned resource.

For local MongoDB:

1. Run MongoDB locally or use MongoDB Atlas.
2. Copy `service/.env.example` to `service/.env`.
3. Set `MONGODB_URI` and `MONGODB_DB_NAME=teamview`, plus `RIOT_API_KEY` and `SESSION_COOKIE_SECURE=false` if Riot lookup and local login are being used.
4. Run `cd service`, `npm install`, and `npm start`.

## 🚀 WebSocket deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **Prerequisites** - TeamView has a prominent GitHub repository link and documents the backend, database, authentication, Riot integration, and WebSocket implementation in this repository.
- [x] **Backend listens for WebSocket connection** - Express shares an HTTP server with a `ws` WebSocketServer. Connections to `/ws` are authenticated using the same HttpOnly TeamView session cookie used by protected API routes.
- [x] **Frontend makes WebSocket connection** - The React app opens a browser `WebSocket` connection after login and reconnects automatically if the connection drops.
- [x] **Data sent over WebSocket connection** - MongoDB-backed team, roster, player, account, coaching-plan, and sign-in events are converted into activity records and pushed from the backend to the owner's live connection.
- [x] **WebSocket data displayed** - The Live team activity interface displays the connection state and new activity messages as soon as they arrive.
- [x] **Application is fully functional** - TeamView no longer depends on polling for live activity updates. REST endpoints remain the source of truth for CRUD operations, MongoDB persists the data, and WebSockets push notifications for subsequent changes.

The Vite development server proxies `/ws` to the Express backend on port 4000 with WebSocket support enabled.
