import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import cookieParser from 'cookie-parser';
import express from 'express';
import { createHash, randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocket, WebSocketServer } from 'ws';
import { connectDatabase } from './db.js';
import { formatSoloQueueRank, highestRankedAccount } from './rank.js';
import { riotRegionForTag } from './region.js';

const port = process.argv.length > 2 ? process.argv[2] : 4000;
const app = express();
const serviceDirectory = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(serviceDirectory, '.env') });
const sessionCookieName = 'teamview_session';
const sessionLifetimeMs = 7 * 24 * 60 * 60 * 1000;
const maximumAccountsPerPlayer = 5;

let collections;
let activityWebSockets;

function parseCookies(cookieHeader) {
  const cookies = {};
  for (const part of (cookieHeader || '').split(';')) {
    const separator = part.indexOf('=');
    if (separator > 0) {
      cookies[part.slice(0, separator).trim()] = decodeURIComponent(part.slice(separator + 1).trim());
    }
  }
  return cookies;
}

function sendActivityToOwner(ownerId, activity) {
  for (const [socket, socketOwnerId] of activityWebSockets.entries()) {
    if (socketOwnerId === ownerId && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: 'activity', activity }));
    }
  }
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

async function findCurrentUser(request) {
  const token = getSessionToken(request);
  if (!token) {
    return null;
  }

  const digest = tokenDigest(token);
  const session = await collections.sessions.findOne({ tokenHash: digest });
  if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
    return null;
  }
  return await collections.users.findOne({ id: session.userId }) ?? null;
}

