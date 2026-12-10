import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

function PlayerSummary({ player }) {
  return (
    <section aria-labelledby="selected-player-heading">
      <h2 id="selected-player-heading">{player.name} — {player.position}</h2>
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

export default function Player() {
  const { teams, refreshPlayerData } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const teamId = searchParams.get('teamId');
  const team = teams.find((item) => item.id === teamId) ?? teams[0];
  const requestedPlayerId = searchParams.get('playerId');
  const player = team?.players.find((item) => item.id === requestedPlayerId) ?? team?.players[0];
  const [message, setMessage] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  if (!team) {
    return (
      <>
        <h1>No team selected</h1>
        <p>Create a team and add players to view profiles.</p>
        <Link to="/new-team">Create a team</Link>
      </>
    );
  }

  function handlePlayerChange(event) {
    setSearchParams({ teamId: team.id, playerId: event.target.value });
    setMessage('');
  }

  return (
    <>
      <p><Link to={`/team?teamId=${encodeURIComponent(team.id)}`}>Back to {team.name} roster</Link></p>
      <h1>Player profiles</h1>
      <p>Choose a player to view their linked Riot accounts and best North American Solo/Duo rank.</p>

      <figure>
        <img src="/player-avatar.svg" width="160" height="160" alt="Original illustrated TeamView player portrait" />
        <figcaption>Sample player portrait. Rank and match information are demonstration data.</figcaption>
      </figure>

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
                <p>Ranks are refreshed from Riot's North American Solo/Duo league data. The displayed player rank is the highest rank among these accounts.</p>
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
                  <p>No Riot accounts are linked to this sample player.</p>
                )}
                <button className="btn btn-outline-primary" type="button" disabled={!player.accounts?.length || refreshing} onClick={async () => {
                  setMessage('');
                  setRefreshing(true);
                  try {
                    const refreshedPlayer = await refreshPlayerData(team.id, player.id);
                    setMessage(`Refreshed ${refreshedPlayer.accounts.length} Riot account(s). Highest rank: ${refreshedPlayer.rank}.`);
                  } catch (requestError) {
                    setMessage(requestError.message);
                  } finally {
                    setRefreshing(false);
                  }
                }}>
                  {refreshing ? 'Refreshing accounts…' : 'Refresh accounts and ranks'}
                </button>
                <p>Last refreshed: {player.lastRiotRefresh ? new Date(player.lastRiotRefresh).toLocaleString() : 'Not refreshed yet'}</p>
                {message && <p role="status">{message}</p>}
              </section>
            </>
          )}
        </>
      ) : (
        <p className="alert alert-info">This team has no players yet. Add a player from the team dashboard.</p>
      )}

      {player?.id === 'aj1' && (
        <section aria-labelledby="champions-heading">
          <h2 id="champions-heading">AJ1 champion performance</h2>
          <table className="table table-hover align-middle">
            <caption>Example champion trends, not retrieved from Riot</caption>
            <thead>
              <tr>
                <th scope="col">Champion</th>
                <th scope="col">Recent games</th>
                <th scope="col">Win rate</th>
                <th scope="col">Coaching observation</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Aatrox</th>
                <td>8</td>
                <td>63%</td>
                <td>Comfort pick; keep reviewing mid-game objective setups.</td>
              </tr>
              <tr>
                <th scope="row">Gnar</th>
                <td>5</td>
                <td>40%</td>
                <td>Review transformation timing before major fights.</td>
              </tr>
            </tbody>
          </table>
        </section>
      )}

      <section aria-labelledby="api-heading">
        <h2 id="api-heading">Riot account service</h2>
        <p>TeamView's backend verifies each account and retrieves its North American Solo/Duo rank. The Riot API key is never exposed to the browser.</p>
      </section>

      <p><Link to={`/coaching?teamId=${encodeURIComponent(team.id)}`}>Add a coaching note</Link></p>
    </>
  );
}
