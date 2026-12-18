import type { DataSource } from 'typeorm';
import { Menu } from '../menus/entities/menu.entity.js';
import { Modulo } from '../modulos/entities/modulo.entity.js';
import { RoleModulo } from '../modulos/entities/role-modulo.entity.js';

const sections = [
  ['Actualizar información del conjunto', 'pi pi-pencil', 'actualizar-conjunto'],
  ['Gestión de etapas', 'pi pi-list', 'gestion-etapas'],
  ['Gestión de manzanas', 'pi pi-map', 'gestion-manzanas'],
  ['Gestión de viviendas', 'pi pi-home', 'gestion-viviendas'],
  ['Gestión de bloques y torres', 'pi pi-building', 'gestion-bloques-torres'],
  ['Inactivos', 'pi pi-ban', 'inactivos'],
  ['Pisos y niveles', 'pi pi-bars', 'gestion-pisos'],
  ['Áreas comunes', 'pi pi-sun', 'gestion-areas'],
  ['Parqueaderos y bodegas', 'pi pi-car', 'gestion-anexos'],
] as const;

export async function seedGestionConjunto(dataSource: DataSource, roleId: string) {
  await dataSource.transaction(async manager => {
    const modulos = manager.getRepository(Modulo);
    await modulos.upsert({
      codigo: 'GESTION_CONJUNTO', nombre: 'Gestión de Conjunto',
      descripcion: 'Administración de la estructura del conjunto residencial',
      estado: true, fechaEliminacion: null,
    }, ['codigo']);

    const { id: moduloId } = await modulos.findOneByOrFail({ codigo: 'GESTION_CONJUNTO' });
    await manager.createQueryBuilder().insert().into(RoleModulo).values({ roleId, moduloId }).orIgnore().execute();

    const menus = manager.getRepository(Menu);
    const padreId = 'b48a215f-15d8-45ad-a995-000000000001';
    await menus.upsert({
      id: padreId, moduloId, padreId: null, label: 'Gestión de Conjunto',
      icon: 'pi pi-sitemap', url: null, orden: 0, estado: true,
    }, ['id']);
    await menus.upsert(sections.map(([label, icon, section], index) => ({
      id: 'b48a215f-15d8-45ad-a995-' + String(index + 2).padStart(12, '0'),
      moduloId, padreId, label, icon, url: '/roles/GESTOR_CONJUNTO?seccion=' + section,
      orden: index, estado: true,
    })), ['id']);
  });
}
