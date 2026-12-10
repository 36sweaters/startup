import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';

export default function Home() {
  const { user, login } = useApp();
  const [displayName, setDisplayName] = useState(user?.displayName ?? 'Riley Morgan');
  const [loginMessage, setLoginMessage] = useState('');

  function handleLogin(event) {
    event.preventDefault();
    const name = displayName.trim();
    if (!name) {
      setLoginMessage('Enter a display name to start the demo session.');
      return;
    }

    login(name);
    setLoginMessage(`Demo session started for ${name}.`);
  }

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
        {user ? (
          <p className="alert alert-success" role="status">Signed in to the local demo as <strong>{user.displayName}</strong>. Use the header button to sign out.</p>
        ) : (
          <form onSubmit={handleLogin}>
            <p>
              <label htmlFor="display-name">Display name</label>
              <input
                className="form-control"
                id="display-name"
                name="display-name"
                autoComplete="name"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                required
              />
            </p>
            <button className="btn btn-primary" type="submit">Start demo session</button>
          </form>
        )}
        {loginMessage && <p role="status">{loginMessage}</p>}
        <p>This is a mock session stored in this browser; it does not authenticate an account or send credentials to a server.</p>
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
