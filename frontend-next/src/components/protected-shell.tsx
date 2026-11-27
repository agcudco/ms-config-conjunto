import type { ReactNode } from 'react';
import Link from 'next/link';
import { AccountMenu } from './account-menu';
import { ThemeSwitcher } from './theme-switcher';

export function ProtectedShell({ title, username, role, view, menu, children, hasSection }: {
  title: string; username: string; role?: string; view?: 'roles' | 'profile'; menu?: ReactNode;
  children: ReactNode; hasSection?: boolean;
}) {
  return <div className="protected-shell">
    <aside className="protected-sidebar">
      <Link href="/roles" className="protected-brand" aria-label="Complexivo ISOJ, mis roles">
        <span className="protected-brand-icon"><i className="pi pi-sitemap" aria-hidden="true" /></span>
        <strong>Complexivo ISOJ</strong>
      </Link>
      <div className="protected-sidebar-nav">{menu ?? <nav aria-label="Espacio de trabajo" className="protected-sidebar-links">
        <Link href="/roles" aria-current={view === 'roles' ? 'page' : undefined}>
          <i className="pi pi-th-large" aria-hidden="true" /> Mis roles
        </Link>
        <Link href="/perfil" aria-current={view === 'profile' ? 'page' : undefined}>
          <i className="pi pi-user" aria-hidden="true" /> Mi perfil
        </Link>
      </nav>}</div>
      <div className="protected-sidebar-footer"><ThemeSwitcher /></div>
    </aside>
    <div className="protected-body">
      <header className="protected-topbar">
        <div className="protected-location">
          <i className="pi pi-th-large" aria-hidden="true" />
          <span>Espacio de trabajo</span><strong>{title}</strong>
        </div>
        <div className="protected-account">
          <AccountMenu username={username} role={role} />
        </div>
      </header>
      <main className="protected-main">
        <h1 className={hasSection ? 'protected-context-heading' : undefined}>{title}</h1>
        {children}
      </main>
    </div>
  </div>;
}
