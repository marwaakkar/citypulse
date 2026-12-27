import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import api from '../api';

const MENU = [
  { to: '/admin', label: 'Tableau de bord', icon: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
  { to: '/admin/signalements', label: 'Alertes', icon: 'M6 16V11a6 6 0 1112 0v5l2 2H4zM10 21h4' },
  { to: '/admin/utilisateurs', label: 'Utilisateurs', icon: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6' },
  { to: '/admin/categories', label: 'Catégories', icon: 'M4 6h16M4 12h16M4 18h10' },
];

export default function AdminLayout({ user, onLogout }) {
  const [newCount, setNewCount] = useState(0);

  useEffect(() => {
    const load = () =>
      api.get('/reports', { params: { status: 'EN_ATTENTE' } })
        .then((res) => setNewCount(res.data.length))
        .catch(() => {});

    load();
    const timer = setInterval(load, 15000);
    window.addEventListener('alerts-changed', load);
    return () => {
      clearInterval(timer);
      window.removeEventListener('alerts-changed', load);
    };
  }, []);

  return (
    <div className="admin">
      <aside className="sidebar">
        <div className="brand">
          <img src="/logo.svg" alt="" width="42" height="42" />
          <span><strong>CityPulse</strong><small>Administration</small></span>
        </div>

        <nav>
          {MENU.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.to === '/admin'}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
                strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d={m.icon} />
              </svg>
              {m.label}
              {m.label === 'Alertes' && newCount > 0 && <span className="al-count">{newCount}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="profile">
            <div className="profile-row">
              <span className="avatar">{user.email[0].toUpperCase()}</span>
              <div className="profile-info">
                <strong>Administrateur</strong>
                <small title={user.email}>{user.email}</small>
              </div>
            </div>
            <button className="logout" onClick={onLogout}>Déconnexion</button>
          </div>
        </div>
      </aside>

      <div className="admin-content">
        <Outlet />
      </div>
    </div>
  );
}