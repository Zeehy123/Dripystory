export default function GoalRing({ words, goal, size = 84, onClick }) {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(words / goal, 1);
  return (
    <div
      className="ring"
      style={{ width: size, height: size }}
      onClick={onClick}
      title={`${words} / ${goal} words today`}
    >
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} className="ring-bg" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          className="ring-fg"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
        />
      </svg>
      <span>{pct >= 1 ? "🔥" : `${Math.round(pct * 100)}%`}</span>
    </div>
  );
}
