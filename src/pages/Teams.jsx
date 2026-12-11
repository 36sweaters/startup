import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { Link } from 'react-router-dom';

export default function Teams() {
  const { teams, removeTeam } = useApp();
  const [error, setError] = useState('');

  async function handleRemove(team) {
    if (window.confirm(`Remove ${team.name} and its saved coaching plans?`)) {
      setError('');
      try {
        await removeTeam(team.id);
      } catch (requestError) {
        setError(requestError.message);
      }
    }
  }

  return (
    <>
      <h1>My teams</h1>
      <p>Your teams and their current coaching workspaces appear here.</p>
      <p><Link className="btn btn-primary" to="/new-team">Create a new team</Link></p>
      <figure>
        <img src="/team-banner.svg" width="960" height="320" alt="Illustration representing the players and strategy in a TeamView roster" />
        <figcaption>Every roster has a shared path toward improvement.</figcaption>
      </figure>

      <section aria-labelledby="teams-heading">
        <h2 id="teams-heading">Team list</h2>
        {error && <p className="alert alert-danger" role="alert">{error}</p>}
        <table className="table table-hover align-middle">
          <caption>Your teams saved by the TeamView service</caption>
          <thead>
            <tr>
              <th scope="col">Team</th>
              <th scope="col">Roster</th>
              <th scope="col">Last updated</th>
              <th scope="col">Workspace</th>
            </tr>
          </thead>
          <tbody>
            {teams.map((team) => (
              <tr key={team.id}>
                <th scope="row">{team.name}</th>
                <td>{team.players.length} players</td>
                <td>{new Date(team.updatedAt).toLocaleString()}</td>
                <td>
                  <Link className="btn btn-sm btn-primary" to={`/team?teamId=${encodeURIComponent(team.id)}`}>Open team dashboard</Link>
                  {' · '}
                  <button className="btn btn-sm btn-outline-danger" type="button" onClick={() => handleRemove(team)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
            {teams.length === 0 && (
              <tr><td colSpan="4">No teams yet. Create one to start a roster.</td></tr>
            )}
          </tbody>
        </table>
        <p>Team changes are saved by the TeamView service.</p>
      </section>
    </>
  );
}
