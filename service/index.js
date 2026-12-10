import 'dotenv/config';
import bcrypt from 'bcryptjs';
import cookieParser from 'cookie-parser';
import express from 'express';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatSoloQueueRank, highestRankedAccount } from './rank.js';

const port = process.argv.length > 2 ? process.argv[2] : 4000;
const app = express();
const serviceDirectory = path.dirname(fileURLToPath(import.meta.url));
const dataDirectory = path.join(serviceDirectory, 'data');
const dataFile = path.join(dataDirectory, 'store.json');
const sessionCookieName = 'teamview_session';
const sessionLifetimeMs = 7 * 24 * 60 * 60 * 1000;
const maximumAccountsPerPlayer = 5;
const accountRoutingHost = 'americas.api.riotgames.com';
const platformRoutingHost = 'na1.api.riotgames.com';

function emptyStore() {
  return { users: [], sessions: [], teams: [], plans: [], activities: [] };
}

async function loadStore() {
  await mkdir(dataDirectory, { recursive: true });
  try {
    const saved = await readFile(dataFile, 'utf8');
    const parsed = JSON.parse(saved);
    for (const key of ['users', 'sessions', 'teams', 'plans', 'activities']) {
      if (!Array.isArray(parsed[key])) {
        throw new Error(`Data store is missing the ${key} collection.`);
      }
    }
    for (const team of parsed.teams) {
      team.region = 'North America';
      for (const player of team.players) {
        if (!Array.isArray(player.accounts)) {
          player.accounts = player.riotAccount ? [player.riotAccount] : [];
          delete player.riotAccount;
        }
      }
    }
    return parsed;
  } catch (error) {
    if (error.code === 'ENOENT') {
      const store = emptyStore();
      await writeFile(dataFile, JSON.stringify(store, null, 2), 'utf8');
      return store;
    }
    throw error;
  }
}

let store;
let pendingWrite = Promise.resolve();

function persistStore() {
  pendingWrite = pendingWrite.catch(() => {}).then(async () => {
    await mkdir(dataDirectory, { recursive: true });
    const temporaryFile = `${dataFile}.${randomUUID()}.tmp`;
    await writeFile(temporaryFile, JSON.stringify(store, null, 2), 'utf8');
    await rename(temporaryFile, dataFile);
  });
  return pendingWrite;
}

function apiError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function requireText(value, label, maximumLength = 100) {
  if (typeof value !== 'string' || value.trim().length === 0 || value.trim().length > maximumLength) {
    throw apiError(400, `${label} is required and must be at most ${maximumLength} characters.`);
  }
  return value.trim();
}

function publicUser(user) {
  return { id: user.id, email: user.email, displayName: user.displayName };
}

function tokenDigest(token) {
  return createHash('sha256').update(token).digest('hex');
}

function getSessionToken(request) {
  const authorization = request.get('authorization');
  if (authorization?.startsWith('Bearer ')) {
    return authorization.slice('Bearer '.length);
  }
  return request.cookies[sessionCookieName];
}

function findCurrentUser(request) {
  const token = getSessionToken(request);
  if (!token) {
    return null;
  }

  const digest = tokenDigest(token);
  const session = store.sessions.find((item) => item.tokenHash === digest);
  if (!session || Date.parse(session.expiresAt) <= Date.now()) {
    return null;
  }
  return store.users.find((item) => item.id === session.userId) ?? null;
}

function requireAuth(request, response, next) {
  const user = findCurrentUser(request);
  if (!user) {
    response.status(401).json({ error: 'Sign in to use this endpoint.' });
    return;
  }
  request.user = user;
  next();
}

function currentUserTeam(request, teamId) {
  return store.teams.find((team) => team.id === teamId && team.ownerId === request.user.id);
}

function addActivity(ownerId, message) {
  store.activities.unshift({
    id: randomUUID(),
    ownerId,
    message,
    createdAt: new Date().toISOString(),
  });
  store.activities = store.activities.slice(0, 1000);
}

function setSessionCookie(response, token, expiresAt) {
  response.cookie(sessionCookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.SESSION_COOKIE_SECURE === 'true',
    expires: expiresAt,
    path: '/',
  });
}

async function createSession(user, response) {
  const token = randomUUID();
  const expiresAt = new Date(Date.now() + sessionLifetimeMs);
  store.sessions = store.sessions.filter((session) => Date.parse(session.expiresAt) > Date.now());
  store.sessions.push({
    tokenHash: tokenDigest(token),
    userId: user.id,
    expiresAt: expiresAt.toISOString(),
  });
  await persistStore();
  setSessionCookie(response, token, expiresAt);
}

