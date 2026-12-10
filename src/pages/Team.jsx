import { Link } from 'react-router-dom';

const roster = [
  ['Top', 'AJ1', 'Platinum III', '+20 LP', 'Hot streak', 'aj1'],
  ['Jungle', 'Placeholder', 'Gold I', '-62 LP', 'Review early pathing', 'jungle'],
  ['Mid', 'M6', 'Silver II', '+1 LP', 'Struggling on Viktor', 'mid'],
  ['Bottom', 'DAWG', 'Gold III', '+15 LP', 'Win rate decreasing', 'bottom'],
  ['Support', 'Bee', 'Gold II', '+98 LP', 'Strong recent progress', 'support'],
];

export default function Team() {
  return (
    <>
      <header>
        <h1>Esports Team</h1>
        <p>Roster overview · Ranked Solo/Duo · Region: North America</p>
        <p><Link to="/teams">Back to my teams</Link> · <Link to="/new-team">Add or manage players</Link> · <Link to="/coaching">Open coaching workspace</Link></p>
        <img src="/team-banner.svg" width="960" height="320" alt="Illustration of a connected five-player strategy path" />
      </header>

      <section aria-labelledby="roster-heading">
        <h2 id="roster-heading">Starting roster and recent trends</h2>
        <table className="table table-hover align-middle">
          <caption>Sample player records; values are static demonstration content, not live Riot data</caption>
          <thead>
            <tr>
              <th scope="col">Position</th>
              <th scope="col">Player</th>
              <th scope="col">Portrait</th>
              <th scope="col">Solo queue rank</th>
              <th scope="col">LP trend</th>
              <th scope="col">Coach note</th>
              <th scope="col">Profile</th>
            </tr>
          </thead>
          <tbody>
            {roster.map(([position, player, rank, trend, note, id]) => (
              <tr key={id}>
                <th scope="row">{position}</th>
                <td>{player}</td>
                <td><img src="/player-avatar.svg" width="48" height="48" alt="" /></td>
                <td>{rank}</td>
                <td>{trend}</td>
                <td>{note}</td>
                <td><Link to={`/player#${id}`}>View player</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>Database placeholder: this table represents team and player records that will later be read from persistent storage.</p>
      </section>

      <section aria-labelledby="riot-heading">
        <h2 id="riot-heading">Riot API integration placeholder</h2>
        <p>Planned service call: retrieve ranked profile and recent match data for each linked player, then compare recent performance with their historical baseline.</p>
        <p>Status: not connected. Rank, LP, and notes above are example content only; no Riot API request is made by this page.</p>
        <p><a href="https://developer.riotgames.com/">Riot Games developer portal</a></p>
      </section>

      <section aria-labelledby="realtime-heading">
        <h2 id="realtime-heading">Live team updates</h2>
        <p>WebSocket connection: not connected (placeholder).</p>
        <p>When implemented, this area will show live roster refreshes and coaching updates sent from the TeamView service.</p>
        <output aria-live="polite">Example event: “Bee's profile was refreshed” — static sample, not a live message.</output>
      </section>
    </>
  );
}
