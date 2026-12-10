import { Link } from 'react-router-dom';

export default function Teams() {
  return (
    <>
      <h1>My teams</h1>
      <p>Your teams and their current coaching workspaces appear here.</p>
      <p><Link to="/new-team">Create a new team</Link></p>
      <figure>
        <img src="/team-banner.svg" width="960" height="320" alt="Illustration representing the players and strategy in a TeamView roster" />
        <figcaption>Every roster has a shared path toward improvement.</figcaption>
      </figure>

      <section aria-labelledby="teams-heading">
        <h2 id="teams-heading">Team list</h2>
        <table className="table table-hover align-middle">
          <caption>Example teams (static database placeholder)</caption>
          <thead>
            <tr>
              <th scope="col">Team</th>
              <th scope="col">Roster</th>
              <th scope="col">Last updated</th>
              <th scope="col">Workspace</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Esports Team</th>
              <td>5 players</td>
              <td>Today, 9:30 AM</td>
              <td><Link to="/team">Open team dashboard</Link></td>
            </tr>
          </tbody>
        </table>
        <p>This example row is hard-coded. Team records will be loaded from the application database in a later deliverable.</p>
      </section>
    </>
  );
}
