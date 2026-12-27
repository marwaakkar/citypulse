import { Link } from 'react-router-dom';

export default function AuthLayout({ subtitle, onSubmit, children }) {
  return (
    <main className="auth">
      <Link to="/" className="auth-exit" aria-label="Retour à l'accueil" title="Retour à l'accueil">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 12H5M11 6l-6 6 6 6" />        </svg>
      </Link>

      <form className="card form" onSubmit={onSubmit}>
        <img src="/logo.svg" alt="" width="64" height="64" style={{ alignSelf: 'center' }} />
        <h1>CityPulse</h1>
        <p className="auth-sub">{subtitle}</p>
        {children}
      </form>
    </main>
  );
}