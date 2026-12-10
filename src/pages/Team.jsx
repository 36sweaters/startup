import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import LiveActivity from '../components/LiveActivity.jsx';
import { useApp } from '../context/AppContext.jsx';

export default function Team() {
  const { teams, addPlayer, removePlayer, refreshTeamData } = useApp();
  const [searchParams] = useSearchParams();
  const teamId = searchParams.get('teamId');
  const team = teams.find((item) => item.id === teamId) ?? teams[0];
  const [riotId, setRiotId] = useState('');
  const [routingRegion, setRoutingRegion] = useState('americas');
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
    const accountId = riotId.trim();
    if (!accountId) {
      setError('Enter the player Riot ID in gameName#tagLine format.');
      return;
    }

    setError('');
    setMessage('');
    setBusy(true);
    try {
      const player = await addPlayer(team.id, { riotId: accountId, routingRegion, position });
      setRiotId('');
      setMessage(`Verified ${player.riotAccount.riotId} with Riot and added them as ${position}.`);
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

  async function handleRefreshTeam() {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const updatedTeam = await refreshTeamData(team.id);
      setMessage(`Verified ${updatedTeam.players.filter((player) => player.riotAccount).length} Riot account(s).`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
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
          <caption>Linked Riot IDs are verified by Riot. Rank information is not loaded by this version.</caption>
          <thead>
            <tr>
              <th scope="col">Position</th>
              <th scope="col">Player</th>
              <th scope="col">Portrait</th>
              <th scope="col">Solo queue rank</th>
              <th scope="col">LP trend</th>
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
                <td>{player.riotAccount ? 'Rank data not loaded' : player.rank}</td>
                <td>{player.riotAccount ? player.riotAccount.riotId : player.trend}</td>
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
          <div className="col-md-7">
            <label htmlFor="new-player-riot-id">Riot ID</label>
            <input className="form-control" id="new-player-riot-id" value={riotId} onChange={(event) => setRiotId(event.target.value)} placeholder="36sweaters#NA1" required />
            <small className="form-text">Use the current Riot ID, including the # tag line.</small>
          </div>
          <div className="col-md-5">
            <label htmlFor="riot-routing-region">Riot account region</label>
            <select className="form-select" id="riot-routing-region" value={routingRegion} onChange={(event) => setRoutingRegion(event.target.value)}>
              <option value="americas">Americas (North/South America)</option>
              <option value="europe">Europe</option>
              <option value="asia">Asia (Korea/Japan)</option>
              <option value="sea">Southeast Asia/Oceania</option>
            </select>
          </div>
          <div className="col-md-8">
            <label htmlFor="new-player-position">Position</label>
            <select className="form-select" id="new-player-position" value={position} onChange={(event) => setPosition(event.target.value)}>
              {['Top', 'Jungle', 'Mid', 'Bottom', 'Support', 'Substitute'].map((role) => <option key={role}>{role}</option>)}
            </select>
          </div>
          <div className="col-md-4 d-flex align-items-end">
            <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Looking up Riot ID…' : 'Find account and add player'}</button>
          </div>
        </form>
        {error && <p className="alert alert-danger mt-3" role="alert">{error}</p>}
        {message && <p className="mt-3" role="status">{message}</p>}
      </section>

      <section aria-labelledby="riot-heading">
        <h2 id="riot-heading">Riot account verification</h2>
        <p>New accounts are verified by the backend with Riot Account-V1. The API key remains on the server and is never sent to the browser.</p>
        <button className="btn btn-outline-primary" type="button" onClick={handleRefreshTeam} disabled={busy || !team.players.some((player) => player.riotAccount)}>
          Refresh linked Riot accounts
        </button>
        <p><a href="https://developer.riotgames.com/">Riot Games developer portal</a></p>
      </section>

      <LiveActivity />
    </>
  );
}
