# Complexivo ISOJ

El [Docker Compose de la raíz](docker-compose.yml) levanta `ms-users-nestjs`, `ms-config-conjunto` y `frontend-next`. Gestión de Conjuntos y el frontend se conectan a usuarios por la red interna de Docker. Cada API usa su propia base PostgreSQL con un volumen persistente.

## Levantar los servicios

Consulta la [guía de compilación y arranque con Docker](DOCKER.md) para construir las imágenes por separado o con Compose.

1. Inicia Docker Desktop con contenedores Linux. Desde PowerShell, ubícate en la raíz que contiene `docker-compose.yml`.
2. Comprueba que exista `ms-users-nestjs/.env`. Si falta, copia la plantilla y configura un `JWT_SECRET` propio de al menos 32 caracteres.

   ```powershell
   if (-not (Test-Path .\ms-users-nestjs\.env)) {
       Copy-Item .\ms-users-nestjs\example.env.dist .\ms-users-nestjs\.env
   }
   ```

3. Valida la configuración y espera a que el frontend, las dos APIs y sus bases estén saludables.

   ```powershell
   docker compose config --quiet
   docker compose up -d --build --wait
   docker compose ps
   ```

4. Para cargar los usuarios, roles y asignaciones de ejemplo, junto con el módulo **Administración** y sus menús, ejecuta la siembra bajo demanda. Si vuelves a ejecutarla, el script puede actualizar las cuentas de ejemplo existentes.

   ```powershell
   docker compose run --rm users-seed
   ```

