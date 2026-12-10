import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../api.js';

const AppContext = createContext(null);

function createId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [teams, setTeams] = useState([]);
  const [plans, setPlans] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWorkspace = useCallback(async () => {
    const [nextTeams, nextPlans, nextActivities] = await Promise.all([
      apiFetch('/api/teams'),
      apiFetch('/api/plans'),
      apiFetch('/api/activity'),
    ]);
    setTeams(nextTeams);
    setPlans(nextPlans);
    setActivities(nextActivities);
  }, []);

  const refreshActivity = useCallback(async () => {
    setActivities(await apiFetch('/api/activity'));
  }, []);

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const { user: currentUser } = await apiFetch('/api/auth/me');
        if (!active) {
          return;
        }
        setUser(currentUser);
        if (currentUser) {
          await loadWorkspace();
        }
      } catch (loadError) {
        if (active) {
          console.error('Could not connect to the TeamView service.', loadError);
          setError(loadError.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    initialize();
    return () => {
      active = false;
    };
  }, [loadWorkspace]);

  const authenticate = useCallback(async (endpoint, credentials) => {
    const { user: authenticatedUser } = await apiFetch(endpoint, {
      method: 'POST',
      body: credentials,
    });
    setUser(authenticatedUser);
    setError('');
    await loadWorkspace();
    return authenticatedUser;
  }, [loadWorkspace]);

  const login = useCallback((credentials) => (
    authenticate('/api/auth/login', credentials)
  ), [authenticate]);

  const register = useCallback((credentials) => (
    authenticate('/api/auth/register', credentials)
  ), [authenticate]);

  const logout = useCallback(async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setTeams([]);
    setPlans([]);
    setActivities([]);
  }, []);

  const createTeam = useCallback(async (team) => {
    const createdTeam = await apiFetch('/api/teams', { method: 'POST', body: team });
    setTeams((current) => [createdTeam, ...current]);
    await refreshActivity();
    return createdTeam;
  }, [refreshActivity]);

  const removeTeam = useCallback(async (teamId) => {
    await apiFetch(`/api/teams/${encodeURIComponent(teamId)}`, { method: 'DELETE' });
    setTeams((current) => current.filter((team) => team.id !== teamId));
    setPlans((current) => current.filter((plan) => plan.teamId !== teamId));
    await refreshActivity();
  }, [refreshActivity]);

  const addPlayer = useCallback(async (teamId, player) => {
    const createdPlayer = await apiFetch(`/api/teams/${encodeURIComponent(teamId)}/players`, {
      method: 'POST',
      body: player,
    });
    setTeams((current) => current.map((team) => (
      team.id === teamId
        ? { ...team, players: [...team.players, createdPlayer], updatedAt: createdPlayer.createdAt }
        : team
    )));
    await refreshActivity();
    return createdPlayer;
  }, [refreshActivity]);

  const removePlayer = useCallback(async (teamId, playerId) => {
    await apiFetch(`/api/teams/${encodeURIComponent(teamId)}/players/${encodeURIComponent(playerId)}`, {
      method: 'DELETE',
    });
    setTeams((current) => current.map((team) => (
      team.id === teamId
        ? { ...team, players: team.players.filter((player) => player.id !== playerId) }
        : team
    )));
    await refreshActivity();
  }, [refreshActivity]);

  const refreshTeamData = useCallback(async (teamId) => {
    const refreshedTeam = await apiFetch(`/api/teams/${encodeURIComponent(teamId)}/refresh`, {
      method: 'POST',
    });
    setTeams((current) => current.map((team) => (team.id === teamId ? refreshedTeam : team)));
    await refreshActivity();
    return refreshedTeam;
  }, [refreshActivity]);

  const refreshPlayerData = useCallback(async (teamId, playerId) => {
    const refreshedPlayer = await apiFetch(
      `/api/teams/${encodeURIComponent(teamId)}/players/${encodeURIComponent(playerId)}/refresh`,
      { method: 'POST' },
    );
    setTeams((current) => current.map((team) => (
      team.id === teamId
        ? {
          ...team,
          players: team.players.map((player) => (player.id === playerId ? refreshedPlayer : player)),
        }
        : team
    )));
    await refreshActivity();
    return refreshedPlayer;
  }, [refreshActivity]);

  const savePlan = useCallback(async (plan) => {
    const createdPlan = await apiFetch('/api/plans', { method: 'POST', body: plan });
    setPlans((current) => [createdPlan, ...current]);
    await refreshActivity();
    return createdPlan;
  }, [refreshActivity]);

  const removePlan = useCallback(async (planId) => {
    await apiFetch(`/api/plans/${encodeURIComponent(planId)}`, { method: 'DELETE' });
    setPlans((current) => current.filter((plan) => plan.id !== planId));
  }, []);

  const value = useMemo(() => ({
    user,
    teams,
    plans,
    activities,
    loading,
    error,
    login,
    register,
    logout,
    createTeam,
    removeTeam,
    addPlayer,
    removePlayer,
    refreshTeamData,
    refreshPlayerData,
    savePlan,
    removePlan,
    refreshActivity,
    createId,
  }), [
    user,
    teams,
    plans,
    activities,
    loading,
    error,
    login,
    register,
    logout,
    createTeam,
    removeTeam,
    addPlayer,
    removePlayer,
    refreshTeamData,
    refreshPlayerData,
    savePlan,
    removePlan,
    refreshActivity,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider.');
  }
  return context;
}
