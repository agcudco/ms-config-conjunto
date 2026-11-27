'use client';

import { useState } from 'react';
import { PrimeReactProvider } from '@primereact/core';
import { Dialog } from 'primereact/dialog';
import { toast } from 'primereact/toaster';
import { usersApi } from '../lib/users-api';
import { Notifications } from './notifications';

export function ServiceCheck() {
  const [pending, setPending] = useState(false);

  async function check() {
    setPending(true);
    try {
      await usersApi.get('/health');
      toast.success({ title: 'Servicio disponible', description: 'La API de usuarios respondió correctamente.' });
    } catch {
      toast.error({ title: 'Servicio no disponible', description: 'Comprueba que ms-users-nestjs esté en ejecución.' });
    } finally {
      setPending(false);
    }
  }

  return (
    <PrimeReactProvider>
      <Dialog.Root>
        <Dialog.Trigger className="button primary session-button"><i className="pi pi-server" aria-hidden="true" />Comprobar servicio</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Backdrop className="backdrop" />
          <Dialog.Positioner className="dialog-positioner">
            <Dialog.Popup className="dialog">
              <Dialog.Title as="h2" className="dialog-title">API de usuarios</Dialog.Title>
              <Dialog.Content>Se consultará el endpoint público de salud.</Dialog.Content>
              <Dialog.Footer className="actions">
                <Dialog.Close className="button session-button" iconOnly={false}><i className="pi pi-times" aria-hidden="true" />Cerrar</Dialog.Close>
                <button type="button" className="button primary session-button" disabled={pending} onClick={() => void check()}>
                  <i className="pi pi-search" aria-hidden="true" />
                  {pending ? 'Consultando…' : 'Consultar'}
                </button>
              </Dialog.Footer>
            </Dialog.Popup>
          </Dialog.Positioner>
        </Dialog.Portal>
      </Dialog.Root>
      <Notifications />
    </PrimeReactProvider>
  );
}
