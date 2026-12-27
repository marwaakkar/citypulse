import { STATUS, timeAgo } from '../utils';

const STEPS = ['Signalé', 'Vérification', 'Intervention', 'Résolu'];
const PROGRESS = { EN_ATTENTE: 1, VERIFIE: 2, EN_COURS: 3, RESOLU: 4 };

export default function ReportDetail({ report }) {
  const status = STATUS[report.status];

  return (
    <article className="card">
      <span className="badge" style={{ color: status.color, background: status.bg }}>● {status.label}</span>
      <h2>{report.titre}</h2>

      <div className="detail-body">
        {report.photos[0] && <img className="photo" src={report.photos[0]} alt={report.titre} />}
        <div className="detail-text">
          <p>{report.description}</p>
          <div className="tracking">
            <strong>Suivi du traitement municipal</strong>
            {report.status === 'REJETE' ? (
              <p>Ce signalement a été rejeté.</p>
            ) : (
              <ol>
                {STEPS.map((step, i) => (
                  <li key={step} className={i < PROGRESS[report.status] ? 'done' : ''}>{step}</li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}