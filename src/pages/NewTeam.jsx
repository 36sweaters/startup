import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp, createId } from '../context/AppContext.jsx';

export default function NewTeam() {
  const navigate = useNavigate();
  const { addTeam } = useApp();
  const [name, setName] = useState('');
  const [region, setRegion] = useState('North America');
  const [playerName, setPlayerName] = useState('');
  const [position, setPosition] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanPlayerName = playerName.trim();
    if (!cleanName) {
      setError('Enter a team name.');
      return;
    }
    if (cleanPlayerName && !position) {
      setError('Choose a position for the first player.');
      return;
    }
    if (!cleanPlayerName && position) {
      setError('Enter a player name or clear the optional position.');
      return;
    }

    const teamId = createId('team');
    const now = new Date().toISOString();
    addTeam({
      id: teamId,
      name: cleanName,
      region,
      createdAt: now,
      updatedAt: now,
      players: cleanPlayerName
        ? [{
          id: createId('player'),
          name: cleanPlayerName,
          position,
          rank: 'Unranked',
          trend: 'No sample data',
          focus: 'No coaching focus yet',
        }]
        : [],
    });
    navigate(`/team?teamId=${encodeURIComponent(teamId)}`);
  }

  return (
    <>
      <h1>Create a team</h1>
      <p>Set up a coaching workspace, then add players and assign their starting positions.</p>
      <form onSubmit={handleSubmit}>
        <fieldset>
          <legend>Team details</legend>
          <p>
            <label htmlFor="team-name">Team name</label>
            <input className="form-control" id="team-name" name="team-name" value={name} onChange={(event) => setName(event.target.value)} required placeholder="e.g. Esports Team" />
          </p>
          <p>
            <label htmlFor="region">Riot region</label>
            <select className="form-select" id="region" name="region" value={region} onChange={(event) => setRegion(event.target.value)}>
              <option value="North America">North America</option>
              <option value="Europe West">Europe West</option>
              <option value="Korea">Korea</option>
              <option value="other">Other</option>
            </select>
          </p>
        </fieldset>
        <fieldset>
          <legend>First player (optional)</legend>
          <p>
            <label htmlFor="player-name">Player display name</label>
            <input className="form-control" id="player-name" name="player-name" value={playerName} onChange={(event) => setPlayerName(event.target.value)} placeholder="Summoner name" />
          </p>
          <p>
            <label htmlFor="position">Starting position</label>
            <select className="form-select" id="position" name="position" value={position} onChange={(event) => setPosition(event.target.value)}>
              <option value="">Choose a position</option>
              <option>Top</option>
              <option>Jungle</option>
              <option>Mid</option>
              <option>Bottom</option>
              <option>Support</option>
              <option>Substitute</option>
            </select>
          </p>
        </fieldset>
        {error && <p className="alert alert-danger" role="alert">{error}</p>}
        <p><button className="btn btn-primary" type="submit">Create team</button></p>
      </form>
      <p>Teams are stored in this browser so this prototype works without a database service.</p>
      <p><Link to="/teams">Back to my teams</Link></p>
    </>
  );
}
