import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { errorMessage } from '../api';
import AuthLayout from '../components/AuthLayout';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('Les deux mots de passe sont différents.');
      return;
    }
    try {
      await api.post('/reset-password', { token: params.get('token'), password });
      setDone(true);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <AuthLayout subtitle="Choisissez un nouveau mot de passe" onSubmit={submit}>
      {done ? (
        <>
          <p className="success">Votre mot de passe a été modifié.</p>
          <Link to="/connexion" className="btn">Se connecter</Link>
        </>
      ) : (
        <>
          <input type="password" placeholder="Nouveau mot de passe" minLength={8}
            value={password} onChange={(e) => setPassword(e.target.value)} required />
          <input type="password" placeholder="Confirmer le mot de passe"
            value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          {error && <p className="error">{error}</p>}
          <button className="btn">Enregistrer</button>
        </>
      )}
    </AuthLayout>
  );
}