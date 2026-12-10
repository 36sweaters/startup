import { Link } from 'react-router-dom';

const players = [
  { id: 'aj1', heading: 'AJ1 — Top', rank: 'Platinum III (sample)', lp: '+20 LP (sample)', focus: 'Strong laning consistency' },
  { id: 'jungle', heading: 'Placeholder — Jungle', rank: 'Gold I (sample)', lp: '-62 LP (sample)', focus: 'Review early pathing' },
  { id: 'mid', heading: 'M6 — Mid', rank: 'Silver II (sample)', lp: '+1 LP (sample)', focus: 'Practice Viktor matchups' },
  { id: 'bottom', heading: 'DAWG — Bottom', rank: 'Gold III (sample)', lp: '+15 LP (sample)', focus: 'Review recent win-rate trend' },
  { id: 'support', heading: 'Bee — Support', rank: 'Gold II (sample)', lp: '+98 LP (sample)', focus: 'Build on recent progress' },
];

function PlayerSummary({ player }) {
  return (
    <section aria-labelledby={`${player.id}-heading`} id={player.id}>
      <h2 id={`${player.id}-heading`}>{player.heading}</h2>
      <dl>
        <dt>Current rank</dt>
        <dd>{player.rank}</dd>
        <dt>Recent LP change</dt>
        <dd>{player.lp}</dd>
        <dt>Recent focus</dt>
        <dd>{player.focus}</dd>
      </dl>
    </section>
  );
}

export default function Player() {
  return (
    <>
      <p><Link to="/team">Back to Esports Team roster</Link></p>
      <h1>Player profiles</h1>
      <p>Static example profiles for the Esports Team roster. Choose a player from the roster to jump to their summary.</p>

      <figure>
        <img src="/player-avatar.svg" width="160" height="160" alt="Original illustrated TeamView player portrait" />
        <figcaption>Sample player portrait. Profile and match information below is static example content.</figcaption>
      </figure>

      {players.map((player) => <PlayerSummary key={player.id} player={player} />)}

      <section aria-labelledby="champions-heading">
        <h2 id="champions-heading">AJ1 champion performance</h2>
        <table className="table table-hover align-middle">
          <caption>Example recent champion trends (not retrieved from Riot)</caption>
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

      <section aria-labelledby="api-heading">
        <h2 id="api-heading">Third-party data placeholder</h2>
        <p>Planned integration: the backend will use Riot's API to retrieve the player's ranked profile and recent match history. A backend service will protect credentials and map the returned data into these profile sections.</p>
        <p>No API request is made and no live player information is shown in this prototype.</p>
      </section>

      <p><Link to="/coaching">Add a coaching note</Link></p>
    </>
  );
}
