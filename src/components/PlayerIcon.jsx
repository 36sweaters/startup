export default function PlayerIcon({ player, size = 64 }) {
  const rankedAccounts = (player?.accounts || [])
    .filter((account) => account.soloQueueRank)
    .sort((first, second) => {
      const tierOrder = ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'EMERALD', 'DIAMOND', 'MASTER', 'GRANDMASTER', 'CHALLENGER'];
      const tierDifference = tierOrder.indexOf(second.soloQueueRank.tier) - tierOrder.indexOf(first.soloQueueRank.tier);
      if (tierDifference !== 0) {
        return tierDifference;
      }
      return (second.soloQueueRank.leaguePoints || 0) - (first.soloQueueRank.leaguePoints || 0);
    });
  const highestAccount = rankedAccounts[0] || player?.accounts?.[0];
  const profileIconId = highestAccount?.profileIconId;

  if (!profileIconId) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        role="img"
        aria-label={`${player?.name || 'Player'} profile picture`}
        className="player-icon flex-shrink-0"
      >
        <circle cx="32" cy="32" r="32" fill="#dfe5ec" />
        <circle cx="32" cy="24" r="11" fill="#9aa8b6" />
        <path d="M12 58c2-13 10-20 20-20s18 7 20 20H12z" fill="#9aa8b6" />
      </svg>
    );
  }

  return (
    <img
      src={`https://ddragon.leagueoflegends.com/cdn/15.24.1/img/profileicon/${profileIconId}.png`}
      width={size}
      height={size}
      alt={`${player.name} Riot profile icon`}
      className="player-icon flex-shrink-0 rounded-circle"
    />
  );
}
