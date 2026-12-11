import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

const navigation = [
  { to: '/', label: 'Home and login', end: true },
  { to: '/teams', label: 'My teams' },
  { to: '/new-team', label: 'Create a team' },
  { to: '/team', label: 'Demo roster' },
  { to: '/coaching', label: 'Coaching' },
];

const pageTitles = {
  '/': 'TeamView | Team coaching, clearly',
  '/teams': 'My teams | TeamView',
  '/new-team': 'Create a team | TeamView',
  '/team': 'Esports Team dashboard | TeamView',
  '/player': 'Player profile | TeamView',
  '/coaching': 'Coaching workspace | TeamView',
};

export default function SiteLayout({ children }) {
  const { pathname } = useLocation();
  const { user, logout, error } = useApp();
  const [logoutError, setLogoutError] = useState('');

  async function handleLogout() {
    setLogoutError('');
    try {
      await logout();
    } catch (requestError) {
      setLogoutError(requestError.message);
    }
  }

  useEffect(() => {
    document.title = pageTitles[pathname] ?? 'TeamView';
  }, [pathname]);

  return (
    <>
      <header className="site-header">
        <p><Link className="btn btn-outline-light" to="/">TeamView</Link></p>
        <p>
          <strong>Carter Behrend</strong>
          {' · '}
          <a className="btn btn-sm btn-outline-light" href="https://github.com/36sweaters/startup">GitHub repository</a>
          {' · '}
          {user ? `Demo coach: ${user.displayName}` : 'TeamView demo'}
          {user && (
            <>
              {' · '}
              <button className="btn btn-sm btn-outline-light" type="button" onClick={handleLogout}>Sign out</button>
            </>
          )}
        </p>
        <nav className="site-nav" aria-label="Main navigation">
          <ul>
            {navigation.map(({ to, label, end }) => (
              <li key={to}>
                <NavLink to={to} end={end}>{label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="page-content">
        {(error || logoutError) && <p className="alert alert-warning" role="alert">{logoutError || error}</p>}
        {children}
      </main>

      <footer className="site-footer">
        <p>Built by Carter Behrend. TeamView is an independent coaching prototype; Riot Games and League of Legends are not affiliated with this project.</p>
        <p><a className="btn btn-outline-light" href="https://github.com/36sweaters/startup">View TeamView on GitHub</a></p>
      </footer>
    </>
  );
}
