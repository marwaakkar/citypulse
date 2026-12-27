
import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api';
import AuthLayout from '../components/AuthLayout';

const EMPTY = { nom: '', email: '', password: '', confirm: '' };

export default function LoginPage({ onLogin }) {
  const [register, setRegister] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const toggle = () => {
    setRegister(!register);
    setForm({ ...EMPTY, email: form.email });
    setError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');

    const { nom, email, password, confirm } = form;

    // Validation des champs
    if (register && !nom.trim()) {
      setError('Veuillez saisir votre nom complet.');
      return;
    }

    if (!email.trim()) {
      setError('Veuillez saisir votre adresse e-mail.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      setError('Veuillez saisir une adresse e-mail valide.');
      return;
    }

    if (!password) {
      setError('Veuillez saisir votre mot de passe.');
      return;
    }

    if (register && password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }

    if (register && !confirm) {
      setError('Veuillez confirmer votre mot de passe.');
      return;
    }

    if (register && password !== confirm) {
      setError('Les deux mots de passe sont différents.');
      return;
    }

    try {
      if (register) {
        await api.post('/register', {
          nom,
          email: email.trim(),
          password
        });
      }

      const { data } = await api.post('/login', {
        email: email.trim(),
        password
      });

      onLogin(data.token);

    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <AuthLayout
      subtitle={register ? 'Créez votre compte' : 'Connectez-vous pour continuer'}
      onSubmit={submit}
    >
      {register && (
        <input
          name="nom"
          placeholder="Nom Complet"
          value={form.nom}
          onChange={change}
          className={error && !form.nom.trim() ? 'input-invalid' : ''}
        />
      )}

      <input
        name="email"
        type="email"
        placeholder="Email"
        value={form.email}
        onChange={change}
        className={error && (!form.email.trim() ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
          ? 'input-invalid' : ''}
      />

      <input
        name="password"
        type="password"
        placeholder="Mot de passe"
        value={form.password}
        onChange={change}
        className={error && !form.password ? 'input-invalid' : ''}
      />

      {register && (
        <input
          name="confirm"
          type="password"
          placeholder="Confirmer le mot de passe"
          value={form.confirm}
          onChange={change}
          className={error && (!form.confirm || form.password !== form.confirm)
            ? 'input-invalid' : ''}
        />
      )}

      {error && (
        <p className="error-message">
          <span className="message-icon">!</span>
          {error}
        </p>
      )}

      <button className="btn" type="submit">
        {register ? "S'inscrire" : 'Se connecter'}
      </button>

      {!register && (
        <Link to="/mot-de-passe-oublie" className="auth-forgot">
          Mot de passe oublié ?
        </Link>
      )}

      <button type="button" className="link" onClick={toggle}>
        {register ? "J'ai déjà un compte" : 'Créer un compte'}
      </button>
    </AuthLayout>
  );
}
