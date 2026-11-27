'use client';

import Image from 'next/image';
import { PrimeReactProvider } from '@primereact/core';
import { Fieldset } from 'primereact/fieldset';
import type { RoleNavigation } from '../lib/role-navigation';
import { PanelLink } from './panel-link';

export function RolePanels({ roles }: { roles: RoleNavigation[] }) {
  if (!roles.length) return <p>Tu cuenta todavía no tiene roles asignados.</p>;

  return (
    <PrimeReactProvider>
      <div className="role-grid">
        {roles.map(({ rol, imagenUrl }) => (
          <Fieldset.Root key={rol} className="role-panel">
            <Fieldset.Legend className="role-legend">
              <PanelLink location={{ role: rol }}><i className="pi pi-shield" aria-hidden="true" /> {rol}</PanelLink>
            </Fieldset.Legend>
            {imagenUrl && <Fieldset.Content>
              <Image className="role-image" src={imagenUrl} alt="" width={240} height={120}
                unoptimized referrerPolicy="no-referrer" />
            </Fieldset.Content>}
          </Fieldset.Root>
        ))}
      </div>
    </PrimeReactProvider>
  );
}
