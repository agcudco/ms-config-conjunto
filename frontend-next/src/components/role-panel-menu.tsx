'use client';

import { PrimeReactProvider } from '@primereact/core';
import { Collapsible } from 'primereact/collapsible';
import Link from 'next/link';
import type { MenuItem } from '../lib/role-navigation';
import { PanelLink } from './panel-link';
import { conjuntoRole } from '../lib/conjunto-resources';
import { panelSectionUrl } from '../lib/panel-location';

function hasSelection(items: MenuItem[], currentUrl?: string): boolean {
  return !!currentUrl && items.some(item =>
    item.url === currentUrl || (item.items && hasSelection(item.items, currentUrl)));
}

function PanelItems({ role, items, currentUrl }: { role: string; items: MenuItem[]; currentUrl?: string }) {
  return <ul className="panel-menu-list">{items.map(item => {
    const label = <><i className={item.icon || 'pi pi-angle-right'} aria-hidden="true" />{item.label}</>;
    const href = item.url && /^\/(?![\/\\])[^\\\s]*$/.test(item.url) ? item.url : undefined;
    const candidate = href?.match(/\?seccion=([a-z-]+)$/)?.[1];
    const section = candidate && href === panelSectionUrl(role, candidate) ? candidate : undefined;
    return <li key={item.id}>
      {item.items?.length ? (
        <Collapsible.Root defaultOpen={hasSelection(item.items, currentUrl)}>
          <Collapsible.Trigger className="panel-menu-entry panel-menu-toggle">
            {label}<i className="pi pi-angle-down panel-menu-chevron" aria-hidden="true" />
          </Collapsible.Trigger>
          <Collapsible.Content className="panel-menu-children">
            <PanelItems role={role} items={item.items} currentUrl={currentUrl} />
          </Collapsible.Content>
        </Collapsible.Root>
      ) : section ? (
        <PanelLink location={{ role, section }} className="panel-menu-entry" current={href === currentUrl}>{label}</PanelLink>
      ) : href ? (
        <Link href={href} prefetch={false} className="panel-menu-entry"
          aria-current={href === currentUrl ? 'page' : undefined}>{label}</Link>
      ) : <span className="panel-menu-entry">{label}</span>}
    </li>;
  })}</ul>;
}

export function RolePanelMenu({ role, items, currentUrl }: {
  role: string; items: MenuItem[]; currentUrl?: string;
}) {
  return (
    <PrimeReactProvider>
      <nav className="role-panel-menu" aria-label="Menú del módulo">
        <Collapsible.Root defaultOpen>
          <Collapsible.Trigger className="panel-menu-entry panel-menu-toggle panel-menu-root">
            <i className="pi pi-th-large" aria-hidden="true" />{role}
            <i className="pi pi-angle-down panel-menu-chevron" aria-hidden="true" />
          </Collapsible.Trigger>
          <Collapsible.Content className="panel-menu-children">
            {role === 'ADMIN' && <PanelLink location={{ role }} className="panel-menu-entry" current={!currentUrl}>
              <i className="pi pi-chart-bar" aria-hidden="true" /> Dashboard
            </PanelLink>}
            {role === conjuntoRole && <PanelLink location={{ role }} className="panel-menu-entry" current={!currentUrl}>
              <i className="pi pi-map" aria-hidden="true" /> Plano del conjunto
            </PanelLink>}
            {items.length ? <PanelItems role={role} items={items} currentUrl={currentUrl} />
              : <p className="panel-menu-empty">Sin opciones de menú.</p>}
          </Collapsible.Content>
        </Collapsible.Root>
      </nav>
    </PrimeReactProvider>
  );
}
