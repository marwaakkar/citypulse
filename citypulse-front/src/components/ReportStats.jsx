export default function ReportStats({ reports }) {
  const count = (...statuses) => reports.filter((r) => statuses.includes(r.status)).length;

  const stats = [
    { label: 'Total', value: reports.length, color: '#903f00' },
    { label: 'En attente', value: count('EN_ATTENTE', 'VERIFIE'), color: '#ba1a1a' },
    { label: 'En cours', value: count('EN_COURS'), color: '#a16207' },
    { label: 'Résolus', value: count('RESOLU'), color: '#006d30' },
  ];

  return (
    <div className="rs">
      {stats.map((s) => (
        <div key={s.label} style={{ '--accent': s.color }}>
          <b>{s.value}</b>
          <span>{s.label}</span>
        </div>
      ))}
    </div>
  );
}