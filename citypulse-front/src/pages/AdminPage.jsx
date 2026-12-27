import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api';
import ConfirmModal from '../components/ConfirmModal';

export default function AdminPage({ currentEmail }) {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get('/admin/users').then((res) => setUsers(res.data));

  useEffect(() => {
    load().catch((e) => setError(errorMessage(e)));
  }, []);

  const confirmDelete = async () => {
    const { id } = toDelete;
    setToDelete(null);
    setError('');
    try {
      await api.delete(`/admin/users/${id}`);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const visible = users.filter((u) =>
    `${u.nom} ${u.email}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="dash">
      <header className="dash-head">
        <div>
          <h1>Utilisateurs</h1>
          <p>{users.length} compte{users.length > 1 ? 's' : ''} inscrit{users.length > 1 ? 's' : ''}</p>
        </div>
        <input
          className="user-search"
          placeholder="Rechercher un nom ou un email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </header>

      {error && <p className="error">{error}</p>}

      <section className="user-list">
        {visible.map((u) => (
          <article className="user-row" key={u.id}>
            <span className="user-avatar">{u.nom[0].toUpperCase()}</span>
            <div className="user-info">
              <strong>{u.nom}</strong>
              <small>{u.email}</small>
            </div>
            {u.email === currentEmail
              ? <span className="pill">Vous</span>
              : <button className="cat-delete" onClick={() => setToDelete(u)}>Supprimer</button>}
          </article>
        ))}
        {!visible.length && <p className="dash-empty">Aucun utilisateur trouvé.</p>}
      </section>

      <ConfirmModal
        open={toDelete !== null}
        title="Supprimer l'utilisateur ?"
        message={`Le compte ${toDelete?.email} et ses signalements seront supprimés définitivement.`}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </main>
  );
}