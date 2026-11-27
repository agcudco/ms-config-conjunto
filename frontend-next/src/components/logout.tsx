'use client';

import axios from 'axios';
import { useState } from 'react';

export function useLogout() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function logout() {
    setPending(true);
    setError(false);
    try {
      await axios.delete('/api/session');
      window.location.replace('/');
    } catch {
      setError(true);
      setPending(false);
    }
  }

  return { logout, pending, error };
}
