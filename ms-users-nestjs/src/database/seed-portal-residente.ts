import type { DataSource } from 'typeorm';
import * as argon2 from 'argon2';
import { Modulo } from '../modulos/entities/modulo.entity.js';
import { RoleModulo } from '../modulos/entities/role-modulo.entity.js';
import { Menu } from '../menus/entities/menu.entity.js';
import { Role } from '../roles/entities/role.entity.js';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../user-roles/entities/user-role.entity.js';
import { seedAdministracion } from './seed-administracion.js';
import { seedGestionConjunto } from './seed-gestion-conjunto.js';
import { seedFinanzas } from './seed-finanzas.js';

const profiles = [
  { id: 'de000000-0000-4000-8000-000000000001', username: 'demo.propietario', nombres: 'Daniel', apellidos: 'Propietario Demo', role: 'RESIDENTE' },
  { id: 'de000000-0000-4000-8000-000000000002', username: 'demo.copropietario', nombres: 'Carolina', apellidos: 'Copropietaria Demo', role: 'RESIDENTE' },
  { id: 'de000000-0000-4000-8000-000000000003', username: 'demo.arrendatario', nombres: 'Mateo', apellidos: 'Arrendatario Demo', role: 'RESIDENTE' },
  { id: 'de000000-0000-4000-8000-000000000004', username: 'demo.residente', nombres: 'Lucía', apellidos: 'Residente Demo', role: 'RESIDENTE' },
  { id: 'de000000-0000-4000-8000-000000000005', username: 'demo.gestor', nombres: 'Andrea', apellidos: 'Gestora Demo', role: 'GESTOR_CONJUNTO' },
  { id: 'de000000-0000-4000-8000-000000000006', username: 'demo.admin', nombres: 'Pablo', apellidos: 'Administrador Demo', role: 'ADMIN' },
] as const;

async function ensureRole(dataSource: DataSource, name: string) {
  const repo = dataSource.getRepository(Role);
  const existing = await repo.findOne({where:{rol:name},withDeleted:true});
  if (existing) {
    if (existing.fechaEliminacion || !existing.estado) throw new Error(`El rol ${name} está desactivado; actívelo explícitamente antes de continuar.`);
    return existing;
  }
  return repo.save(repo.create({rol:name,estado:true}));
}

export async function seedPortalResidente(dataSource: DataSource, roleId: string) {
  await dataSource.transaction(async manager => {
    const modulos = manager.getRepository(Modulo);
    await modulos.upsert({ codigo: 'PORTAL_RESIDENTE', nombre: 'Mi residencia', descripcion: 'Consulta privada de viviendas, ocupaciones, vehículos y anexos', estado: true, fechaEliminacion: null }, ['codigo']);
    const { id: moduloId } = await modulos.findOneByOrFail({ codigo:'PORTAL_RESIDENTE' });
    await manager.createQueryBuilder().insert().into(RoleModulo).values({roleId,moduloId}).orIgnore().execute();
    await manager.getRepository(Menu).upsert({id:'de000000-0000-4000-8000-000000000100',moduloId,padreId:null,label:'Mi residencia',icon:'pi pi-home',url:'/residente',orden:0,estado:true},['id']);
  });
}

// Only invoked explicitly in the demo environment; no existing passwords are reset.
export async function seedResidentesDemo(dataSource: DataSource) {
  const roles = new Map<string,Role>();
  for (const name of ['RESIDENTE','ADMIN','GESTOR_CONJUNTO']) roles.set(name,await ensureRole(dataSource,name));
  await seedPortalResidente(dataSource,roles.get('RESIDENTE')!.id);
  await seedAdministracion(dataSource,roles.get('ADMIN')!.id);
  await seedGestionConjunto(dataSource,roles.get('GESTOR_CONJUNTO')!.id);
  await seedFinanzas(dataSource,[roles.get('ADMIN')!.id,roles.get('GESTOR_CONJUNTO')!.id]);
  const password = process.env.DEMO_PASSWORD || 'DemoArupos2026!';
  const hash = await argon2.hash(password,{type:argon2.argon2id});
  await dataSource.transaction(async manager => {
    const repo=manager.getRepository(User);
    for (const [index,profile] of profiles.entries()) {
      const prefix=`17990000${index}`;
      const sum=[...prefix].reduce((acc,d,i)=>{const n=Number(d)*(i%2===0?2:1);return acc+(n>9?n-9:n);},0);
      const cedula=prefix+String((10-sum%10)%10);
      const email=`${profile.username}@example.test`;
      const telefono=`099990000${index}`;
      const existing=await repo.find({where:[{id:profile.id},{username:profile.username},{email},{cedula},{telefono}],withDeleted:true});
      if(existing.length && (existing.length!==1 || existing[0].id!==profile.id || existing[0].username!==profile.username || existing[0].email!==email || existing[0].fechaEliminacion || !existing[0].estado)) throw new Error(`Conflicto de identidad demo: ${profile.username}. No se modificaron usuarios existentes.`);
      if(!existing.length) await repo.save(repo.create({id:profile.id,username:profile.username,nombres:profile.nombres,apellidos:profile.apellidos,cedula,email,telefono,fechaNacimiento:'1990-01-01',passwordHash:hash,estado:true}));
      const roleId=roles.get(profile.role)!.id;
      await manager.getRepository(UserRole).upsert({userId:profile.id,roleId,estado:true},['userId','roleId']);
    }
  });
}
