import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    api.get('/me').then((res) => setProfile(res.data)).catch(() => {});
  }, [open]);

  // Fermer avec un clic à l'extérieur ou la touche Échap
  useEffect(() => {
    const click = (e) => !ref.current.contains(e.target) && setOpen(false);
    const key = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', click);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('mousedown', click);
      document.removeEventListener('keydown', key);
    };
  }, []);

  const name = profile?.nom || user.email;
  const initial = name[0].toUpperCase();
  const role = user.isAdmin ? 'Administrateur' : user.isAgent ? 'Agent municipal' : 'Citoyen';

  return (
    <div className="um" ref={ref}>
      <button className="um-circle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Mon compte">
        {initial}
      </button>

      {open && (
        <div className="um-panel">
          <div className="um-head">
            <span className="um-avatar">{initial}</span>
            <strong>{name}</strong>
            <small>{user.email}</small>
            <span className="um-role">{role}</span>
          </div>

          <dl className="um-details">
            <div>
              <dt>Membre depuis</dt>
              <dd>
                {profile ? new Date(profile.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) : '…'}
              </dd>
            </div>
            <div>
              <dt>Mes signalements</dt>
              <dd>{profile?.signalements ?? '…'}</dd>
            </div>
          </dl>

          <Link to="/mes-signalements" className="um-item" onClick={() => setOpen(false)}>
            Voir mes signalements →
          </Link>
          <button className="um-logout" onClick={onLogout}>Déconnexion</button>
        </div>
      )}
    </div>
  );
}