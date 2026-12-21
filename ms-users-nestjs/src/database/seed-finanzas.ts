import type { DataSource } from 'typeorm';
import { Menu } from '../menus/entities/menu.entity.js';
import { Modulo } from '../modulos/entities/modulo.entity.js';
import { RoleModulo } from '../modulos/entities/role-modulo.entity.js';

const groups = [
  {
    label: 'Presupuestos',
    icon: 'pi pi-calculator',
    items: [
      ['Rubros', 'rubros', 'pi pi-list'],
      ['Presupuestos', 'presupuestos', 'pi pi-file'],
    ],
  },
  {
    label: 'Expensas',
    icon: 'pi pi-calendar',
    items: [
      ['Expensas', 'expensas', 'pi pi-calendar'],
      ['Cuotas extraordinarias', 'cuotas-extraordinarias', 'pi pi-file-plus'],
      ['Alícuotas', 'alicuotas', 'pi pi-percentage'],
    ],
  },
  {
    label: 'Cobros y cartera',
    icon: 'pi pi-credit-card',
    items: [
      ['Comprobantes', 'comprobantes', 'pi pi-receipt'],
      ['Morosidad', 'morosidad', 'pi pi-clock'],
      ['Cuentas por vivienda', 'cuentas', 'pi pi-home'],
    ],
  },
  {
    label: 'Fondos y cierre',
    icon: 'pi pi-wallet',
    items: [
      ['Movimientos de fondos', 'fondos', 'pi pi-arrow-right-arrow-left'],
      ['Cierres mensuales', 'cierres', 'pi pi-lock'],
    ],
  },
];
const menuId = (n: number) =>
  'ed000000-0000-4000-8000-' + String(n).padStart(12, '0');

export async function seedFinanzas(dataSource: DataSource, roleIds: string[]) {
  await dataSource.transaction(async (manager) => {
    const modulos = manager.getRepository(Modulo);
    await modulos.upsert(
      {
        codigo: 'FINANZAS',
        nombre: 'Gestión financiera',
        descripcion: 'Presupuesto, expensas, cobros y cartera',
        estado: true,
        fechaEliminacion: null,
      },
      ['codigo'],
    );
    const { id: moduloId } = await modulos.findOneByOrFail({
      codigo: 'FINANZAS',
    });
    for (const roleId of roleIds)
      await manager
        .createQueryBuilder()
        .insert()
        .into(RoleModulo)
        .values({ roleId, moduloId })
        .orIgnore()
        .execute();
    const menus = manager.getRepository(Menu);
    await menus.upsert(
      {
        id: menuId(1),
        moduloId,
        padreId: null,
        label: 'Gestión financiera',
        icon: 'pi pi-wallet',
        url: null,
        orden: 0,
        estado: true,
      },
      ['id'],
    );
    await menus.upsert(
      groups.map((group, index) => ({
        id: menuId(index + 2),
        moduloId,
        padreId: menuId(1),
        label: group.label,
        icon: group.icon,
        url: null,
        orden: index,
        estado: true,
      })),
      ['id'],
    );
    await menus.upsert(
      groups.flatMap((group, index) =>
        group.items.map(([label, slug, icon], order) => ({
          id: menuId(10 + index * 10 + order),
          moduloId,
          padreId: menuId(index + 2),
          label,
          icon,
          url: '/finanzas/' + slug,
          orden: order,
          estado: true,
        })),
      ),
      ['id'],
    );
  });
}
