'use client';

import axios from 'axios';
import { useEffect, useState } from 'react';
import { InputText } from 'primereact/inputtext';

export function RegistrationCredentials({ nombres, apellidos }: { nombres: string; apellidos: string }) {
  const [result, setResult] = useState<{ key: string; value: string }>();
  const first = nombres.trim();
  const last = apellidos.trim();
  const ready = first.length >= 2 && last.length >= 2;
  const key = JSON.stringify([first, last]);

  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      axios.post<{ username: string }>('/api/admin/usuario-sugerido',
        { nombres: first, apellidos: last }, { signal: controller.signal })
        .then(({ data }) => { if (!controller.signal.aborted) setResult({ key, value: data.username }); })
        .catch(() => {
          if (!controller.signal.aborted) setResult({ key, value: 'Se generará al guardar' });
        });
    }, 350);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [ready, first, last, key]);

  return <>
    <label className="crud-field">Usuario
      <InputText disabled value={!ready ? 'Ingresa nombres y apellidos'
        : result?.key === key ? result.value : 'Generando usuario…'} />
    </label>
    <label className="crud-field">Contraseña inicial
      <InputText disabled value="Se usará el número de cédula" />
    </label>
  </>;
}
