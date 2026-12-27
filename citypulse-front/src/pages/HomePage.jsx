import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api';
import ReportList from '../components/ReportList';
import ReportMap from '../components/ReportMap';
import ReportDetail from '../components/ReportDetail';

export default function HomePage({ mine = false }) {
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [bounds, setBounds] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/reports', { params: mine ? { mine: 1 } : {} })
      .then((res) => setReports(res.data))
      .catch((e) => setError(errorMessage(e)));
    api.get('/categories')
      .then((res) => setCategories(res.data))
      .catch((e) => setError(errorMessage(e)));
  }, [mine]);

  const searchPlace = async (event) => {
    event.preventDefault();
    const q = search.trim();
    if (!q) return;
    setError('');

    try {
      const params = new URLSearchParams({ format: 'json', limit: 1, 'accept-language': 'fr', q });
      const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`);
      const [found] = await res.json();

      if (!found) {
        setError(`Lieu « ${q} » introuvable.`);
        return;
      }

      const [south, north, west, east] = found.boundingbox.map(Number);
      setBounds([[south, west], [north, east]]);
      setSearch('');
    } catch {
      setError('La recherche de lieux est indisponible.');
    }
  };

  const visible = reports.filter((r) =>
    (!category || r.category.id === category) &&
    `${r.titre} ${r.adresse ?? ''}`.toLowerCase().includes(search.toLowerCase())
  );

  const selected = visible.find((r) => r.id === selectedId) ?? visible[0];

  return (
    <main>
      <div className="toolbar">
        <form className="search-form" onSubmit={searchPlace}>
          <input placeholder="Ville, quartier ou rue…" value={search} onChange={(e) => setSearch(e.target.value)} />
          <button className="btn">Rechercher</button>
        </form>
        <div className="chips">
          <button className={!category ? 'active' : ''} onClick={() => setCategory(null)}>
            Tous ({reports.length})
          </button>
          {categories.map((c) => (
            <button key={c.id} className={category === c.id ? 'active' : ''} onClick={() => setCategory(c.id)}>
              {c.nom}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="layout">
        <ReportList title="Mes signalements" reports={visible} selectedId={selected?.id} onSelect={setSelectedId} />
        <div className="side">
          <ReportMap reports={visible} selectedId={selected?.id} onSelect={setSelectedId} bounds={bounds} />
          {selected && <ReportDetail report={selected} />}
        </div>
      </div>
    </main>
  );
}