import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';

export default function Home() {
  const { user, login, register, error: serviceError } = useApp();
  const [mode, setMode] = useState('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setBusy(true);
    try {
      const credentials = { email: email.trim(), password };
      if (mode === 'register') {
        await register({ ...credentials, displayName: displayName.trim() });
      } else {
        await login(credentials);
      }
      setPassword('');
    } catch (authError) {
      setMessage(authError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="hero-panel" aria-labelledby="welcome-heading">
        <h1 id="welcome-heading">Make every practice count.</h1>
        <p>TeamView turns your amateur League of Legends team's solo queue trends into focused coaching conversations.</p>
        <p><Link className="btn btn-primary" to="/teams">Explore the demo team</Link></p>
        <figure>
          <img src="/team-banner.svg" width="960" height="320" alt="Illustration of five team positions connected by a glowing strategy path" />
          <figcaption>One view for your whole team's progress.</figcaption>
        </figure>
      </section>

      <section className="login-panel" aria-labelledby="login-heading">
        <h2 id="login-heading">Coach login</h2>
        {user ? (
          <p className="alert alert-success" role="status">Signed in as <strong>{user.displayName}</strong>. Team data is protected by your account.</p>
        ) : (
          <>
            <p>{mode === 'register' ? 'Create an account to save your team data.' : 'Sign in to manage teams, players, and coaching plans.'}</p>
            <form onSubmit={handleSubmit}>
              {mode === 'register' && (
                <p>
                  <label htmlFor="display-name">Display name</label>
                  <input className="form-control" id="display-name" autoComplete="name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength="80" required />
                </p>
              )}
              <p>
                <label htmlFor="email">Email</label>
                <input className="form-control" id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength="254" required />
              </p>
              <p>
                <label htmlFor="password">Password</label>
                <input className="form-control" id="password" type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} minLength="8" maxLength="128" required />
              </p>
              <button className="btn btn-primary" type="submit" disabled={busy}>
                {busy ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Sign in'}
              </button>
            </form>
            <p className="mt-3">
              {mode === 'register' ? 'Already have an account?' : 'New to TeamView?'}{' '}
              <button className="btn btn-link p-0 align-baseline" type="button" onClick={() => { setMode(mode === 'register' ? 'login' : 'register'); setMessage(''); }}>
                {mode === 'register' ? 'Sign in' : 'Create an account'}
              </button>
            </p>
          </>
        )}
        {(message || serviceError) && <p className="alert alert-danger" role="alert">{message || serviceError}</p>}
        <p>Passwords are hashed by the backend and are never saved in browser storage.</p>
      </section>

      <section aria-labelledby="features-heading">
        <h2 id="features-heading">Built for team improvement</h2>
        <ul>
          <li>Organize starters and substitutes by in-game position.</li>
          <li>Compare current rank and recent performance with player history.</li>
          <li>Share actionable coaching plans with your team through Discord.</li>
        </ul>
        <p><Link className="btn btn-primary me-2" to="/new-team">Set up a team</Link><Link className="btn btn-outline-primary" to="/coaching">Review coaching notes</Link></p>
      </section>
    </>
  );
}
