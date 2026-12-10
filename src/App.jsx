import { Navigate, Route, Routes } from 'react-router-dom';
import SiteLayout from './components/SiteLayout.jsx';
import Coaching from './pages/Coaching.jsx';
import Home from './pages/Home.jsx';
import NewTeam from './pages/NewTeam.jsx';
import Player from './pages/Player.jsx';
import Team from './pages/Team.jsx';
import Teams from './pages/Teams.jsx';
import { useApp } from './context/AppContext.jsx';

export default function App() {
  const { user, loading } = useApp();

  if (loading) {
    return <main className="page-content"><p role="status">Connecting to TeamView…</p></main>;
  }

  return (
    <SiteLayout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/teams" element={user ? <Teams /> : <Navigate to="/" replace />} />
        <Route path="/new-team" element={user ? <NewTeam /> : <Navigate to="/" replace />} />
        <Route path="/team" element={user ? <Team /> : <Navigate to="/" replace />} />
        <Route path="/player" element={user ? <Player /> : <Navigate to="/" replace />} />
        <Route path="/coaching" element={user ? <Coaching /> : <Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </SiteLayout>
  );
}
