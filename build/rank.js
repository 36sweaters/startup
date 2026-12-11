const tierOrder = new Map([
  ['IRON', 0],
  ['BRONZE', 1],
  ['SILVER', 2],
  ['GOLD', 3],
  ['PLATINUM', 4],
  ['EMERALD', 5],
  ['DIAMOND', 6],
  ['MASTER', 7],
  ['GRANDMASTER', 8],
  ['CHALLENGER', 9],
]);

const divisionOrder = new Map([
  ['IV', 1],
  ['III', 2],
  ['II', 3],
  ['I', 4],
]);

export function compareSoloQueueRanks(first, second) {
  const tierDifference = (tierOrder.get(first.tier) ?? -1) - (tierOrder.get(second.tier) ?? -1);
  if (tierDifference !== 0) {
    return tierDifference;
  }

  const divisionDifference = (divisionOrder.get(first.division) ?? 0) - (divisionOrder.get(second.division) ?? 0);
  if (divisionDifference !== 0) {
    return divisionDifference;
  }

  return first.leaguePoints - second.leaguePoints;
}

export function highestRankedAccount(accounts) {
  return accounts.reduce((highest, account) => {
    if (!account.soloQueueRank) {
      return highest;
    }
    if (!highest || compareSoloQueueRanks(account.soloQueueRank, highest.soloQueueRank) > 0) {
      return account;
    }
    return highest;
  }, null);
}

export function formatSoloQueueRank(rank) {
  if (!rank) {
    return 'Unranked';
  }
  const tier = rank.tier.charAt(0) + rank.tier.slice(1).toLowerCase();
  const divisions = ['MASTER', 'GRANDMASTER', 'CHALLENGER'];
  return divisions.includes(rank.tier) ? tier : `${tier} ${rank.division}`;
}
