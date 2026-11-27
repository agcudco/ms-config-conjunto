export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export type Resource = 'roles' | 'usuarios' | 'modulos' | 'menus' | 'roles-usuario' | 'modulos-rol';
export type Option = { value: string; label: string };
type Field = {
  key: string;
  label: string;
  type?: 'text' | 'email' | 'date' | 'number' | 'select';
  required?: boolean;
  max?: number;
  min?: number;
  pattern?: string;
  createOnly?: boolean;
  editOnly?: boolean;
  nullable?: boolean;
};
export const resources: Record<Resource, { name: string; fields: Field[]; assignment?: boolean }> = {
  roles: { name: 'rol', fields: [
    { key: 'rol', label: 'Nombre del rol', required: true, min: 2, max: 50, pattern: '[A-Za-z0-9_]+' },
  ] },
  usuarios: { name: 'usuario', fields: [
    { key: 'cedula', label: 'Cédula', required: true, createOnly: true, pattern: '[0-9]{10}', max: 10 },
    { key: 'nombres', label: 'Nombres', required: true, min: 2, max: 100 },
    { key: 'apellidos', label: 'Apellidos', required: true, min: 2, max: 100 },
    { key: 'fechaNacimiento', label: 'Fecha de nacimiento', type: 'date', required: true },
    { key: 'username', label: 'Usuario', required: true, min: 2, max: 50, editOnly: true },
    { key: 'email', label: 'Correo electrónico', type: 'email', required: true, max: 150 },
    { key: 'telefono', label: 'Teléfono', required: true, pattern: '[0-9]{10}', max: 10 },
    { key: 'roleId', label: 'Rol inicial', type: 'select', createOnly: true },
  ] },
  modulos: { name: 'módulo', fields: [
    { key: 'codigo', label: 'Código', required: true, min: 2, max: 50, pattern: '[A-Za-z0-9_]+' },
    { key: 'nombre', label: 'Nombre', required: true, min: 2, max: 100 },
    { key: 'descripcion', label: 'Descripción', max: 255, nullable: true },
    { key: 'imagenUrl', label: 'URL o ruta de la imagen', max: 1000, nullable: true },
  ] },
  menus: { name: 'menú', fields: [
    { key: 'label', label: 'Etiqueta', required: true, max: 100 },
    { key: 'icon', label: 'Clase de icono', max: 100, nullable: true },
    { key: 'url', label: 'Ruta interna', max: 255, nullable: true },
    { key: 'padreId', label: 'Menú padre', type: 'select', nullable: true },
    { key: 'orden', label: 'Orden', type: 'number', min: 0, max: 2147483647, required: true },
  ] },
  'roles-usuario': { name: 'rol', assignment: true, fields: [
    { key: 'roleId', label: 'Rol', type: 'select', required: true },
  ] },
  'modulos-rol': { name: 'módulo', assignment: true, fields: [
    { key: 'moduloId', label: 'Módulo', type: 'select', required: true },
  ] },
};
