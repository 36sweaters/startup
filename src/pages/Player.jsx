import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import PlayerIcon from '../components/PlayerIcon.jsx';

function PlayerSummary({ player }) {
  return (
    <section aria-labelledby="selected-player-heading">
      <h2 id="selected-player-heading" className="d-flex align-items-center gap-2">
        <PlayerIcon player={player} size={72} />
        <span>{player.name} — {player.position}</span>
      </h2>
      <dl>
        <dt>Current rank</dt>
        <dd>{player.rank}</dd>
        <dt>Solo/Duo LP (best account)</dt>
        <dd>{player.trend}</dd>
        <dt>Recent focus</dt>
        <dd>{player.focus}</dd>
      </dl>
    </section>
  );
}

function ChampionTable({ champions }) {
  if (!champions?.length) {
    return null;
  }
  return (
    <table className="table table-hover align-middle">
      <thead>
        <tr>
          <th scope="col">Champion</th>
          <th scope="col">Games</th>
          <th scope="col">Win rate</th>
          <th scope="col">Average K/D/A</th>
          <th scope="col">CS/min</th>
        </tr>
      </thead>
      <tbody>
        {champions.map((champion) => (
          <tr key={champion.champion}>
            <th scope="row">{champion.champion}</th>
            <td>{champion.games}</td>
            <td>{champion.winRate}%</td>
            <td>{champion.averageKills} / {champion.averageDeaths} / {champion.averageAssists} ({champion.kda})</td>
            <td>{champion.csPerMinute}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function Player() {
  const { teams, refreshPlayerData, linkPlayerAccount } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const teamId = searchParams.get('teamId');
  const team = teams.find((item) => item.id === teamId) ?? teams[0];
  const requestedPlayerId = searchParams.get('playerId');
  const player = team?.players.find((item) => item.id === requestedPlayerId) ?? team?.players[0];
  const [message, setMessage] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [riotId, setRiotId] = useState('');
  const [linking, setLinking] = useState(false);

  if (!team) {
    return (
      <>
        <h1>No team selected</h1>
        <p>Create a team and add players to view profiles.</p>
        <Link className="btn btn-primary" to="/new-team">Create a team</Link>
      </>
    );
  }

  function handlePlayerChange(event) {
    setSearchParams({ teamId: team.id, playerId: event.target.value });
    setMessage('');
    setRiotId('');
  }

  async function handleLinkAccounts(event) {
    event.preventDefault();
    const cleanRiotId = riotId.trim();
    if (!cleanRiotId) {
      setMessage('Enter a Riot ID in gameName#tagLine format.');
      return;
    }

    setLinking(true);
    setMessage('');
    try {
      const linkedPlayer = await linkPlayerAccount(team.id, player.id, cleanRiotId);
      setRiotId('');
      setMessage(`Linked ${linkedPlayer.accounts.length} Riot account(s). Highest rank: ${linkedPlayer.rank}.`);
    } catch (requestError) {
      setMessage(requestError.message);
    } finally {
      setLinking(false);
    }
  }

  return (
    <>
      <p><Link className="btn btn-outline-secondary" to={`/team?teamId=${encodeURIComponent(team.id)}`}>Back to {team.name} roster</Link></p>
      <h1>Player profiles</h1>
      <p>Choose a player to view their linked Riot accounts and best supported-region Solo/Duo rank.</p>

      {team.players.length > 0 ? (
        <>
          <label htmlFor="profile-player">Player</label>
          <select className="form-select mb-3" id="profile-player" value={player?.id ?? ''} onChange={handlePlayerChange}>
            {team.players.map((member) => <option key={member.id} value={member.id}>{member.name} — {member.position}</option>)}
          </select>
          {player && (
            <>
              <PlayerSummary player={player} />
              <section aria-labelledby="riot-accounts-heading">
                <h2 id="riot-accounts-heading">Linked Solo/Duo accounts</h2>
                <p>Ranks are refreshed from each linked Riot account's regional Solo/Duo league data. The displayed player rank is the highest rank among these accounts.</p>
                {player.accounts?.length ? (
                  <ul>
                    {player.accounts.map((account) => (
                      <li key={account.puuid}>
                        <strong>{account.riotId}</strong>
                        {' — '}
                        {account.soloQueueRank
                          ? `${account.soloQueueRank.label}, ${account.soloQueueRank.leaguePoints} LP (${account.soloQueueRank.wins}W ${account.soloQueueRank.losses}L)`
                          : 'Unranked'}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No Solo/Duo Riot accounts are linked yet.</p>
                )}
                <form className="mb-3" onSubmit={handleLinkAccounts}>
                  <label>Link Solo/Duo accounts</label>
                  <div className="input-group mb-2">
                    <span className="input-group-text">Riot ID</span>
                    <input
                      className="form-control"
                      aria-label="Riot ID"
                      value={riotId}
                      onChange={(event) => setRiotId(event.target.value)}
                      placeholder="Player#NA1"
                      disabled={linking || (player.accounts?.length || 0) >= 5}
                    />
                  </div>
                  <button className="btn btn-primary" type="submit" disabled={linking || (player.accounts?.length || 0) >= 5}>
                    {linking ? 'Verifying account…' : 'Link account'}
                  </button>
                </form>
                <button className="btn btn-outline-primary" type="button" disabled={!player.accounts?.length || refreshing} onClick={async () => {
                  setMessage('');
                  setRefreshing(true);
                  try {
                    const refreshedPlayer = await refreshPlayerData(team.id, player.id);
                    setMessage(`Refreshed ${refreshedPlayer.accounts.length} Riot account(s). Highest rank: ${refreshedPlayer.rank}.${refreshedPlayer.matchSummary ? ` Summarized ${refreshedPlayer.matchSummary.gameCount} Solo Queue games.` : ' No recent match data was available.'}`);
                  } catch (requestError) {
                    setMessage(requestError.message);
                  } finally {
                    setRefreshing(false);
                  }
                }}>
                  {refreshing ? 'Refreshing accounts and matches…' : 'Refresh accounts, ranks, and match summary'}
                </button>
                <p>Last refreshed: {player.lastRiotRefresh ? new Date(player.lastRiotRefresh).toLocaleString() : 'Not refreshed yet'}</p>
                {message && <p role="status">{message}</p>}
                {player.matchSummary && (
                  <section className="mt-4" aria-labelledby="match-summary-heading">
                    <h3 id="match-summary-heading">Last 50 Solo Queue summary</h3>
                    <p>
                      {player.matchSummary.gameCount} games · {player.matchSummary.wins} wins · {player.matchSummary.losses} losses · {player.matchSummary.winRate}% win rate
                    </p>
                    <dl className="row">
                      <dt className="col-sm-3">Average K/D/A</dt>
                      <dd className="col-sm-9">{player.matchSummary.averageKills} / {player.matchSummary.averageDeaths} / {player.matchSummary.averageAssists} ({player.matchSummary.kda} KDA)</dd>
                      <dt className="col-sm-3">Average CS/min</dt>
                      <dd className="col-sm-9">{player.matchSummary.csPerMinute}</dd>
                    </dl>
                    <h4>Champion summary</h4>
                    <ChampionTable champions={player.matchSummary.champions} />

                    {player.matchSummary.positionSummaries?.map(({ position, summary }) => (
                      <section className="mt-4" key={position}>
                        <h4>{position} ({summary.gameCount} games)</h4>
                        <p>
                          {summary.wins} wins · {summary.losses} losses · {summary.winRate}% win rate · {summary.kda} KDA · {summary.csPerMinute} CS/min
                        </p>
                        <ChampionTable champions={summary.champions} />
                      </section>
                    ))}
                  </section>
                )}
              </section>
            </>
          )}
        </>
      ) : (
        <p className="alert alert-info">This team has no players yet. Add a player from the team dashboard.</p>
      )}

      <section aria-labelledby="api-heading">
        <h2 id="api-heading">Riot account service</h2>
        <p>TeamView's backend verifies each account and retrieves its regional Solo/Duo rank. The Riot API key is never exposed to the browser.</p>
      </section>

      <p><Link className="btn btn-primary" to={`/coaching?teamId=${encodeURIComponent(team.id)}`}>Add a coaching note</Link></p>
    </>
  );
}
