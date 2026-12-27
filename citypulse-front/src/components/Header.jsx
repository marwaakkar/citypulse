import { Link } from 'react-router-dom';
import UserMenu from './UserMenu';

export default function Header({ user, onLogout }) {
  return (
    <header className="header">
      <Link to="/" className="brand">
        <img src="/logo.svg" alt="Logo CityPulse" width="40" height="40" />
        <span><strong>CityPulse</strong><small>Votre ville, votre voix</small></span>
      </Link>

      <div className="actions">
        {user.isAdmin && <Link to="/admin" className="link">Espace admin</Link>}
        <Link to="/signaler" className="btn">⊕ Signaler un problème</Link>
        <UserMenu user={user} onLogout={onLogout} />
      </div>
    </header>
  );
}