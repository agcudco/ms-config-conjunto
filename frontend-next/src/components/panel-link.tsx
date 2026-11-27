import type { ReactNode } from 'react';
import { openPanel } from '../app/panel/actions';
import type { PanelLocation } from '../lib/panel-location';

export function PanelLink({ location, children, className, current }: {
  location: PanelLocation; children: ReactNode; className?: string; current?: boolean;
}) {
  return <form action={openPanel.bind(null, location)} className="panel-link-form">
    <button type="submit" className={['panel-link', className].filter(Boolean).join(' ')}
      aria-current={current ? 'page' : undefined}>{children}</button>
  </form>;
}
