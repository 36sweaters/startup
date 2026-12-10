import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createDefaultData } from '../data/demoData.js';

const STORAGE_KEY = 'teamview-reactivity-v1';
const AppContext = createContext(null);

function loadSavedData() {
  const defaults = createDefaultData();

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return { data: defaults, error: '' };
    }

    const parsed = JSON.parse(saved);
    if (
      !parsed ||
      !Array.isArray(parsed.teams) ||
      !Array.isArray(parsed.plans) ||
      !Array.isArray(parsed.activities)
    ) {
      throw new Error('Saved TeamView data has an unexpected format.');
    }

    return {
      data: { ...defaults, ...parsed },
      error: '',
    };
  } catch (error) {
    console.error('Could not load TeamView data from local storage.', error);
    return {
      data: defaults,
      error: 'Saved browser data could not be read. The demo is using fresh sample data.',
    };
  }
}

export function createId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function addActivityToData(data, message) {
  return {
    ...data,
    activities: [
      { id: createId('activity'), message, createdAt: new Date().toISOString() },
      ...data.activities,
    ].slice(0, 20),
  };
}

export function AppProvider({ children }) {
  const [loaded] = useState(loadSavedData);
  const [data, setData] = useState(loaded.data);
  const [storageError, setStorageError] = useState(loaded.error);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (!hasChanges) {
      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setStorageError('');
    } catch (error) {
      console.error('Could not save TeamView data to local storage.', error);
      setStorageError('Changes are active for this session but could not be saved in this browser.');
    }
  }, [data, hasChanges]);

  const updateData = useCallback((update) => {
    setData((current) => update(current));
    setHasChanges(true);
  }, []);

  const login = useCallback((displayName) => {
    updateData((current) => ({
      ...current,
      user: { displayName, signedInAt: new Date().toISOString() },
    }));
    updateData((current) => addActivityToData(current, `${displayName} started a demo session.`));
  }, [updateData]);

  const logout = useCallback(() => {
    updateData((current) => ({
      ...current,
      user: null,
    }));
  }, [updateData]);

  const addTeam = useCallback((team) => {
    updateData((current) => ({
      ...current,
      teams: [team, ...current.teams],
    }));
    updateData((current) => addActivityToData(current, `${team.name} was added to the team list.`));
  }, [updateData]);

  const removeTeam = useCallback((teamId) => {
    updateData((current) => {
      const team = current.teams.find((item) => item.id === teamId);
      return {
        ...current,
        teams: current.teams.filter((item) => item.id !== teamId),
        plans: current.plans.filter((plan) => plan.teamId !== teamId),
        activities: team
          ? [{ id: createId('activity'), message: `${team.name} was removed.`, createdAt: new Date().toISOString() }, ...current.activities].slice(0, 20)
          : current.activities,
      };
    });
  }, [updateData]);

  const addPlayer = useCallback((teamId, player) => {
    updateData((current) => ({
      ...current,
      teams: current.teams.map((team) => (
        team.id === teamId
          ? { ...team, players: [...team.players, player], updatedAt: new Date().toISOString() }
          : team
      )),
    }));
    updateData((current) => addActivityToData(current, `${player.name} joined the roster.`));
  }, [updateData]);

  const removePlayer = useCallback((teamId, playerId) => {
    updateData((current) => {
      const team = current.teams.find((item) => item.id === teamId);
      const player = team?.players.find((item) => item.id === playerId);
      return {
        ...current,
        teams: current.teams.map((item) => (
          item.id === teamId
            ? {
              ...item,
              players: item.players.filter((member) => member.id !== playerId),
              updatedAt: new Date().toISOString(),
            }
            : item
        )),
        activities: player
          ? [{ id: createId('activity'), message: `${player.name} was removed from ${team.name}.`, createdAt: new Date().toISOString() }, ...current.activities].slice(0, 20)
          : current.activities,
      };
    });
  }, [updateData]);

  const refreshTeamData = useCallback((teamId) => {
    updateData((current) => {
      const team = current.teams.find((item) => item.id === teamId);
      if (!team) {
        return current;
      }

      const refreshedAt = new Date().toISOString();
      return addActivityToData({
        ...current,
        teams: current.teams.map((item) => (
          item.id === teamId ? { ...item, updatedAt: refreshedAt, lastRiotRefresh: refreshedAt } : item
        )),
      }, `Mock Riot data refreshed for ${team.name}.`);
    });
  }, [updateData]);

  const refreshPlayerData = useCallback((teamId, playerId) => {
    updateData((current) => {
      const refreshedAt = new Date().toISOString();
      const team = current.teams.find((item) => item.id === teamId);
      const player = team?.players.find((item) => item.id === playerId);
      if (!team || !player) {
        return current;
      }

      return addActivityToData({
        ...current,
        teams: current.teams.map((item) => (
          item.id === teamId
            ? {
              ...item,
              updatedAt: refreshedAt,
              players: item.players.map((member) => (
                member.id === playerId ? { ...member, lastRiotRefresh: refreshedAt } : member
              )),
            }
            : item
        )),
      }, `Mock Riot profile refreshed for ${player.name}.`);
    });
  }, [updateData]);

  const savePlan = useCallback((plan) => {
    updateData((current) => addActivityToData({
      ...current,
      plans: [plan, ...current.plans],
    }, `Coaching plan saved for ${plan.recipientName}.`));
  }, [updateData]);

  const removePlan = useCallback((planId) => {
    updateData((current) => ({
      ...current,
      plans: current.plans.filter((plan) => plan.id !== planId),
    }));
  }, [updateData]);

  const addActivity = useCallback((message) => {
    updateData((current) => addActivityToData(current, message));
  }, [updateData]);

  const value = useMemo(() => ({
    ...data,
    storageError,
    login,
    logout,
    addTeam,
    removeTeam,
    addPlayer,
    removePlayer,
    refreshTeamData,
    refreshPlayerData,
    savePlan,
    removePlan,
    addActivity,
  }), [
    data,
    storageError,
    login,
    logout,
    addTeam,
    removeTeam,
    addPlayer,
    removePlayer,
    refreshTeamData,
    refreshPlayerData,
    savePlan,
    removePlan,
    addActivity,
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
