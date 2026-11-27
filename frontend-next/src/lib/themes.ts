export const themes = [
  { id: 'teal-light', label: 'Verde claro' },
  { id: 'blue-light', label: 'Azul claro' },
  { id: 'indigo-light', label: 'Índigo claro' },
  { id: 'purple-light', label: 'Violeta claro' },
  { id: 'teal-dark', label: 'Verde oscuro' },
  { id: 'blue-dark', label: 'Azul oscuro' },
  { id: 'indigo-dark', label: 'Índigo oscuro' },
  { id: 'purple-dark', label: 'Violeta oscuro' },
] as const;

export type Theme = typeof themes[number]['id'];
export const themeCookie = 'isoj_theme';

export function resolveTheme(value: string | undefined): Theme {
  return themes.find(theme => theme.id === value)?.id ?? themes[0].id;
}
