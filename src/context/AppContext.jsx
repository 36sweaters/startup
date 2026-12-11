import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../api.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [teams, setTeams] = useState([]);
  const [plans, setPlans] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [webSocketStatus, setWebSocketStatus] = useState('disconnected');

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
    try {
      setActivities(await apiFetch('/api/activity'));
      setError('');
    } catch (requestError) {
      console.error('Could not refresh TeamView activity.', requestError);
      setError(`TeamView activity could not be refreshed: ${requestError.message}`);
    }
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

  useEffect(() => {
    if (!user) {
      setWebSocketStatus('disconnected');
      return undefined;
    }

    let socket;
    let reconnectTimer;
    let active = true;
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';

    function connect() {
      setWebSocketStatus('connecting');
      socket = new WebSocket(`${protocol}//${window.location.host}/ws`);

      socket.addEventListener('open', () => {
        if (active) {
          setWebSocketStatus('connected');
        }
      });

      socket.addEventListener('message', (event) => {
        if (!active) {
          return;
        }
        try {
          const message = JSON.parse(event.data);
          if (message.type === 'activity') {
            setActivities((current) => [
              message.activity,
              ...current.filter((activity) => activity.id !== message.activity.id),
            ].slice(0, 20));
          }
        } catch (parseError) {
          console.error('Could not read TeamView WebSocket message.', parseError);
        }
      });

      socket.addEventListener('close', () => {
        if (active) {
          setWebSocketStatus('disconnected');
          reconnectTimer = window.setTimeout(connect, 3000);
        }
      });

      socket.addEventListener('error', () => {
        socket.close();
      });
    }

    connect();
    return () => {
      active = false;
      window.clearTimeout(reconnectTimer);
      socket?.close();
    };
  }, [user]);

  const authenticate = useCallback(async (endpoint, credentials) => {
    const { user: authenticatedUser } = await apiFetch(endpoint, {
      method: 'POST',
      body: credentials,
    });
    await loadWorkspace();
    setUser(authenticatedUser);
    setError('');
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

  const linkPlayerAccounts = useCallback(async (teamId, playerId, accounts) => {
    const linkedPlayer = await apiFetch(
      `/api/teams/${encodeURIComponent(teamId)}/players/${encodeURIComponent(playerId)}/accounts`,
      { method: 'POST', body: { accounts } },
    );
    setTeams((current) => current.map((team) => (
      team.id === teamId
        ? {
          ...team,
          players: team.players.map((player) => (player.id === playerId ? linkedPlayer : player)),
        }
        : team
    )));
    await refreshActivity();
    return linkedPlayer;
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
    webSocketStatus,
    login,
    register,
    logout,
    createTeam,
    removeTeam,
    addPlayer,
    removePlayer,
    refreshPlayerData,
    linkPlayerAccounts,
    savePlan,
    removePlan,
    refreshActivity,
  }), [
    user,
    teams,
    plans,
    activities,
    loading,
    error,
    webSocketStatus,
    login,
    register,
    logout,
    createTeam,
    removeTeam,
    addPlayer,
    removePlayer,
    refreshPlayerData,
    linkPlayerAccounts,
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
