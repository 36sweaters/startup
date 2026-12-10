import { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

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

  useEffect(() => {
    document.title = pageTitles[pathname] ?? 'TeamView';
  }, [pathname]);

  return (
    <>
      <header className="site-header">
        <p><Link to="/">TeamView</Link></p>
        <p>
          <strong>Project repository:</strong>{' '}
          <a href="https://github.com/36sweaters/startup">github.com/36sweaters/startup</a>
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

      <main className="page-content">{children}</main>

      <footer className="site-footer">
        <p>TeamView is an independent coaching prototype. Riot Games and League of Legends are not affiliated with this project.</p>
        <p><a href="https://github.com/36sweaters/startup">View TeamView on GitHub</a></p>
      </footer>
    </>
  );
}
