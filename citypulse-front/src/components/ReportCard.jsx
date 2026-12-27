import { STATUS, timeAgo } from '../utils';

export default function ReportCard({ report, selected, onSelect }) {
  const status = STATUS[report.status];

  return (
    <button
      className={`rc ${selected ? 'selected' : ''}`}
      style={{ '--accent': status.color }}
      onClick={() => onSelect(report.id)}
    >
      <div className="rc-top">
        <span className="rc-ref">{report.category.nom}</span>
        <span className="badge" style={{ color: status.color, background: status.bg }}>● {status.label}</span>
      </div>

      <div className="rc-body">
        {report.photos[0]
          ? <img src={report.photos[0]} alt="" />
          : <span className="rc-noimg">📍</span>}
        <div>
          <strong>{report.titre}</strong>
          <small>{timeAgo(report.createdAt)}</small>
          <p>{report.description}</p>
        </div>
      </div>
    </button>
  );
}