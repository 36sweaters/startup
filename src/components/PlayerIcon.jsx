export default function PlayerIcon({ player, size = 64 }) {
  const positionColors = {
    Top: '#df6b59',
    Jungle: '#45a86b',
    Mid: '#6d74c9',
    Bottom: '#e1b54b',
    Support: '#55b7bd',
    Substitute: '#9aa7b4',
  };
  const positionSymbols = {
    Top: 'T',
    Jungle: 'J',
    Mid: 'M',
    Bottom: 'B',
    Support: 'S',
    Substitute: 'SUB',
  };
  const position = player?.position || 'Substitute';
  const color = positionColors[position] || positionColors.Substitute;
  const symbol = positionSymbols[position] || positionSymbols.Substitute;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={`${position} position icon`}
      className="player-icon flex-shrink-0"
    >
      <circle cx="32" cy="32" r="30" fill="#101a2d" stroke={color} strokeWidth="4" />
      <circle cx="32" cy="32" r="20" fill={color} opacity="0.22" />
      <text x="32" y="38" textAnchor="middle" fill="#ffffff" fontSize={position === 'Substitute' ? '14' : '22'} fontWeight="700">
        {symbol}
      </text>
    </svg>
  );
}
