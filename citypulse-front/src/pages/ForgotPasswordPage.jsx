
import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api';
import AuthLayout from '../components/AuthLayout';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();

    setError('');
    setMessage('');

    // Vérification personnalisée de l'adresse email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      setError('Veuillez saisir une adresse e-mail valide.');
      return;
    }

    try {
      const { data } = await api.post('/forgot-password', {
        email: email.trim()
      });

      setMessage(data.message);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <AuthLayout
      subtitle="Recevez un lien pour choisir un nouveau mot de passe"
      onSubmit={submit}
    >
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setError('');
          setMessage('');
        }}
        className={error ? 'input-invalid' : ''}
        noValidate
      />

      {message && (
        <p className="success-message">
          <span className="message-icon">✓</span>
          {message}
        </p>
      )}

      {error && (
        <p className="error-message">
          <span className="message-icon">!</span>
          {error}
        </p>
      )}

      <button className="btn" type="submit">
        Envoyer le lien
      </button>

      <Link to="/connexion" className="link">
        Retour à la connexion
      </Link>
    </AuthLayout>
  );
}
