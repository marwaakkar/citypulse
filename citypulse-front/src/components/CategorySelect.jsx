import { useEffect, useRef, useState } from 'react';

export default function CategorySelect({ categories }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const ref = useRef(null);

  // Fermer la liste avec un clic à l'extérieur
  useEffect(() => {
    const click = (e) => !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', click);
    return () => document.removeEventListener('mousedown', click);
  }, []);

  const choose = (category) => {
    setSelected(category);
    setOpen(false);
  };

  return (
    <div className="sel" ref={ref} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <span className="sel-title">Catégorie <span className="ph-required">*</span></span>
      <input type="hidden" name="category" value={selected?.id ?? ''} />

      <button type="button" className="sel-button" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className={selected ? '' : 'sel-placeholder'}>
          {selected?.nom ?? 'Choisir une catégorie'}
        </span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <ul className="sel-list">
          {categories.map((c) => (
            <li key={c.id}>
              <button type="button" className={selected?.id === c.id ? 'active' : ''} onClick={() => choose(c)}>
                {c.nom}
                {selected?.id === c.id && <span>✓</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}