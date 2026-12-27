import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api';
import { STATUS, timeAgo } from '../utils';

export default function StatsPage() {
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/reports'), api.get('/categories')])
      .then(([r, c]) => {
        setReports(r.data);
        setCategories(c.data);
      })
      .catch((e) => setError(errorMessage(e)));
  }, []);

  const total = reports.length;
  const count = (status) => reports.filter((r) => r.status === status).length;
  const percent = (n) => (total ? Math.round((n / total) * 100) : 0);

  const kpis = [
    { label: 'Signalements', value: total, note: 'Total reçu', color: '#903f00' },
    { label: 'En attente', value: count('EN_ATTENTE'), note: 'À vérifier', color: '#ba1a1a' },
    { label: 'En cours', value: count('EN_COURS'), note: 'En intervention', color: '#a16207' },
    { label: 'Résolus', value: count('RESOLU'), note: `${percent(count('RESOLU'))} % de résolution`, color: '#006d30' },
  ];

  // Construit les parts de l'anneau
  let start = 0;
  const slices = Object.entries(STATUS).map(([key, s]) => {
    const end = start + (total ? (count(key) / total) * 360 : 0);
    const slice = `${s.color} ${start}deg ${end}deg`;
    start = end;
    return slice;
  });
  const donut = total ? `conic-gradient(${slices.join(', ')})` : '#feeae1';

  const byCategory = categories
    .map((c) => ({ ...c, value: reports.filter((r) => r.category.id === c.id).length }))
    .sort((a, b) => b.value - a.value);

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <main className="dash">
      <header className="dash-head">
        <div>
          <h1>Tableau de bord</h1>
          <p>Vue d'ensemble des signalements · {today}</p>
        </div>
        <Link to="/admin/signalements" className="btn">Traiter les signalements →</Link>
      </header>

      {error && <p className="error">{error}</p>}

      <section className="dash-kpis">
        {kpis.map((k) => (
          <article className="dash-kpi" key={k.label} style={{ '--accent': k.color }}>
            <span>{k.label}</span>
            <b>{k.value}</b>
            <small>{k.note}</small>
          </article>
        ))}
      </section>

      <section className="dash-grid">
        <article className="dash-panel">
          <h3>Répartition par statut</h3>
          <div className="dash-donut-row">
            <div className="dash-donut" style={{ background: donut }}>
              <div><b>{total}</b><small>total</small></div>
            </div>
            <ul className="dash-legend">
              {Object.entries(STATUS).map(([key, s]) => (
                <li key={key}>
                  <i style={{ background: s.color }} />
                  <span>{s.label}</span>
                  <strong>{count(key)}</strong>
                  <small>{percent(count(key))} %</small>
                </li>
              ))}
            </ul>
          </div>
        </article>

        <article className="dash-panel">
          <h3>Signalements par catégorie</h3>
          {byCategory.map((c) => (
            <div className="dash-bar" key={c.id}>
              <div><span>{c.nom}</span><strong>{c.value}</strong></div>
              <div className="dash-track"><i style={{ width: `${percent(c.value)}%` }} /></div>
            </div>
          ))}
        </article>
      </section>

      <article className="dash-panel">
        <h3>Derniers signalements</h3>
        {!total && <p className="dash-empty">Aucun signalement pour le moment.</p>}
        {reports.slice(0, 5).map((r) => (
          <div className="dash-recent" key={r.id}>
            <div>
              <strong>{r.titre}</strong>
              <small>{r.category.nom} · {r.auteur} · {timeAgo(r.createdAt)}</small>
            </div>
            <span className="badge" style={{ color: STATUS[r.status].color, background: STATUS[r.status].bg }}>
              {STATUS[r.status].label}
            </span>
          </div>
        ))}
      </article>
    </main>
  );
}