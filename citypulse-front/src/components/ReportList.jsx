import { Link } from 'react-router-dom';
import ReportCard from './ReportCard';

export default function ReportList({ title, reports, selectedId, onSelect }) {
  return (
    <section className="rl">
      <h2>{title}</h2>

      {reports.length === 0 ? (
        <div className="rl-empty">
          <img src="/logo.svg" alt="" width="64" height="64" />
          <h3>Aucun signalement ici</h3>
          <p>Un problème dans votre quartier ? Signalez-le pour alerter les services municipaux.</p>
          <Link to="/signaler" className="btn">⊕ Signaler un problème</Link>
        </div>
      ) : (
        <div className="rl-items">
          {reports.map((r) => (
            <ReportCard key={r.id} report={r} selected={r.id === selectedId} onSelect={onSelect} />
          ))}
        </div>
      )}
    </section>
  );
}