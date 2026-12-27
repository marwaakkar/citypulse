import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api';
import ConfirmModal from '../components/ConfirmModal';

const COLORS = ['#903f00', '#006d30', '#005998', '#a16207', '#ba1a1a', '#6b4c9a'];

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [reports, setReports] = useState([]);
  const [nom, setNom] = useState('');
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);

  const load = async () => {
    const [c, r] = await Promise.all([api.get('/categories'), api.get('/reports')]);
    setCategories(c.data);
    setReports(r.data);
  };

  useEffect(() => {
    load().catch((e) => setError(errorMessage(e)));
  }, []);

  const run = async (action) => {
    setError('');
    try {
      await action();
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const add = (event) => {
    event.preventDefault();
    run(async () => {
      await api.post('/admin/categories', { nom });
      setNom('');
    });
  };

  const confirmDelete = () => {
    const { id } = toDelete;
    setToDelete(null);
    run(() => api.delete(`/admin/categories/${id}`));
  };

  return (
    <main className="dash">
      <header className="dash-head">
        <div>
          <h1>Catégories</h1>
          <p>{categories.length} catégories · {reports.length} signalements</p>
        </div>
        <form className="cat-form" onSubmit={add}>
          <input
            value={nom}
            maxLength={100}
            onChange={(e) => setNom(e.target.value)}
            placeholder="Nouvelle catégorie"
            required
          />
          <button className="btn">+ Ajouter</button>
        </form>
      </header>

      {error && <p className="error">{error}</p>}

      <section className="cat-grid">
        {categories.map((c, i) => {
          const count = reports.filter((r) => r.category.id === c.id).length;
          return (
            <article className="cat-card" key={c.id} style={{ '--accent': COLORS[i % COLORS.length] }}>
              <span className="cat-icon">{c.nom[0].toUpperCase()}</span>
              <h3>{c.nom}</h3>
              <p>{count} signalement{count > 1 ? 's' : ''}</p>
              <button
                className="cat-delete"
                disabled={count > 0}
                title={count > 0 ? 'Catégorie utilisée' : 'Supprimer'}
                onClick={() => setToDelete(c)}
              >
                {count > 0 ? 'Utilisée' : 'Supprimer'}
              </button>
            </article>
          );
        })}
      </section>

      <ConfirmModal
        open={toDelete !== null}
        title="Supprimer la catégorie ?"
        message={`La catégorie « ${toDelete?.nom} » sera supprimée définitivement.`}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </main>
  );
}