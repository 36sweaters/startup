import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import LiveActivity from '../components/LiveActivity.jsx';
import { useApp } from '../context/AppContext.jsx';

function newAccountField() {
  return { id: `${Date.now()}-${Math.random()}`, riotId: '' };
}

export default function Team() {
  const { teams, addPlayer, removePlayer } = useApp();
  const [searchParams] = useSearchParams();
  const teamId = searchParams.get('teamId');
  const team = teams.find((item) => item.id === teamId) ?? teams[0];
  const [playerName, setPlayerName] = useState('');
  const [accountFields, setAccountFields] = useState([newAccountField()]);
  const [position, setPosition] = useState('Top');
  const [query, setQuery] = useState('');
  const [positionFilter, setPositionFilter] = useState('all');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!team) {
    return (
      <>
        <h1>No team selected</h1>
        <p>Create a team before managing a roster.</p>
        <Link to="/new-team">Create a team</Link>
      </>
    );
  }

  const filteredPlayers = team.players.filter((player) => (
    player.name.toLowerCase().includes(query.trim().toLowerCase()) &&
    (positionFilter === 'all' || player.position === positionFilter)
  ));

  async function handleAddPlayer(event) {
    event.preventDefault();
    const cleanName = playerName.trim();
    const accounts = accountFields.map((field) => field.riotId.trim()).filter(Boolean);
    if (!cleanName) {
      setError('Enter a player display name.');
      return;
    }
    if (accounts.length === 0) {
      setError('Enter at least one Riot ID in gameName#tagLine format.');
      return;
    }
    if (accounts.length > 5) {
      setError('A player can have up to 5 Solo/Duo accounts.');
      return;
    }

    setError('');
    setMessage('');
    setBusy(true);
    try {
      const player = await addPlayer(team.id, { name: cleanName, accounts, position });
      setPlayerName('');
      setAccountFields([newAccountField()]);
      setMessage(`Added ${player.name} with ${player.accounts.length} Riot account(s). Highest Solo/Duo rank: ${player.rank}.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRemovePlayer(player) {
    if (window.confirm(`Remove ${player.name} from ${team.name}?`)) {
      setError('');
      try {
        await removePlayer(team.id, player.id);
        setMessage(`${player.name} was removed from the roster.`);
      } catch (requestError) {
        setError(requestError.message);
      }
    }
  }

  return (
    <>
      <header>
        <h1>{team.name}</h1>
        <p>Roster overview · Ranked Solo/Duo · Region: {team.region}</p>
        <p><Link to="/teams">Back to my teams</Link> · <a href="#add-player">Add a player</a> · <Link to={`/coaching?teamId=${encodeURIComponent(team.id)}`}>Open coaching workspace</Link></p>
        <img src="/team-banner.svg" width="960" height="320" alt="Illustration of a connected five-player strategy path" />
      </header>

      <section aria-labelledby="roster-heading">
        <h2 id="roster-heading">Starting roster and recent trends</h2>
        <div className="row g-3 mb-3">
          <div className="col-md-7">
            <label htmlFor="player-search">Search players</label>
            <input className="form-control" id="player-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by display name" />
          </div>
          <div className="col-md-5">
            <label htmlFor="position-filter">Filter by position</label>
            <select className="form-select" id="position-filter" value={positionFilter} onChange={(event) => setPositionFilter(event.target.value)}>
              <option value="all">All positions</option>
              {['Top', 'Jungle', 'Mid', 'Bottom', 'Support', 'Substitute'].map((role) => <option key={role}>{role}</option>)}
            </select>
          </div>
        </div>
        <table className="table table-hover align-middle">
          <caption>Ranks are based on the highest North American Solo/Duo account linked to each player.</caption>
          <thead>
            <tr>
              <th scope="col">Position</th>
              <th scope="col">Player</th>
              <th scope="col">Portrait</th>
              <th scope="col">Solo queue rank</th>
              <th scope="col">Solo/Duo accounts</th>
              <th scope="col">Coach note</th>
              <th scope="col">Profile</th>
              <th scope="col">Roster action</th>
            </tr>
          </thead>
          <tbody>
            {filteredPlayers.map((player) => (
              <tr key={player.id}>
                <th scope="row">{player.position}</th>
                <td>{player.name}</td>
                <td><img src="/player-avatar.svg" width="48" height="48" alt="" /></td>
                <td>{player.rank}</td>
                <td>
                  {player.accounts?.length ? (
                    <ul className="mb-0 ps-3">
                      {player.accounts.map((account) => (
                        <li key={account.puuid}>{account.riotId} — {account.soloQueueRank ? `${account.soloQueueRank.label}, ${account.soloQueueRank.leaguePoints} LP` : 'Unranked'}</li>
                      ))}
                    </ul>
                  ) : 'Sample roster'}
                </td>
                <td>{player.focus}</td>
                <td><Link to={`/player?teamId=${encodeURIComponent(team.id)}&playerId=${encodeURIComponent(player.id)}`}>View player</Link></td>
                <td><button className="btn btn-sm btn-outline-danger" type="button" onClick={() => handleRemovePlayer(player)}>Remove</button></td>
              </tr>
            ))}
            {filteredPlayers.length === 0 && <tr><td colSpan="8">No players match this filter.</td></tr>}
          </tbody>
        </table>
        <h3 id="add-player">Add a player</h3>
        <form className="row g-3" onSubmit={handleAddPlayer}>
          <div className="col-md-6">
            <label htmlFor="new-player-name">Player name</label>
            <input className="form-control" id="new-player-name" value={playerName} onChange={(event) => setPlayerName(event.target.value)} placeholder="e.g. 36sweaters" maxLength="80" required />
          </div>
          <div className="col-md-6">
            <label htmlFor="new-player-position">Position</label>
            <select className="form-select" id="new-player-position" value={position} onChange={(event) => setPosition(event.target.value)}>
              {['Top', 'Jungle', 'Mid', 'Bottom', 'Support', 'Substitute'].map((role) => <option key={role}>{role}</option>)}
            </select>
          </div>
          <div className="col-12">
            <label>Solo/Duo Riot IDs (North America)</label>
            {accountFields.map((field, index) => (
              <div className="input-group mb-2" key={field.id}>
                <span className="input-group-text">Account {index + 1}</span>
                <input
                  className="form-control"
                  aria-label={`Riot ID account ${index + 1}`}
                  value={field.riotId}
                  onChange={(event) => setAccountFields((current) => current.map((item) => (
                    item.id === field.id ? { ...item, riotId: event.target.value } : item
                  )))}
                  placeholder="36sweaters#NA1"
                  required={index === 0}
                />
                {accountFields.length > 1 && (
                  <button className="btn btn-outline-danger" type="button" aria-label={`Remove account ${index + 1}`} onClick={() => setAccountFields((current) => current.filter((item) => item.id !== field.id))}>
                    Remove
                  </button>
                )}
              </div>
            ))}
            <p className="form-text">Add 1–5 distinct Riot IDs. If any account cannot be verified, the player will not be added.</p>
            <button className="btn btn-outline-secondary" type="button" disabled={accountFields.length >= 5 || busy} onClick={() => setAccountFields((current) => [...current, newAccountField()])}>
              Add another Solo/Duo account
            </button>
          </div>
          <div className="col-12">
            <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Looking up Riot ID…' : 'Find account and add player'}</button>
          </div>
        </form>
        {error && <p className="alert alert-danger mt-3" role="alert">{error}</p>}
        {message && <p className="mt-3" role="status">{message}</p>}
      </section>

      <section aria-labelledby="riot-heading">
        <h2 id="riot-heading">North American Riot accounts</h2>
        <p>The backend verifies each Riot ID, retrieves its Solo/Duo rank, and displays the highest rank for the player. Refresh an individual player's accounts from their profile.</p>
        <p>The API key stays on the server and is never sent to the browser.</p>
        <p><a href="https://developer.riotgames.com/">Riot Games developer portal</a></p>
      </section>

      <LiveActivity />
    </>
  );
}