5. Abre el [frontend](http://localhost:3000), inicia sesión con `jperez` y selecciona **ADMIN**. En **Administración** puedes abrir el menú raíz **ADMIN** y consultar usuarios, roles, módulos y sus relaciones.

Gestión de Conjuntos crea Los Arupos en su primer arranque. El Compose raíz usa un volumen independiente del Compose dentro de `ms-config-conjunto`. Si ya usaste el Compose independiente, detén su API para liberar el puerto 8080 o define `CONJUNTO_HTTP_PORT` en el entorno.

| Microservicio | URL base | Salud | Swagger |
| --- | --- | --- | --- |
| Usuarios | `http://localhost:3001/api/v1` | [GET /api/v1/health](http://localhost:3001/api/v1/health) | [Usuarios](http://localhost:3001/docs), disponible en desarrollo |
| Gestión de Conjuntos | `http://localhost:8080/api/v1` | [Inicio](http://localhost:8080/) | [Conjuntos](http://localhost:8080/swagger-ui/index.html) |

Para consultar los registros de las APIs o detener los contenedores conservando sus datos, usa el comando correspondiente.

```powershell
docker compose logs --tail 100 ms-users-nestjs ms-config-conjunto frontend-next
docker compose down
```

## Autenticación

Envía `POST /api/v1/auth/login` al servicio de usuarios con el cuerpo JSON de la sección [Ejemplos de solicitudes](#ejemplos-de-solicitudes). Usa el campo `accessToken` de la respuesta en la cabecera `Authorization: Bearer <accessToken>` para acceder a las rutas protegidas de ambos servicios. Puedes comprobar el token y los roles de la cuenta con `GET /api/v1/auth/me`.

## Usuarios y roles de prueba

`docker compose run --rm users-seed` carga estas cuentas. Puedes usar el nombre de usuario o el correo como `identifier`. Consulta la contraseña de prueba en el [script de siembra](ms-users-nestjs/src/database/seed.ts).

| Usuario | Correo | Roles asignados |
| --- | --- | --- |
| `jperez` | `jperez@example.com` | `ADMIN` |
| `mgomez` | `mgomez@example.com` | `CLIENTE` |
| `cvega` | `cvega@example.com` | `CLIENTE`, `OPERADOR` |
| `amendoza` | `amendoza@example.com` | `OPERADOR` |
| `lcastro` | `lcastro@example.com` | `CLIENTE` |

| Rol | Permisos |
| --- | --- |
| `ADMIN` | Administra usuarios, roles, módulos y sus asignaciones. También administra los recursos de Gestión de Conjuntos. |
| `OPERADOR` | Consulta usuarios, roles, módulos y sus asignaciones. |
| `CLIENTE` | Accede a su perfil y a los módulos asignados a su rol. |

## Acceso a Gestión de conjuntos

El rol `GESTOR_CONJUNTO` permite consultar, crear, editar y eliminar registros de conjuntos, etapas, manzanas, bloques, pisos, unidades, áreas comunes, anexos y sus relaciones con titulares y ocupantes. `ADMIN` también tiene acceso a estas operaciones. `GESTOR_CONJUNTO` no concede permisos para administrar usuarios o roles.

La siembra de usuarios registra `GESTOR_CONJUNTO`. En una instalación existente también puedes crearlo desde **Administración → Roles** y asignarlo a la cuenta correspondiente desde **Administración → Usuarios**.

Para actualizar únicamente el módulo y sus menús en una instalación existente, ejecuta desde la raíz:

```powershell
docker compose build ms-users-nestjs
docker compose run --rm users-seed node dist/database/seed.js --gestion-conjunto
```

Con el rol asignado, entra al frontend, elige **GESTOR_CONJUNTO** y abre **Gestión de Conjunto** en el menú lateral.

- **Gestión de viviendas** lista las casas de la manzana seleccionada.
- **Inactivos** permite consultar los registros desactivados por tipo. En el plano aparecen en rojo y quedan fuera de los listados habituales.
- **Gestión de bloques y torres** muestra un TreeTable por manzana. Expande un edificio para consultar sus pisos o niveles y expande un piso para gestionar sus unidades inmobiliarias. Las unidades vinculadas directamente al edificio aparecen bajo ese edificio.

El Compose raíz conecta `ms-config-conjunto` con `/api/v1/auth/me` por la red interna de Docker. Si usas el Compose independiente de conjuntos, puedes configurar `USERS_AUTH_ME_URL` en su `.env`.

Inicia sesión en usuarios y pega el `accessToken` en **Authorize** de [Swagger de conjuntos](http://127.0.0.1:8080/swagger-ui/index.html). Las rutas `/api/v1/**` devuelven `401` si el token falta o ya no es válido, `403` si la cuenta carece del rol y `503` si el servicio de usuarios no puede validar la sesión.

## Endpoints de usuarios

| Método | Ruta | Operación | Acceso |
| --- | --- | --- | --- |
| GET | `/api/v1/health` | Consultar el estado del servicio | Público |
| POST | `/api/v1/auth/login` | Iniciar sesión y obtener el token | Público |
| GET | `/api/v1/auth/me` | Consultar identidad, roles y último inicio de sesión | JWT |
| POST | `/api/v1/auth/logout` | Cerrar sesión | JWT |
| GET | `/api/v1/users` | Listar usuarios | `ADMIN`, `OPERADOR` |
| GET | `/api/v1/users/dashboard` | Consultar totales de usuarios por estado y los cinco registros recientes | `ADMIN` |
| POST | `/api/v1/users` | Crear un usuario | `ADMIN` |
| GET | `/api/v1/users/me` | Consultar el perfil propio y la foto | JWT |
| PATCH | `/api/v1/users/me` | Actualizar el perfil propio | JWT |
| GET | `/api/v1/users/cedula/{cedula}` | Buscar un usuario por cédula | `ADMIN`, `OPERADOR` |
| GET | `/api/v1/users/{id}` | Consultar un usuario por ID | `ADMIN`, `OPERADOR` |
| PATCH | `/api/v1/users/{id}` | Actualizar un usuario | `ADMIN` |
| PATCH | `/api/v1/users/{id}/password` | Restablecer la contraseña y revocar las sesiones del usuario | `ADMIN` |
| DELETE | `/api/v1/users/{id}` | Eliminar un usuario | `ADMIN` |
| GET | `/api/v1/roles` | Listar roles | `ADMIN`, `OPERADOR` |
| POST | `/api/v1/roles` | Crear un rol | `ADMIN` |
| GET | `/api/v1/roles/{id}` | Consultar un rol por ID | `ADMIN`, `OPERADOR` |
| PATCH | `/api/v1/roles/{id}` | Actualizar un rol | `ADMIN` |
| DELETE | `/api/v1/roles/{id}` | Eliminar un rol | `ADMIN` |
| GET | `/api/v1/user-roles/user/{userId}` | Listar los roles de un usuario | `ADMIN`, `OPERADOR` |
| POST | `/api/v1/user-roles` | Asignar un rol con `userId` y `roleId` en el cuerpo | `ADMIN` |
| DELETE | `/api/v1/user-roles/{userId}/{roleId}` | Retirar una asignación | `ADMIN` |
| GET | `/api/v1/modulos` | Listar módulos | `ADMIN`, `OPERADOR` |
| POST | `/api/v1/modulos` | Crear un módulo | `ADMIN` |
| GET | `/api/v1/modulos/{id}` | Consultar un módulo | `ADMIN`, `OPERADOR` |
| PATCH | `/api/v1/modulos/{id}` | Actualizar un módulo | `ADMIN` |
| DELETE | `/api/v1/modulos/{id}` | Eliminar un módulo | `ADMIN` |
| GET | `/api/v1/roles/{roleId}/modulos` | Listar los módulos asignados al rol | `ADMIN`, `OPERADOR` |
| POST | `/api/v1/roles/{roleId}/modulos` | Asignar un módulo al rol | `ADMIN` |
| DELETE | `/api/v1/roles/{roleId}/modulos/{moduloId}` | Retirar el módulo del rol | `ADMIN` |
| GET | `/api/v1/modulos/{moduloId}/menus` | Listar los menús de un módulo | `ADMIN`, `OPERADOR` |
| POST | `/api/v1/modulos/{moduloId}/menus` | Crear un menú raíz o hijo | `ADMIN` |
| GET | `/api/v1/modulos/{moduloId}/menus/{id}` | Consultar un menú | `ADMIN`, `OPERADOR` |
| PATCH | `/api/v1/modulos/{moduloId}/menus/{id}` | Editar o mover un menú | `ADMIN` |
| DELETE | `/api/v1/modulos/{moduloId}/menus/{id}` | Eliminar un menú sin hijos | `ADMIN` |
| GET | `/api/v1/menus/mis-roles` | Obtener imágenes y árboles de menú de los roles propios | JWT |

Los listados de usuarios, roles y módulos aceptan `?page=1&limit=20` y devuelven `data` y `meta`. El máximo es 100 registros por página.

## Ejemplos de solicitudes

Envía los cuerpos JSON con `Content-Type: application/json`. Para las rutas protegidas, agrega `Authorization: Bearer <accessToken>`. Los identificadores entre llaves representan UUID que debes tomar de las respuestas de creación o de los listados. Lo mismo aplica a los UUID de ejemplo incluidos en los cuerpos de asignación.

### Usuarios y autenticación

**`POST /api/v1/auth/login`**

```json
{
  "identifier": "jperez",
  "password": "<contraseña del usuario>"
}
```

**`POST /api/v1/users`**

```json
{
  "cedula": "1700000018",
  "nombres": "Daniela",
  "apellidos": "Andrade",
  "fechaNacimiento": "1995-04-20",
  "email": "dandrade@example.com",
  "telefono": "0991000010",
  "estado": true
}
```

**`PATCH /api/v1/users/{id}`**

```json
{
  "email": "daniela.andrade@example.com",
  "telefono": "0991000011"
}
```

En `POST /api/v1/users` puedes incluir `roleId` con el UUID de un rol activo. La creación y la asignación se guardan en la misma transacción.

Al registrar un usuario, envía la cédula como texto de 10 dígitos. El servicio usa ese valor como contraseña inicial y genera `username` con las iniciales de los dos primeros nombres, el primer apellido y la inicial del segundo apellido. Si la combinación existe, añade el primer sufijo disponible, como `agcudcop1`. Usa el `username` devuelto para iniciar sesión.

**`PATCH /api/v1/users/{id}/password`**

```json
{
  "password": "<nueva contraseña>",
  "confirmPassword": "<nueva contraseña>"
}
```

Ambos campos deben coincidir y tener entre 12 y 128 caracteres.

**`PATCH /api/v1/users/me`**

```json
{
  "nombres": "Daniela",
  "telefono": "0991000011",
  "avatar": null
}
```

El perfil se identifica con el JWT de la cuenta. Para actualizar la foto, el frontend envía un URI `data:image/jpeg;base64,...` de hasta 65 536 caracteres. Usa `null` para quitarla u omite el campo para conservarla.

**`POST /api/v1/roles`**

```json
{
  "rol": "AUDITOR",
  "estado": true
}
```

**`PATCH /api/v1/roles/{id}`**

```json
{
  "estado": false
}
```

**`POST /api/v1/user-roles`**

```json
{
  "userId": "11111111-1111-4111-8111-111111111111",
  "roleId": "22222222-2222-4222-8222-222222222222"
}
```

Las siguientes solicitudes se envían **sin cuerpo**. La cédula va en la ruta y la paginación va en la cadena de consulta.

| Método | Solicitud de ejemplo |
| --- | --- |
| GET | `/api/v1/health` |
| GET | `/api/v1/auth/me` |
| POST | `/api/v1/auth/logout` |
| GET | `/api/v1/users?page=1&limit=20` |
| GET | `/api/v1/users/me` |
| GET | `/api/v1/users/cedula/1712345675` |
| GET | `/api/v1/users/{userId}` |
| DELETE | `/api/v1/users/{userId}` |
| GET | `/api/v1/roles?page=1&limit=20` |
| GET | `/api/v1/roles/{roleId}` |
| DELETE | `/api/v1/roles/{roleId}` |
| GET | `/api/v1/user-roles/user/{userId}` |
| DELETE | `/api/v1/user-roles/{userId}/{roleId}` |
| GET | `/api/v1/modulos?page=1&limit=20` |
| GET | `/api/v1/modulos/{moduloId}` |
| DELETE | `/api/v1/modulos/{moduloId}` |
| GET | `/api/v1/roles/{roleId}/modulos` |
| DELETE | `/api/v1/roles/{roleId}/modulos/{moduloId}` |

### Módulos y asignaciones a roles

**`POST /api/v1/modulos`**

```json
{
  "codigo": "INVENTARIO",
  "nombre": "Inventario",
  "descripcion": "Gestión de existencias",
  "imagenUrl": "/imagenes/inventario.png",
  "estado": true
}
```

**`PATCH /api/v1/modulos/{moduloId}`**

```json
{
  "nombre": "Control de inventario"
}
```

**`POST /api/v1/roles/{roleId}/modulos`**

```json
{
  "moduloId": "55555555-5555-4555-8555-555555555555"
}
```

### Menús para el rol seleccionado

Puedes guardar en `imagenUrl` una URL HTTPS o una ruta a una imagen en `frontend-next/public`. Si el rol tiene varios módulos activos con imagen, la tarjeta usa la del primero por código de módulo. Pulsa la imagen o el nombre para abrir el rol.

**`POST /api/v1/modulos/{moduloId}/menus`** para crear un menú raíz.

```json
{
  "label": "New",
  "icon": "pi pi-fw pi-plus",
  "orden": 0
}
```

Usa el mismo endpoint para crear un hijo. Sustituye `padreId` por el ID del menú que acabas de crear.

```json
{
  "label": "Bookmark",
  "icon": "pi pi-fw pi-bookmark",
  "padreId": "66666666-6666-4666-8666-666666666666",
  "orden": 0
}
```

**`PATCH /api/v1/modulos/{moduloId}/menus/{id}`** para editar un menú. `padreId: null` lo convierte en un menú raíz. Si incluyes `url`, usa una ruta interna existente del frontend.

```json
{
  "label": "Marcadores",
  "url": "/roles",
  "orden": 1
}
```

Los `GET` y `DELETE` de menús se envían sin cuerpo. La API rechaza ciclos y padres de otro módulo. `GET /api/v1/menus/mis-roles` devuelve `items` anidados para los módulos y menús activos asignados a los roles del usuario autenticado.
