'use client';

import axios from 'axios';
import { Lock } from '@primeicons/react/lock';
import { SignIn } from '@primeicons/react/sign-in';
import { User } from '@primeicons/react/user';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

export function Login() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const values = new FormData(event.currentTarget);
    setError('');
    setPending(true);
    try {
      await axios.post('/api/session', {
        identifier: String(values.get('identifier') ?? '').trim(),
        password: values.get('password'),
      });
      router.replace('/roles');
      router.refresh();
    } catch (reason) {
      setError(axios.isAxiosError(reason) ? reason.response?.data?.message ?? 'No se pudo iniciar sesión.' : 'No se pudo iniciar sesión.');
      setPending(false);
    }
  }

  return (
    <form className="login-form" onSubmit={submit}>
      <label htmlFor="identifier">Usuario o correo electrónico</label>
      <div className="input-with-icon">
        <User aria-hidden="true" />
        <input id="identifier" name="identifier" autoComplete="username" required minLength={2} maxLength={150} />
      </div>
      <label htmlFor="password">Contraseña</label>
      <div className="input-with-icon">
        <Lock aria-hidden="true" />
        <input id="password" name="password" type="password" autoComplete="current-password" required maxLength={128} />
      </div>
      {error && <p role="alert" className="form-error">{error}</p>}
      <button type="submit" className="button primary session-button" disabled={pending}>
        <SignIn aria-hidden="true" />
        {pending ? 'Iniciando sesión…' : 'Iniciar sesión'}
      </button>
    </form>
  );
}
