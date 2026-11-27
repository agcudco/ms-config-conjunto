'use client';

import { PrimeReactProvider } from '@primereact/core';
import { Menu } from 'primereact/menu';
import Link from 'next/link';
import { useLogout } from './logout';

export function AccountMenu({ username, role }: { username: string; role?: string }) {
  const { logout, pending, error } = useLogout();

  return <PrimeReactProvider>
    <Menu.Root>
      <Menu.Trigger type="button" className="protected-identity" aria-label={`Opciones de cuenta de ${username}`}>
        <i className="pi pi-user" aria-hidden="true" />
        <span>{username}{role ? ` · ${role}` : ''}</span>
        <i className="pi pi-angle-down" aria-hidden="true" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={8} className="account-menu-positioner">
          <Menu.Popup className="account-menu-popup">
            <Menu.List as="div" aria-label="Opciones de cuenta" className="account-menu-list">
              <Menu.Item asChild>
                <Link className="account-menu-item" href="/roles">
                  <i className="pi pi-th-large" aria-hidden="true" />Cambiar roles
                </Link>
              </Menu.Item>
              <Menu.Item asChild>
                <Link className="account-menu-item" href="/perfil">
                  <i className="pi pi-user" aria-hidden="true" />Ver mi perfil
                </Link>
              </Menu.Item>
              <Menu.Item as="button" type="button" className="account-menu-item" disabled={pending} onSelect={() => void logout()}>
                <i className="pi pi-sign-out" aria-hidden="true" />{pending ? 'Cerrando sesión…' : 'Cerrar sesión'}
              </Menu.Item>
            </Menu.List>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
    {error && <p role="alert" className="form-error account-menu-error">No se pudo cerrar la sesión. Inténtalo de nuevo.</p>}
  </PrimeReactProvider>;
}