async function requireAuth(request, response, next) {
  try {
    const user = await findCurrentUser(request);
    if (!user) {
      response.status(401).json({ error: 'Sign in to use this endpoint.' });
      return;
    }
    request.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

function currentUserTeam(request, teamId) {
  return collections.teams.findOne({ id: teamId, ownerId: request.user.id });
}

async function addActivity(ownerId, message) {
  const activity = {
    id: randomUUID(),
    ownerId,
    message,
    createdAt: new Date().toISOString(),
  };
  await collections.activities.insertOne(activity);
  sendActivityToOwner(ownerId, activity);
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
  await collections.sessions.deleteMany({ expiresAt: { $lt: new Date() } });
  await collections.sessions.insertOne({
    tokenHash: tokenDigest(token),
    userId: user.id,
    expiresAt,
  });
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
    throw apiError(400, `Enter Riot IDs in gameName#tagLine format, for example Player#NA1.`);
  }
  const gameName = requireText(match[1], 'Game name', 64);
  const tagLine = requireText(match[2], 'Tag line', 16);
  const region = riotRegionForTag(tagLine);
  if (!region) {
    throw apiError(400, 'Use a supported Riot platform tag, such as NA1, BR1, EUW1, EUN1, KR, JP1, OC1, or VN2.');
  }
  const accountUrl = `https://${region.accountRoutingHost}/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`;
  const account = await riotRequest(accountUrl);
  if (!account.puuid || !account.gameName || !account.tagLine) {
    console.error('Riot account lookup returned an incomplete account record.');
    throw apiError(502, 'Riot returned incomplete account information.');
  }

  const leagueUrl = `https://${region.platformRoutingHost}/lol/league/v4/entries/by-puuid/${encodeURIComponent(account.puuid)}`;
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
    platform: region.platform,
    matchRoutingHost: region.matchRoutingHost,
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

function normalizePlayerPosition(position) {
  const normalized = String(position || '').toUpperCase();
  if (normalized === 'TOP') return 'Top';
  if (normalized === 'JUNGLE') return 'Jungle';
  if (normalized === 'MIDDLE' || normalized === 'MID') return 'Mid';
  if (normalized === 'BOTTOM' || normalized === 'DUO_CARRY' || normalized === 'ADC') return 'Bottom';
  if (normalized === 'UTILITY' || normalized === 'SUPPORT' || normalized === 'DUO_SUPPORT') return 'Support';
  return 'Other';
}

function summarizeGames(games) {
  if (!games.length) {
    return null;
  }
  const wins = games.filter((game) => game.win).length;
  const kills = games.reduce((sum, game) => sum + game.kills, 0);
  const deaths = games.reduce((sum, game) => sum + game.deaths, 0);
  const assists = games.reduce((sum, game) => sum + game.assists, 0);
  const totalMinutes = games.reduce((sum, game) => sum + game.gameDurationSeconds / 60, 0);
  const cs = games.reduce((sum, game) => sum + game.cs, 0);
  const championStats = new Map();

  for (const game of games) {
    const current = championStats.get(game.championName) || {
      champion: game.championName,
      games: 0,
      wins: 0,
      kills: 0,
      deaths: 0,
      assists: 0,
      cs: 0,
      gameDurationSeconds: 0,
    };
    current.games += 1;
    current.wins += game.win ? 1 : 0;
    current.kills += game.kills;
    current.deaths += game.deaths;
    current.assists += game.assists;
    current.cs += game.cs;
    current.gameDurationSeconds += game.gameDurationSeconds;
    championStats.set(game.championName, current);
  }

  const champions = [...championStats.values()]
    .map((stat) => {
      const averageKills = stat.kills / stat.games;
      const averageDeaths = stat.deaths / stat.games;
      const averageAssists = stat.assists / stat.games;
      return {
        champion: stat.champion,
        games: stat.games,
        wins: stat.wins,
        winRate: Math.round((stat.wins / stat.games) * 100),
        averageKills: Number(averageKills.toFixed(1)),
        averageDeaths: Number(averageDeaths.toFixed(1)),
        averageAssists: Number(averageAssists.toFixed(1)),
        kda: Number(((averageKills + averageAssists) / Math.max(averageDeaths, 1)).toFixed(2)),
        csPerMinute: stat.gameDurationSeconds
          ? Number((stat.cs / (stat.gameDurationSeconds / 60)).toFixed(1))
          : 0,
      };
    })
    .sort((first, second) => second.games - first.games || second.winRate - first.winRate);

  const gameCount = games.length;
  const averageKills = kills / gameCount;
  const averageDeaths = deaths / gameCount;
  const averageAssists = assists / gameCount;
  return {
    gameCount,
    wins,
    losses: gameCount - wins,
    winRate: Math.round((wins / gameCount) * 100),
    averageKills: Number(averageKills.toFixed(1)),
    averageDeaths: Number(averageDeaths.toFixed(1)),
    averageAssists: Number(averageAssists.toFixed(1)),
    kda: Number(((averageKills + averageAssists) / Math.max(averageDeaths, 1)).toFixed(2)),
    csPerMinute: totalMinutes ? Number((cs / totalMinutes).toFixed(1)) : 0,
    champions,
  };
}

async function summarizeSoloQueueMatches(accounts) {
  if (!accounts.length) {
    return null;
  }

  const matchIds = new Set();
  for (const account of accounts) {
    if (matchIds.size >= 50) {
      break;
    }
    try {
      const routingHost = account.matchRoutingHost || 'americas.api.riotgames.com';
      const idsUrl = `https://${routingHost}/lol/match/v5/matches/by-puuid/${encodeURIComponent(account.puuid)}/ids?queue=420&start=0&count=50`;
      const ids = await riotRequest(idsUrl);
      if (Array.isArray(ids)) {
        for (const matchId of ids) {
          matchIds.add(matchId);
          if (matchIds.size >= 50) {
            break;
          }
        }
      }
    } catch (error) {
      console.error(`Could not retrieve Solo Queue match IDs for ${account.riotId}.`, error.message);
    }
  }

  const participantsByMatch = [];
  for (const matchId of matchIds) {
    const matchPrefix = matchId.split('_')[0]?.toUpperCase();
    const account = accounts.find((item) => (
      item.platform === matchPrefix ||
      (item.tagLine && item.tagLine.toUpperCase() === matchPrefix)
    ));
    const routingHost = account?.matchRoutingHost ||
      accounts.find((item) => item.matchRoutingHost)?.matchRoutingHost ||
      'americas.api.riotgames.com';
    try {
      const match = await riotRequest(`https://${routingHost}/lol/match/v5/matches/${encodeURIComponent(matchId)}`);
      const participant = match.info?.participants?.find((item) => (
        accounts.some((linkedAccount) => linkedAccount.puuid === item.puuid)
      ));
      if (participant && match.info.queueId === 420) {
        const position = normalizePlayerPosition(participant.individualPosition || participant.teamPosition || participant.lane);
        participantsByMatch.push({
          position,
          championName: participant.championName,
          win: participant.win,
          kills: participant.kills,
          deaths: participant.deaths,
          assists: participant.assists,
          cs: (participant.totalMinionsKilled ?? 0) + (participant.neutralMinionsKilled ?? 0),
          gameDurationSeconds: match.info.gameDuration || (match.info.gameEndTimestamp - match.info.gameCreation) / 1000,
        });
      }
    } catch (error) {
      console.error(`Could not retrieve Match-V5 data for ${matchId}.`, error.message);
    }
  }

  if (!participantsByMatch.length) {
    return null;
  }

  const overall = summarizeGames(participantsByMatch);
  const positionSummaries = ['Top', 'Jungle', 'Mid', 'Bottom', 'Support', 'Other']
    .map((position) => {
      const games = participantsByMatch.filter((game) => game.position === position);
      return { position, summary: summarizeGames(games) };
    })
    .filter((item) => item.summary);

  return {
    ...overall,
    positionSummaries,
    refreshedAt: new Date().toISOString(),
  };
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
  response.json({
    status: 'ok',
    riotApiConfigured: Boolean(process.env.RIOT_API_KEY?.trim()),
  });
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
    if (await collections.users.findOne({ email })) {
      throw apiError(409, 'An account with that email already exists.');
    }

    const user = {
      id: randomUUID(),
      email,
      displayName,
      passwordHash: await bcrypt.hash(password, 12),
      createdAt: new Date().toISOString(),
    };
    await collections.users.insertOne(user);
    await addActivity(user.id, `${displayName} created a TeamView account.`);
    await createSession(user, response);
    response.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      next(apiError(409, 'An account with that email already exists.'));
      return;
    }
    next(error);
  }
});

