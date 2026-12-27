import { Link } from 'react-router-dom';

const ITEMS = [
  {
    title: 'Routes endommagées',
    text: 'Nids-de-poule, trottoirs cassés, chaussée affaissée.',
    color: '#903f00',
    icon: 'M7 3L4 21M17 3l3 18M12 4v3M12 11v3M12 18v3',
  },
  {
    title: 'Déchets',
    text: 'Dépôts sauvages, poubelles pleines, encombrants.',
    color: '#006d30',
    icon: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  },
  {
    title: 'Éclairage public',
    text: 'Lampadaires éteints ou abîmés dans votre rue.',
    color: '#a16207',
    icon: 'M9 18h6M10 21h4M12 3a6 6 0 00-4 10.500c.700.700 1 1.500 1 2.500h6c0-1 .300-1.800 1-2.500A6 6 0 0012 3z',
  },
  {
    title: "Fuites d'eau",
    text: 'Canalisations percées, eau qui coule sur la voie publique.',
    color: '#005998',
    icon: 'M12 3s6 6.500 6 11a6 6 0 11-12 0c0-4.500 6-11 6-11z',
  },
];

export default function Problems() {
  return (
    <section className="pb">
      <h2>Que pouvez-vous signaler ?</h2>
      <p>Votre alerte arrive directement à l'administration.</p>

      <div className="pb-grid">
        {ITEMS.map((item) => (
          <Link to="/signaler" className="pb-card" key={item.title} style={{ '--accent': item.color }}>
            <span>
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor"
                strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d={item.icon} />
              </svg>
            </span>
            <h3>{item.title}</h3>
            <small>{item.text}</small>
            <b>Signaler →</b>
          </Link>
        ))}
      </div>

      <div className="pb-banner">
        <div>
          <h3>Vous avez repéré un problème ?</h3>
          <p>Aidez-nous à rendre la ville plus agréable.</p>
        </div>
        <Link to="/signaler">⊕ Signaler maintenant</Link>
      </div>
    </section>
  );
}