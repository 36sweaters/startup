import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

export default function NewTeam() {
  const navigate = useNavigate();
  const { createTeam } = useApp();
  const [name, setName] = useState('');
  const [region, setRegion] = useState('North America');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError('Enter a team name.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const team = await createTeam({ name: cleanName, region });
      navigate(`/team?teamId=${encodeURIComponent(team.id)}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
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
        {error && <p className="alert alert-danger" role="alert">{error}</p>}
        <p><button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Creating…' : 'Create team'}</button></p>
      </form>
      <p>After creating a team, add players from their verified Riot IDs on its dashboard.</p>
      <p><Link to="/teams">Back to my teams</Link></p>
    </>
  );
}
