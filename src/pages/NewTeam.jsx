import { Link } from 'react-router-dom';

export default function NewTeam() {
  return (
    <>
      <h1>Create a team</h1>
      <p>Set up a coaching workspace, then add players and assign their starting positions.</p>
      <form>
        <fieldset>
          <legend>Team details</legend>
          <p>
            <label htmlFor="team-name">Team name</label>
            <input className="form-control" id="team-name" name="team-name" required placeholder="e.g. Esports Team" />
          </p>
          <p>
            <label htmlFor="region">Riot region</label>
            <select className="form-select" id="region" name="region">
              <option value="">Choose a region</option>
              <option value="na">North America</option>
              <option value="euw">Europe West</option>
              <option value="kr">Korea</option>
              <option value="other">Other</option>
            </select>
          </p>
        </fieldset>
        <fieldset>
          <legend>First player (optional)</legend>
          <p>
            <label htmlFor="player-name">Player display name</label>
            <input className="form-control" id="player-name" name="player-name" placeholder="Summoner name" />
          </p>
          <p>
            <label htmlFor="position">Starting position</label>
            <select className="form-select" id="position" name="position">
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
        <p><button className="btn btn-primary" type="button">Create team (database integration placeholder)</button></p>
      </form>
      <p>This form documents the intended team-creation flow. It does not submit or store data yet.</p>
      <p><Link to="/teams">Back to my teams</Link></p>
    </>
  );
}
