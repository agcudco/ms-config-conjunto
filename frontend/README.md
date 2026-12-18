# Frontend Sakai - Gestión de Conjuntos

Frontend basado en la plantilla oficial Sakai React de PrimeReact.

## Flujo de acceso

1. El usuario inicia sesión mediante `ms-users-nestjs`.
2. Se obtiene el JWT y se guarda en una cookie HttpOnly.
3. La pantalla `/roles` consulta `menus/mis-roles`.
4. Al elegir un rol, Sakai carga en el sidebar sus módulos, menús y submenús.

## Variables Docker

- `USERS_API_URL=http://ms-users-nestjs:3001/api/v1`
- `CONJUNTO_API_URL=http://ms-config-conjunto:8080/api/v1`

## Arranque

```bash
docker compose up -d --build --wait
```

La aplicación se publica en `http://localhost:3000`.

## Administración

Inicia sesión y selecciona `ADMIN`. El módulo abre el dashboard `/admin` con los conteos de usuarios y el último acceso registrado del usuario actual.

Las opciones del menú se obtienen de `menus/mis-roles`:

- `/admin/usuarios`: crear, visualizar con avatar, editar y desactivar usuarios. El usuario se genera en el backend y la contraseña inicial es la cédula; permite asignar un rol inicial.
- `/admin/roles`: crear, consultar, editar y desactivar roles.
- `/admin/roles-usuario`: asignar y quitar roles de un usuario.
- `/admin/modulos`: crear, consultar, editar y desactivar módulos.
- `/admin/modulos-rol`: asignar y quitar módulos de un rol.
- `/admin/menus`: seleccionar módulo y administrar sus menús, padres, iconos, rutas, orden y estado.
- `/admin/restablecer-contrasena`: buscar por usuario o correo, seleccionar el usuario, ingresar y confirmar la nueva contraseña y confirmar la operación.

Las rutas verifican en servidor la sesión y el rol `ADMIN`. Las operaciones conservan además la validación de permisos del microservicio.
