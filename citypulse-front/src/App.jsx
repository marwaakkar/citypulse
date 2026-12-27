import { useEffect, useState } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Header from './components/Header';
import AdminLayout from './components/AdminLayout';
import PublicHome from './pages/PublicHome';
import LoginPage from './pages/LoginPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import HomePage from './pages/HomePage';
import NewReportPage from './pages/NewReportPage';
import AlertsPage from './pages/AlertsPage';
import StatsPage from './pages/StatsPage';
import AdminPage from './pages/AdminPage';
import CategoriesPage from './pages/CategoriesPage';
import { readToken } from './utils';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const user = token ? readToken(token) : null;
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const sync = () => setToken(localStorage.getItem('token'));
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const login = (value) => {
    localStorage.setItem('token', value);
    setToken(value);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    navigate('/');
  };

  // Pages du mot de passe : accessibles dans tous les cas
  if (location.pathname === '/mot-de-passe-oublie') return <ForgotPasswordPage />;
  if (location.pathname === '/reinitialiser') return <ResetPasswordPage />;

  // Visiteur non connecté
  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<PublicHome />} />
        <Route path="/connexion" element={<LoginPage onLogin={login} />} />
        <Route path="/signaler" element={<Navigate to="/connexion" state={{ from: '/signaler' }} replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  // Page à afficher juste après la connexion
  const afterLogin = user.isAdmin ? '/admin' : location.state?.from || '/';

  const siteCitoyen = (
    <div className="app">
      <Header user={user} onLogout={logout} />
      <Outlet />
    </div>
  );

  return (
    <Routes>
      <Route path="/connexion" element={<Navigate to={afterLogin} replace />} />

      {user.isAdmin && (
        <Route path="/admin" element={<AdminLayout user={user} onLogout={logout} />}>
          <Route index element={<StatsPage />} />
          <Route path="signalements" element={<AlertsPage />} />
          <Route path="utilisateurs" element={<AdminPage currentEmail={user.email} />} />
          <Route path="categories" element={<CategoriesPage />} />
        </Route>
      )}

      <Route element={siteCitoyen}>
        <Route path="/" element={<HomePage mine />} />
        <Route path="/signaler" element={<NewReportPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}