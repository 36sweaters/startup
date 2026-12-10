import { Navigate, Route, Routes } from 'react-router-dom';
import SiteLayout from './components/SiteLayout.jsx';
import Coaching from './pages/Coaching.jsx';
import Home from './pages/Home.jsx';
import NewTeam from './pages/NewTeam.jsx';
import Player from './pages/Player.jsx';
import Team from './pages/Team.jsx';
import Teams from './pages/Teams.jsx';

export default function App() {
  return (
    <SiteLayout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/teams" element={<Teams />} />
        <Route path="/new-team" element={<NewTeam />} />
        <Route path="/team" element={<Team />} />
        <Route path="/player" element={<Player />} />
        <Route path="/coaching" element={<Coaching />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </SiteLayout>
  );
}
