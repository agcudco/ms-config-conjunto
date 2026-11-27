'use server';

import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { uuidPattern } from '../../lib/admin-resources';
import { conjuntoRole, isConjuntoSection } from '../../lib/conjunto-resources';
import { containsPanelSection, panelCookie, panelSectionUrl, type PanelLocation } from '../../lib/panel-location';
import { requireRoleNavigation } from '../../lib/session';

export async function openPanel(selection: PanelLocation) {
  const navigation = await requireRoleNavigation();
  if (!selection || typeof selection.role !== 'string') notFound();
  const role = navigation.find(entry => entry.rol === selection.role);
  if (!role) notFound();
  const { section, id } = selection;
  if (section !== undefined && (typeof section !== 'string'
    || (role.rol !== 'ADMIN' && (role.rol !== conjuntoRole || !isConjuntoSection(section)))
    || !containsPanelSection(role.items, panelSectionUrl(role.rol, section)))) notFound();
  if (id !== undefined && (typeof id !== 'string' || !uuidPattern.test(id) || !section)) notFound();

  (await cookies()).set(panelCookie, JSON.stringify({ role: role.rol, section, id }), {
    httpOnly: true, sameSite: 'strict', path: '/',
  });
  redirect('/panel');
}
