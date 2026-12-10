export function createDefaultData() {
  return {
    user: null,
    teams: [
      {
        id: 'demo-team',
        name: 'Esports Team',
        region: 'North America',
        updatedAt: new Date().toISOString(),
        players: [
          { id: 'aj1', name: 'AJ1', position: 'Top', rank: 'Platinum III', trend: '+20 LP', focus: 'Strong laning consistency' },
          { id: 'jungle', name: 'Placeholder', position: 'Jungle', rank: 'Gold I', trend: '-62 LP', focus: 'Review early pathing' },
          { id: 'mid', name: 'M6', position: 'Mid', rank: 'Silver II', trend: '+1 LP', focus: 'Practice Viktor matchups' },
          { id: 'bottom', name: 'DAWG', position: 'Bottom', rank: 'Gold III', trend: '+15 LP', focus: 'Review recent win-rate trend' },
          { id: 'support', name: 'Bee', position: 'Support', rank: 'Gold II', trend: '+98 LP', focus: 'Build on recent progress' },
        ],
      },
    ],
    plans: [],
    activities: [
      {
        id: 'welcome',
        message: 'TeamView demo activity is ready. Live events are simulated in this browser.',
        createdAt: new Date().toISOString(),
      },
    ],
  };
}
