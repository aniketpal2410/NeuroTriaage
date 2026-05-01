const COLORS = {
  Critical: '#ff0040', High: '#ef4444', Medium: '#f59e0b', Low: '#10b981'
};

export default function RiskBadge({ level }) {
  const color = COLORS[level] || '#64748b';
  return (
    <span style={{
      background: `${color}22`, color, border: `1px solid ${color}55`,
      borderRadius: '6px', padding: '3px 10px', fontSize: '0.75rem',
      fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
      fontFamily: 'var(--mono)'
    }}>{level}</span>
  );
}