async function riotRequest(url) {
  const apiKey = process.env.RIOT_API_KEY?.trim();
  if (!apiKey) {
    throw apiError(503, 'Riot API is not configured. Set RIOT_API_KEY in the backend service environment and restart the service.');
  }
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(url, {
      headers: { 'X-Riot-Token': apiKey },
      signal: controller.signal,
    });

    if (response.status === 404) {
      throw apiError(404, 'Riot could not find this account or its League of Legends profile. Check the Riot ID.');
    }
    if (response.status === 401 || response.status === 403) {
      throw apiError(503, 'Riot rejected the configured API key. Check that RIOT_API_KEY is valid and active.');
    }
    if (response.status === 429) {
      throw apiError(429, 'Riot API rate limit reached. Wait briefly before trying again.');
    }
    if (!response.ok) {
      console.error(`Riot account lookup failed with HTTP ${response.status}.`);
      throw apiError(502, 'Riot could not complete the account lookup. Try again later.');
    }

    return response.json();
  } catch (error) {
    if (error.name === 'AbortError') {
      throw apiError(504, 'Riot account lookup timed out. Try again.');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function riotAccountLookup(riotId) {
  const match = /^(.+?)#([^#]+)$/.exec(riotId);
  if (!match) {
    throw apiError(400, `Enter Riot IDs in gameName#tagLine format, for example 36sweaters#NA1.`);
  }
  const gameName = requireText(match[1], 'Game name', 64);
  const tagLine = requireText(match[2], 'Tag line', 16);
  const accountUrl = `https://${accountRoutingHost}/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`;
  const account = await riotRequest(accountUrl);
  if (!account.puuid || !account.gameName || !account.tagLine) {
    console.error('Riot account lookup returned an incomplete account record.');
    throw apiError(502, 'Riot returned incomplete account information.');
  }

  const summonerUrl = `https://${platformRoutingHost}/lol/summoner/v4/summoners/by-puuid/${encodeURIComponent(account.puuid)}`;
  const summoner = await riotRequest(summonerUrl);
  if (!summoner.id) {
    throw apiError(404, 'Riot account was found, but no North American League of Legends profile was found.');
  }

  const leagueUrl = `https://${platformRoutingHost}/lol/league/v4/entries/by-summoner/${encodeURIComponent(summoner.id)}`;
  const leagueEntries = await riotRequest(leagueUrl);
  if (!Array.isArray(leagueEntries)) {
    console.error('Riot ranked lookup returned an invalid response.');
    throw apiError(502, 'Riot returned invalid ranked league information.');
  }
  const soloQueueEntry = leagueEntries.find((entry) => entry.queueType === 'RANKED_SOLO_5x5');
  const soloQueueRank = soloQueueEntry
    ? {
      tier: soloQueueEntry.tier,
      division: soloQueueEntry.rank,
      leaguePoints: soloQueueEntry.leaguePoints,
      wins: soloQueueEntry.wins,
      losses: soloQueueEntry.losses,
    }
    : null;
  if (soloQueueRank) {
    soloQueueRank.label = formatSoloQueueRank(soloQueueRank);
  }

  return {
    puuid: account.puuid,
    gameName: account.gameName,
    tagLine: account.tagLine,
    riotId: `${account.gameName}#${account.tagLine}`,
    soloQueueRank,
  };
}

function updatePlayerRanks(player, accounts) {
  player.accounts = accounts;
  const highestAccount = highestRankedAccount(accounts);
  player.bestRank = highestAccount?.soloQueueRank ?? null;
  player.rank = formatSoloQueueRank(player.bestRank);
  player.trend = player.bestRank ? `${player.bestRank.leaguePoints} LP` : 'Unranked';
}

async function lookupPlayerAccounts(riotIds) {
  if (!Array.isArray(riotIds) || riotIds.length === 0 || riotIds.length > maximumAccountsPerPlayer) {
    throw apiError(400, `Add between 1 and ${maximumAccountsPerPlayer} Riot accounts for each player.`);
  }

  const uniqueIds = new Set(riotIds.map((riotId) => (
    typeof riotId === 'string' ? riotId.trim().toLocaleLowerCase() : ''
  )));
  if (uniqueIds.size !== riotIds.length || uniqueIds.has('')) {
    throw apiError(400, 'Enter up to 5 distinct Riot IDs.');
  }

  return Promise.all(riotIds.map((riotId) => (
    riotAccountLookup(requireText(riotId, 'Riot ID', 100))
  )));
}

app.use(express.json({ limit: '32kb' }));
app.use(cookieParser());
app.use((request, response, next) => {
  request.body ??= {};
  next();
});

app.get('/api/health', (request, response) => {
  response.json({ status: 'ok' });
});

app.post('/api/auth/register', async (request, response, next) => {
  try {
    const email = requireText(request.body.email, 'Email', 254).toLowerCase();
    const displayName = requireText(request.body.displayName, 'Display name', 80);
    const password = request.body.password;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw apiError(400, 'Enter a valid email address.');
    }
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      throw apiError(400, 'Password must be between 8 and 128 characters.');
    }
    if (store.users.some((user) => user.email === email)) {
      throw apiError(409, 'An account with that email already exists.');
    }

    const user = {
      id: randomUUID(),
      email,
      displayName,
      passwordHash: await bcrypt.hash(password, 12),
      createdAt: new Date().toISOString(),
    };
    store.users.push(user);
    addActivity(user.id, `${displayName} created a TeamView account.`);
    await persistStore();
    await createSession(user, response);
    response.status(201).json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/login', async (request, response, next) => {
  try {
    const email = requireText(request.body.email, 'Email', 254).toLowerCase();
    const password = request.body.password;
    const user = store.users.find((item) => item.email === email);
    if (!user || typeof password !== 'string' || !(await bcrypt.compare(password, user.passwordHash))) {
      throw apiError(401, 'Email or password is incorrect.');
    }

    await createSession(user, response);
    addActivity(user.id, `${user.displayName} signed in.`);
    await persistStore();
    response.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/logout', requireAuth, async (request, response, next) => {
  try {
    const token = getSessionToken(request);
    const digest = tokenDigest(token);
    store.sessions = store.sessions.filter((session) => session.tokenHash !== digest);
    response.clearCookie(sessionCookieName, { httpOnly: true, sameSite: 'lax', path: '/' });
    await persistStore();
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.get('/api/auth/me', (request, response) => {
  const user = findCurrentUser(request);
  response.json({ user: user ? publicUser(user) : null });
});

app.get('/api/profile', requireAuth, (request, response) => {
  response.json({ user: publicUser(request.user) });
});

app.use('/api', requireAuth);

app.get('/api/teams', (request, response) => {
  response.json(store.teams.filter((team) => team.ownerId === request.user.id));
});

app.post('/api/teams', async (request, response, next) => {
  try {
    const name = requireText(request.body.name, 'Team name', 80);
    const now = new Date().toISOString();
    const team = {
      id: randomUUID(),
      ownerId: request.user.id,
      name,
      region: 'North America',
      createdAt: now,
      updatedAt: now,
      players: [],
    };
    store.teams.unshift(team);
    addActivity(request.user.id, `${team.name} was created.`);
    await persistStore();
    response.status(201).json(team);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/teams/:teamId', async (request, response, next) => {
  try {
    const team = currentUserTeam(request, request.params.teamId);
    if (!team) {
      throw apiError(404, 'Team not found.');
    }
    store.teams = store.teams.filter((item) => item.id !== team.id);
    store.plans = store.plans.filter((plan) => plan.teamId !== team.id);
    addActivity(request.user.id, `${team.name} was removed.`);
    await persistStore();
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.post('/api/teams/:teamId/players', async (request, response, next) => {
  try {
    const team = currentUserTeam(request, request.params.teamId);
    if (!team) {
      throw apiError(404, 'Team not found.');
    }

    const name = requireText(request.body.name, 'Player name', 80);
    const position = requireText(request.body.position, 'Position', 30);
    if (!['Top', 'Jungle', 'Mid', 'Bottom', 'Support', 'Substitute'].includes(position)) {
      throw apiError(400, 'Choose a valid team position.');
    }
    const accounts = await lookupPlayerAccounts(request.body.accounts);
    const accountIds = new Set(accounts.map((account) => account.puuid));
    if (accountIds.size !== accounts.length) {
      throw apiError(400, 'The same Riot account was entered more than once.');
    }
    if (team.players.some((player) => (
      player.accounts?.some((account) => accountIds.has(account.puuid))
    ))) {
      throw apiError(409, 'One of these Riot accounts is already linked to a player on this team.');
    }

    const now = new Date().toISOString();
    const player = {
      id: randomUUID(),
      name,
      position,
      rank: 'Unranked',
      trend: 'Unranked',
      focus: 'No coaching focus yet',
      accounts: [],
      bestRank: null,
      createdAt: now,
      lastRiotRefresh: now,
    };
    updatePlayerRanks(player, accounts);
    team.players.push(player);
    team.updatedAt = now;
    addActivity(request.user.id, `${name} was added to ${team.name} as ${position} with ${accounts.length} Riot account(s).`);
    await persistStore();
    response.status(201).json(player);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/teams/:teamId/players/:playerId', async (request, response, next) => {
  try {
    const team = currentUserTeam(request, request.params.teamId);
    if (!team) {
      throw apiError(404, 'Team not found.');
    }
    const player = team.players.find((item) => item.id === request.params.playerId);
    if (!player) {
      throw apiError(404, 'Player not found.');
    }

    team.players = team.players.filter((item) => item.id !== player.id);
    team.updatedAt = new Date().toISOString();
    addActivity(request.user.id, `${player.name} was removed from ${team.name}.`);
    await persistStore();
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.post('/api/teams/:teamId/players/:playerId/refresh', async (request, response, next) => {
  try {
    const team = currentUserTeam(request, request.params.teamId);
    const player = team?.players.find((item) => item.id === request.params.playerId);
    if (!team || !player) {
      throw apiError(404, 'Player not found.');
    }
    if (!Array.isArray(player.accounts) || player.accounts.length === 0) {
      throw apiError(400, 'This player has no linked Riot accounts.');
    }

    const accounts = await lookupPlayerAccounts(player.accounts.map((account) => account.riotId));
    updatePlayerRanks(player, accounts);
    player.lastRiotRefresh = new Date().toISOString();
    team.updatedAt = player.lastRiotRefresh;
    addActivity(request.user.id, `Riot accounts and Solo/Duo ranks refreshed for ${player.name}.`);
    await persistStore();
    response.json(player);
  } catch (error) {
    next(error);
  }
});

app.get('/api/plans', (request, response) => {
  response.json(store.plans.filter((plan) => plan.ownerId === request.user.id));
});

app.post('/api/plans', async (request, response, next) => {
  try {
    const team = currentUserTeam(request, request.body.teamId);
    if (!team) {
      throw apiError(404, 'Team not found.');
    }
    const focus = requireText(request.body.focus, 'Practice focus', 1000);
    const recipientId = request.body.recipientId === 'team'
      ? 'team'
      : requireText(request.body.recipientId, 'Recipient', 80);
    const recipient = team.players.find((player) => player.id === recipientId);
    if (recipientId !== 'team' && !recipient) {
      throw apiError(400, 'Choose a player on this team or the entire team.');
    }

    const plan = {
      id: randomUUID(),
      ownerId: request.user.id,
      teamId: team.id,
      teamName: team.name,
      recipientId,
      recipientName: recipient ? `${recipient.name} — ${recipient.position}` : 'Entire team',
      focus,
      createdAt: new Date().toISOString(),
      shared: false,
    };
    store.plans.unshift(plan);
    addActivity(request.user.id, `Coaching plan saved for ${plan.recipientName}.`);
    await persistStore();
    response.status(201).json(plan);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/plans/:planId', async (request, response, next) => {
  try {
    const plan = store.plans.find((item) => item.id === request.params.planId && item.ownerId === request.user.id);
    if (!plan) {
      throw apiError(404, 'Coaching plan not found.');
    }
    store.plans = store.plans.filter((item) => item.id !== plan.id);
    await persistStore();
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.get('/api/activity', (request, response) => {
  response.json(store.activities.filter((item) => item.ownerId === request.user.id).slice(0, 20));
});

app.use('/api', (request, response) => {
  response.status(404).json({ error: 'The requested service endpoint was not found.' });
});

app.use(express.static('public'));

app.get('*', (request, response, next) => {
  if (path.extname(request.path)) {
    response.status(404).end();
    return;
  }
  response.sendFile(path.join(serviceDirectory, 'public', 'index.html'), (error) => {
    if (error) {
      next(error);
    }
  });
});

app.use((error, request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }
  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) {
    console.error(error);
  }
  response.status(status).json({
    error: status === 500 ? 'The service could not complete the request.' : error.message,
  });
});

store = await loadStore();
app.listen(port, () => {
  console.log(`TeamView service listening on port ${port}.`);
});
