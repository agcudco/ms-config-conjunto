import type { MenuItem } from './role-navigation';

export const panelCookie = 'isoj_panel';
export type PanelLocation = { role: string; section?: string; id?: string };

export function panelSectionUrl(role: string, section: string) {
  return `/roles/${encodeURIComponent(role)}?seccion=${section}`;
}

export function containsPanelSection(items: MenuItem[], url: string): boolean {
  return items.some(item => item.url === url || (item.items && containsPanelSection(item.items, url)));
}
