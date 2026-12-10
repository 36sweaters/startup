import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <>
      <section className="hero-panel" aria-labelledby="welcome-heading">
        <h1 id="welcome-heading">Make every practice count.</h1>
        <p>TeamView turns your amateur League of Legends team's solo queue trends into focused coaching conversations.</p>
        <p><Link to="/teams">Explore the demo team</Link></p>
        <figure>
          <img src="/team-banner.svg" width="960" height="320" alt="Illustration of five team positions connected by a glowing strategy path" />
          <figcaption>One view for your whole team's progress.</figcaption>
        </figure>
      </section>

      <section className="login-panel" aria-labelledby="login-heading">
        <h2 id="login-heading">Coach login</h2>
        <form>
          <p>
            <label htmlFor="username">Username</label>
            <input className="form-control" id="username" name="username" autoComplete="username" placeholder="coach@example.com" />
          </p>
          <p>
            <label htmlFor="password">Password</label>
            <input className="form-control" id="password" name="password" type="password" autoComplete="current-password" placeholder="Password" />
          </p>
          <button className="btn btn-primary" type="button">Sign in (integration placeholder)</button>
        </form>
        <p>Authentication is not connected yet. For this prototype, use the demo pages without signing in.</p>
        <p>Demo session display: <strong>Riley Morgan, Coach</strong> (placeholder; no account is authenticated).</p>
      </section>

      <section aria-labelledby="features-heading">
        <h2 id="features-heading">Built for team improvement</h2>
        <ul>
          <li>Organize starters and substitutes by in-game position.</li>
          <li>Compare current rank and recent performance with player history.</li>
          <li>Share actionable coaching plans with your team through Discord.</li>
        </ul>
        <p><Link to="/new-team">Set up a team</Link> or <Link to="/coaching">review coaching notes</Link>.</p>
      </section>
    </>
  );
}
