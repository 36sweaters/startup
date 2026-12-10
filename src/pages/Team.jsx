import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSearchParams } from 'react-router-dom';
import LiveActivity from '../components/LiveActivity.jsx';
import { createId, useApp } from '../context/AppContext.jsx';

export default function Team() {
  const { teams, addPlayer, removePlayer, refreshTeamData } = useApp();
  const [searchParams] = useSearchParams();
  const teamId = searchParams.get('teamId');
  const team = teams.find((item) => item.id === teamId) ?? teams[0];
  const [playerName, setPlayerName] = useState('');
  const [position, setPosition] = useState('Top');
  const [query, setQuery] = useState('');
  const [positionFilter, setPositionFilter] = useState('all');
  const [message, setMessage] = useState('');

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

  function handleAddPlayer(event) {
    event.preventDefault();
    const name = playerName.trim();
    if (!name) {
      setMessage('Enter a player display name.');
      return;
    }

    addPlayer(team.id, {
      id: createId('player'),
      name,
      position,
      rank: 'Unranked',
      trend: 'No sample data',
      focus: 'No coaching focus yet',
    });
    setPlayerName('');
    setMessage(`${name} was added to the roster.`);
  }

  function handleRemovePlayer(player) {
    if (window.confirm(`Remove ${player.name} from ${team.name}?`)) {
      removePlayer(team.id, player.id);
      setMessage(`${player.name} was removed from the roster.`);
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
          <caption>Player and rank information is sample data unless updated using the mock refresh.</caption>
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
                <td>{player.rank}</td>
                <td>{player.trend}</td>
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
            <label htmlFor="new-player-name">Player display name</label>
            <input className="form-control" id="new-player-name" value={playerName} onChange={(event) => setPlayerName(event.target.value)} required />
          </div>
          <div className="col-md-3">
            <label htmlFor="new-player-position">Position</label>
            <select className="form-select" id="new-player-position" value={position} onChange={(event) => setPosition(event.target.value)}>
              {['Top', 'Jungle', 'Mid', 'Bottom', 'Support', 'Substitute'].map((role) => <option key={role}>{role}</option>)}
            </select>
          </div>
          <div className="col-md-2 d-flex align-items-end">
            <button className="btn btn-primary" type="submit">Add player</button>
          </div>
        </form>
        {message && <p className="mt-3" role="status">{message}</p>}
      </section>

      <section aria-labelledby="riot-heading">
        <h2 id="riot-heading">Mock Riot API data</h2>
        <p>Refresh simulates a service response. No Riot API request is sent, and sample rank and LP values are not live data.</p>
        <button className="btn btn-outline-primary" type="button" onClick={() => { refreshTeamData(team.id); setMessage('Sample Riot profile data refreshed.'); }}>
          Refresh sample Riot data
        </button>
        <p className="mt-2">Last mock refresh: {team.lastRiotRefresh ? new Date(team.lastRiotRefresh).toLocaleString() : 'Not refreshed yet'}</p>
        <p><a href="https://developer.riotgames.com/">Riot Games developer portal</a></p>
      </section>

      <LiveActivity />
    </>
  );
}
