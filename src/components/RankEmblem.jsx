const tierColors = {
  IRON: '#6f7479',
  BRONZE: '#a66a50',
  SILVER: '#91a2ad',
  GOLD: '#d8ae45',
  PLATINUM: '#63b7a6',
  EMERALD: '#40a66d',
  DIAMOND: '#64aee8',
  MASTER: '#9b68c7',
  GRANDMASTER: '#d95c62',
  CHALLENGER: '#56d0d8',
};

export function highestRankTier(player) {
  const accountTier = player?.accounts
    ?.map((account) => account.soloQueueRank?.tier)
    .filter(Boolean)
    .sort((first, second) => {
      const tierOrder = ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'EMERALD', 'DIAMOND', 'MASTER', 'GRANDMASTER', 'CHALLENGER'];
      return tierOrder.indexOf(second) - tierOrder.indexOf(first);
    })[0];
  return accountTier || player?.bestRank?.tier || player?.rank?.split(' ')[0]?.toUpperCase() || null;
}

export default function RankEmblem({ player, size = 64 }) {
  const tier = highestRankTier(player);
  const color = tier ? tierColors[tier] : '#7b8794';
  const label = tier ? tier.charAt(0) + tier.slice(1).toLowerCase() : 'Unranked';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={`${label} rank emblem`}
      className="rank-emblem flex-shrink-0"
    >
      <circle cx="32" cy="32" r="29" fill="#101a2d" stroke={color} strokeWidth="4" />
      <path d="M32 9l7 12 13 5-8 12 2 14-14-7-14 7 2-14-8-12 13-5z" fill={color} opacity="0.95" />
      <circle cx="32" cy="32" r="10" fill="#101a2d" stroke="#f5f7fb" strokeWidth="2" />
      <text x="32" y="36" textAnchor="middle" fill="#f5f7fb" fontSize="10" fontWeight="700">{label.slice(0, 3).toUpperCase()}</text>
    </svg>
  );
}
