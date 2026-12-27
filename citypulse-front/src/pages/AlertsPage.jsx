import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api';
import { STATUS, timeAgo } from '../utils';
const ACTIONS = {
  EN_ATTENTE: [['VERIFIE', 'Valider'], ['REJETE', 'Rejeter']],
  VERIFIE: [['EN_COURS', 'Prendre en charge'], ['REJETE', 'Rejeter']],
  EN_COURS: [['RESOLU', 'Marquer résolu']],
  RESOLU: [],
  REJETE: [],
};

const FILTERS = [
  { label: 'Nouvelles', statuses: ['EN_ATTENTE'] },
  { label: 'En traitement', statuses: ['VERIFIE', 'EN_COURS'] },
  { label: 'Terminées', statuses: ['RESOLU', 'REJETE'] },
];

export default function AlertsPage() {
  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState(FILTERS[0]);
  const [error, setError] = useState('');

  const load = () =>
    api.get('/reports')
      .then((res) => setReports(res.data))
      .catch((e) => setError(errorMessage(e)));

  useEffect(() => {
    load();
    const timer = setInterval(load, 15000);
    return () => clearInterval(timer);
  }, []);

  const change = async (id, status) => {
    setError('');
    try {
      await api.patch(`/reports/${id}/status`, { status });
      await load();
      window.dispatchEvent(new Event('alerts-changed'));
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const visible = reports.filter((r) => filter.statuses.includes(r.status));

  return (
    <main className="dash">
      <header className="dash-head">
        <div>
          <h1>Alertes des citoyens</h1>
          <p>{reports.length} alerte{reports.length > 1 ? 's' : ''} au total</p>
        </div>
        <div className="al-tabs">
          {FILTERS.map((f) => (
            <button key={f.label} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>
              {f.label} ({reports.filter((r) => f.statuses.includes(r.status)).length})
            </button>
          ))}
        </div>
      </header>

      {error && <p className="error">{error}</p>}
      {!visible.length && <div className="dash-panel dash-empty">Aucune alerte dans cette liste.</div>}

      {visible.map((r) => (
        <article className="al-card" key={r.id} style={{ '--accent': STATUS[r.status].color }}>
          {r.photos[0]
            ? <a href={r.photos[0]} target="_blank" rel="noreferrer"><img src={r.photos[0]} alt={r.titre} /></a>
            : <span className="al-noimg">📍</span>}

          <div className="al-body">
            <div className="al-top">
                <span>{r.category.nom}</span>
              <span className="badge" style={{ color: STATUS[r.status].color, background: STATUS[r.status].bg }}>
                {STATUS[r.status].label}
              </span>
            </div>
            <h3>{r.titre}</h3>
            <p>{r.description}</p>
            <small>Envoyée par {r.auteur} · {timeAgo(r.createdAt)}{r.adresse && ` · ${r.adresse}`}</small>

            <div className="al-actions">
              <a
                href={`https://www.openstreetmap.org/?mlat=${r.latitude}&mlon=${r.longitude}#map=18/${r.latitude}/${r.longitude}`}
                target="_blank"
                rel="noreferrer"
              >
                Voir sur la carte ↗
              </a>
              {ACTIONS[r.status].map(([status, label]) => (
                <button
                  key={status}
                  className={status === 'REJETE' ? 'al-reject' : 'btn'}
                  onClick={() => change(r.id, status)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </article>
      ))}
    </main>
  );
}