app.post('/api/auth/login', async (request, response, next) => {
  try {
    const email = requireText(request.body.email, 'Email', 254).toLowerCase();
    const password = request.body.password;
    const user = await collections.users.findOne({ email });
    if (!user || typeof password !== 'string' || !(await bcrypt.compare(password, user.passwordHash))) {
      throw apiError(401, 'Email or password is incorrect.');
    }

    await createSession(user, response);
    await addActivity(user.id, `${user.displayName} signed in.`);
    response.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/logout', requireAuth, async (request, response, next) => {
  try {
    const token = getSessionToken(request);
    const digest = tokenDigest(token);
    await collections.sessions.deleteOne({ tokenHash: digest });
    response.clearCookie(sessionCookieName, { httpOnly: true, sameSite: 'lax', path: '/' });
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.get('/api/auth/me', async (request, response, next) => {
  try {
    const user = await findCurrentUser(request);
    response.json({ user: user ? publicUser(user) : null });
  } catch (error) {
    next(error);
  }
});

app.get('/api/profile', requireAuth, (request, response) => {
  response.json({ user: publicUser(request.user) });
});

app.use('/api', requireAuth);

app.get('/api/teams', async (request, response) => {
  const teams = await collections.teams.find({ ownerId: request.user.id }).sort({ createdAt: -1 }).toArray();
  response.json(teams);
});

app.post('/api/teams', async (request, response, next) => {
  try {
    const name = requireText(request.body.name, 'Team name', 80);
    const now = new Date().toISOString();
    const team = {
      id: randomUUID(),
      ownerId: request.user.id,
      name,
      region: 'Global',
      createdAt: now,
      updatedAt: now,
      players: [],
    };
    await collections.teams.insertOne(team);
    await addActivity(request.user.id, `${team.name} was created.`);
    response.status(201).json(team);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/teams/:teamId', async (request, response, next) => {
  try {
    const team = await currentUserTeam(request, request.params.teamId);
    if (!team) {
      throw apiError(404, 'Team not found.');
    }
    await collections.teams.deleteOne({ id: team.id, ownerId: request.user.id });
    await collections.plans.deleteMany({ teamId: team.id, ownerId: request.user.id });
    await addActivity(request.user.id, `${team.name} was removed.`);
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.post('/api/teams/:teamId/players', async (request, response, next) => {
  try {
    const team = await currentUserTeam(request, request.params.teamId);
    if (!team) {
      throw apiError(404, 'Team not found.');
    }

    const name = requireText(request.body.name, 'Player name', 80);
    const position = requireText(request.body.position, 'Position', 30);
    if (!['Top', 'Jungle', 'Mid', 'Bottom', 'Support', 'Substitute'].includes(position)) {
      throw apiError(400, 'Choose a valid team position.');
    }
    let accounts = [];
    if (Array.isArray(request.body.accounts) && request.body.accounts.length > 0) {
      accounts = await lookupPlayerAccounts(request.body.accounts);
      const accountIds = new Set(accounts.map((account) => account.puuid));
      if (accountIds.size !== accounts.length) {
        throw apiError(400, 'The same Riot account was entered more than once.');
      }
      if (team.players.some((player) => (
        player.accounts?.some((account) => accountIds.has(account.puuid))
      ))) {
        throw apiError(409, 'One of these Riot accounts is already linked to a player on this team.');
      }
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
    await collections.teams.replaceOne({ id: team.id, ownerId: request.user.id }, team);
    await addActivity(request.user.id, `${name} was added to ${team.name} as ${position}${accounts.length ? ` with ${accounts.length} Riot account(s)` : ' without linked Riot accounts'}.`);
    response.status(201).json(player);
  } catch (error) {
    next(error);
  }
});

app.post('/api/teams/:teamId/players/:playerId/accounts', async (request, response, next) => {
  try {
    const team = await currentUserTeam(request, request.params.teamId);
    const player = team?.players.find((item) => item.id === request.params.playerId);
    if (!team || !player) {
      throw apiError(404, 'Player not found.');
    }

    const riotId = requireText(request.body.riotId, 'Riot ID', 100);
    const [account] = await lookupPlayerAccounts([riotId]);
    if (player.accounts?.some((item) => item.puuid === account.puuid)) {
      throw apiError(409, 'This Riot account is already linked to this player.');
    }
    if (team.players.some((item) => (
      item.id !== player.id && item.accounts?.some((linkedAccount) => linkedAccount.puuid === account.puuid)
    ))) {
      throw apiError(409, 'One of these Riot accounts is already linked to another player on this team.');
    }

    if ((player.accounts?.length || 0) >= maximumAccountsPerPlayer) {
      throw apiError(400, `A player can have up to ${maximumAccountsPerPlayer} Riot accounts.`);
    }
    const accounts = [...(player.accounts || []), account];
    updatePlayerRanks(player, accounts);
    player.lastRiotRefresh = new Date().toISOString();
    team.updatedAt = player.lastRiotRefresh;
    await collections.teams.replaceOne({ id: team.id, ownerId: request.user.id }, team);
    await addActivity(request.user.id, `${account.riotId} was linked to ${player.name}.`);
    response.json(player);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/teams/:teamId/players/:playerId', async (request, response, next) => {
  try {
    const team = await currentUserTeam(request, request.params.teamId);
    if (!team) {
      throw apiError(404, 'Team not found.');
    }
    const player = team.players.find((item) => item.id === request.params.playerId);
    if (!player) {
      throw apiError(404, 'Player not found.');
    }

    team.players = team.players.filter((item) => item.id !== player.id);
    team.updatedAt = new Date().toISOString();
    await collections.teams.replaceOne({ id: team.id, ownerId: request.user.id }, team);
    await addActivity(request.user.id, `${player.name} was removed from ${team.name}.`);
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.post('/api/teams/:teamId/players/:playerId/refresh', async (request, response, next) => {
  try {
    const team = await currentUserTeam(request, request.params.teamId);
    const player = team?.players.find((item) => item.id === request.params.playerId);
    if (!team || !player) {
      throw apiError(404, 'Player not found.');
    }
    if (!Array.isArray(player.accounts) || player.accounts.length === 0) {
      throw apiError(400, 'This player has no linked Riot accounts.');
    }

    const accounts = await lookupPlayerAccounts(player.accounts.map((account) => account.riotId));
    updatePlayerRanks(player, accounts);
    player.matchSummary = await summarizeSoloQueueMatches(accounts);
    player.lastRiotRefresh = new Date().toISOString();
    team.updatedAt = player.lastRiotRefresh;
    await collections.teams.replaceOne({ id: team.id, ownerId: request.user.id }, team);
    await addActivity(request.user.id, `Riot accounts and Solo/Duo ranks refreshed for ${player.name}.`);
    response.json(player);
  } catch (error) {
    next(error);
  }
});

app.get('/api/plans', async (request, response) => {
  const plans = await collections.plans.find({ ownerId: request.user.id }).sort({ createdAt: -1 }).toArray();
  response.json(plans);
});

app.post('/api/plans', async (request, response, next) => {
  try {
    const team = await currentUserTeam(request, request.body.teamId);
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
    await collections.plans.insertOne(plan);
    await addActivity(request.user.id, `Coaching plan saved for ${plan.recipientName}.`);
    response.status(201).json(plan);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/plans/:planId', async (request, response, next) => {
  try {
    const plan = await collections.plans.findOne({ id: request.params.planId, ownerId: request.user.id });
    if (!plan) {
      throw apiError(404, 'Coaching plan not found.');
    }
    await collections.plans.deleteOne({ id: plan.id, ownerId: request.user.id });
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.get('/api/activity', async (request, response) => {
  const activities = await collections.activities
    .find({ ownerId: request.user.id })
    .sort({ createdAt: -1 })
    .limit(20)
    .toArray();
  response.json(activities);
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

const database = await connectDatabase();
collections = database.collections;
activityWebSockets = new Map();

const httpServer = createServer(app);
const webSocketServer = new WebSocketServer({ noServer: true });

async function authenticateWebSocket(request) {
  const token = parseCookies(request.headers.cookie)[sessionCookieName];
  if (!token) {
    return null;
  }
  const session = await collections.sessions.findOne({ tokenHash: tokenDigest(token) });
  if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
    return null;
  }
  return await collections.users.findOne({ id: session.userId }) ?? null;
}

httpServer.on('upgrade', async (request, socket, head) => {
  if (request.url !== '/ws') {
    socket.destroy();
    return;
  }

  try {
    const user = await authenticateWebSocket(request);
    if (!user) {
      socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
      socket.destroy();
      return;
    }

    webSocketServer.handleUpgrade(request, socket, head, (webSocket) => {
      activityWebSockets.set(webSocket, user.id);
      webSocket.send(JSON.stringify({
        type: 'connected',
        message: `Connected live updates for ${user.displayName}.`,
      }));
      webSocket.on('close', () => activityWebSockets.delete(webSocket));
    });
  } catch (error) {
    console.error('WebSocket authentication failed.', error);
    socket.destroy();
  }
});

process.on('SIGINT', async () => {
  webSocketServer.close();
  await new Promise((resolve) => httpServer.close(resolve));
  await database.client.close();
  process.exit(0);
});
process.on('SIGTERM', async () => {
  webSocketServer.close();
  await new Promise((resolve) => httpServer.close(resolve));
  await database.client.close();
  process.exit(0);
});

httpServer.listen(port, () => {
  console.log(`TeamView service listening on port ${port} with MongoDB database ${database.database.databaseName}.`);
});
