# Complexivo ISOJ

El [Docker Compose de la raíz](docker-compose.yml) levanta `ms-users-nestjs`, `ms-config-conjunto`, `frontend` y dos bases PostgreSQL. Los servicios se comunican por la red interna de Docker. Cada base dispone de un volumen persistente.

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
docker compose logs --tail 100 ms-users-nestjs ms-config-conjunto frontend
docker compose down
```

## Autenticación

Envía `POST /api/v1/auth/login` al servicio de usuarios con el cuerpo JSON de la sección [Ejemplos de solicitudes](#ejemplos-de-solicitudes). Usa el campo `accessToken` de la respuesta en la cabecera `Authorization: Bearer <accessToken>` para acceder a las rutas protegidas de ambos servicios. Puedes comprobar el token y los roles de la cuenta con `GET /api/v1/auth/me`.

## Usuarios y roles de prueba

Accede al [frontend](http://localhost:3000) con el usuario o correo de cualquiera de las cuentas siguientes. Las contraseñas son las iniciales definidas en los scripts de siembra.

- Cuentas base: `docker compose run --rm users-seed`.
- Cuentas de demostración del conjunto: `.\scripts\seed-demo.ps1` (desde PowerShell, en la raíz del proyecto).

| Usuario | Correo | Contraseña inicial | Rol(es) | Perfil de prueba |
| --- | --- | --- | --- | --- |
| `jperez` | `jperez@example.com` | `ClaveSegura2026!` | `ADMIN` | Administrador del sistema |
| `mgomez` | `mgomez@example.com` | `ClaveSegura2026!` | `CLIENTE` | Cliente |
| `cvega` | `cvega@example.com` | `ClaveSegura2026!` | `CLIENTE`, `OPERADOR` | Cliente y operador |
| `amendoza` | `amendoza@example.com` | `ClaveSegura2026!` | `OPERADOR` | Operador |
| `lcastro` | `lcastro@example.com` | `ClaveSegura2026!` | `CLIENTE` | Cliente |
| `demo.admin` | `demo.admin@example.test` | `DemoArupos2026!` | `ADMIN` | Administrador de demostración |
| `demo.gestor` | `demo.gestor@example.test` | `DemoArupos2026!` | `GESTOR_CONJUNTO` | Gestor de estructura y residentes |
| `demo.propietario` | `demo.propietario@example.test` | `DemoArupos2026!` | `RESIDENTE` | Propietario: A-01, A-02 (50 %) y A-03 |
| `demo.copropietario` | `demo.copropietario@example.test` | `DemoArupos2026!` | `RESIDENTE` | Copropietario y mandatario: A-02 (50 %) |
| `demo.arrendatario` | `demo.arrendatario@example.test` | `DemoArupos2026!` | `RESIDENTE` | Arrendatario: A-03 |
| `demo.residente` | `demo.residente@example.test` | `DemoArupos2026!` | `RESIDENTE` | Residente: B-01 y BL-A-101 |

**Uso exclusivo en desarrollo.** Para las cuentas `demo.*`, la variable `DEMO_PASSWORD` permite cambiar la contraseña antes de la primera siembra. Volver a sembrar estas cuentas no restablece sus contraseñas existentes. No utilizar estas credenciales en producción.

### Roles y permisos

| Rol | Permisos |
| --- | --- |
| `ADMIN` | Administra usuarios, roles, módulos y sus asignaciones, así como los recursos de Gestión de Conjuntos. |
| `OPERADOR` | Consulta usuarios, roles, módulos y sus asignaciones. |
| `CLIENTE` | Accede a su perfil y a los módulos asignados a su rol. |
| `GESTOR_CONJUNTO` | Administra la estructura del conjunto, viviendas, titulares, ocupantes, vehículos y anexos, sin administrar usuarios ni roles. |
| `RESIDENTE` | Consulta su perfil y la información de sus viviendas con titularidad u ocupación vigente, incluidos vehículos propios y anexos asignados. |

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

## SGC-HU-02 | Copropietarios y viviendas

Interfaz: `/conjunto/residentes` (roles `ADMIN` y `GESTOR_CONJUNTO`), accesible también desde cada unidad del plano. Usa usuarios existentes del servicio NestJS, mediante `GET /api/v1/users/directorio-residentes` (paginado) y `GET /api/v1/users/directorio-residentes/{id}` (validación de usuario activo).

API de negocio (`/api/v1/residentes/unidades/{unidadId}`):

- `GET` consulta el historial de propietarios, ocupaciones, anexos, vehículos y visitas.
- `POST /titulares` registra la titularidad inicial o completa su porcentaje hasta 100 %; `PUT /titulares/{id}/mandatario` designa al representante.
- `POST /transferencias` reemplaza la titularidad vigente en una transacción, conserva el historial y verifica la solvencia.
- `POST /ocupaciones`, `/vehiculos`, `/anexos`, `/visitas` registran las relaciones; `POST /{recurso}/{id}/cierre` las desactiva con motivo. Las ocupaciones vencidas y sus vehículos se cierran automáticamente al ejecutar la tarea horaria.
- Los endpoints antiguos `/titularidades`, `/ocupaciones` y `/asignaciones-anexos` mantienen las consultas; las mutaciones se realizan por el nuevo servicio de negocio, para no eludir controles ni perder historial.

### Dependencia financiera

La solvencia se verifica contra la cartera local de SGC-HU-04, dentro de la transacción de la unidad. Se bloquean el alta de arriendo, cierre de ocupación y transferencia si no existe una expensa ordinaria del mes actual o hay saldo pendiente. No se presume saldo cero. La configuración antigua FINANZAS_SOLVENCIA_URL, si se utiliza, agrega una consulta externa a la validación local.
Los contratos se registran por referencia y fechas, sin almacenamiento documental. La consulta de usuarios reutiliza las identidades existentes y los roles actuales de administración; el aislamiento por conjunto continúa siendo una dependencia transversal de HU-13. La cartera se consulta desde HU-04.

Pruebas de negocio: `mvn -o -Dtest=ResidenciaServiceTest test` en `ms-config-conjunto`.

## Portal del residente y datos de prueba

El rol `RESIDENTE` sirve para propietarios, copropietarios y ocupantes (incluidos arrendatarios). La pantalla `/residente` muestra exclusivamente las unidades con titularidad u ocupación vigente del UUID autenticado, su porcentaje, mandatario, contrato, responsabilidad de expensas, vehículos propios y anexos de la vivienda. No se exponen los datos personales de otros copropietarios ni de visitantes. El rol no autoriza las API administrativas. Al registrar una nueva titularidad u ocupación mediante HU-02, se concede únicamente el rol de consulta `RESIDENTE`; el usuario vuelve a iniciar sesión para actualizar sus roles. La eliminación de una relación deja al perfil sin acceso a esa vivienda, aunque conserve su rol.

Para inicializar el módulo y sus menús sin crear cuentas de prueba: `docker compose run --rm users-seed node dist/database/seed.js --portal-residente`.

### Demostración aislada

Ejecutar desde la raíz `./scripts/seed-demo.ps1` (o `-SkipBuild` si la versión actualizada ya está levantada). La siembra crea un conjunto ficticio `DEMO-ARUPOS` separado de Los Arupos, con diez unidades, etapas, manzanas, edificios, pisos, anexos, áreas comunes y relaciones actuales e históricas. No reinicia contraseñas existentes ni sobreescribe viviendas. Consulta las seis cuentas demo y sus credenciales en [Usuarios y roles de prueba](#usuarios-y-roles-de-prueba).

Los contratos del conjunto demo son fixtures para probar la visualización, no verificaciones reales de solvencia. El mismo script de siembra incorpora presupuesto, expensas, pagos, cartera y acuerdos de demostración. Las restantes historias no implementadas no tienen datos ficticios.

## Gestión financiera (SGC-HU-03 y SGC-HU-04)

El menú lateral organiza las opciones financieras en cuatro grupos

- **Presupuestos** — Rubros y presupuestos.
- **Expensas** — Expensas, cuotas extraordinarias y alícuotas.
- **Cobros y cartera** — Comprobantes, morosidad y cuentas por vivienda.
- **Fondos y cierre** — Movimientos de fondos y cierres mensuales.

Cada opción abre una pantalla con un único DataTable, búsqueda y paginación. Los registros se crean o revisan mediante diálogos. El estado de cuenta dispone de un menú contextual para obligaciones, pagos, acuerdos y documentos según el rol.

Para reconstruir las imágenes sin caché y conservar los datos existentes

```powershell
docker compose down
docker compose build --no-cache
docker compose up -d --wait
docker compose ps
```

En instalaciones existentes, actualiza el menú financiero después de reconstruir la imagen de usuarios

```powershell
docker compose run --rm users-seed node dist/database/seed.js --finanzas
```

Módulo disponible en [Gestión financiera](http://localhost:3000/finanzas) para ADMIN y GESTOR_CONJUNTO. El portal RESIDENTE muestra su estado de cuenta debajo de la vivienda seleccionada, con avisos de vencimiento, carga de comprobantes y recibos. El backend está separado en el paquete `finanzas` de ms-config-conjunto; utiliza la misma base de datos y bloqueo de la unidad que las transferencias y ocupaciones para verificar solvencia sin duplicar datos.

### Activación

```powershell
docker compose up -d --build --wait
docker compose run --rm users-seed node dist/database/seed.js --finanzas
```

Para cargar los datos ficticios en el conjunto DEMO-ARUPOS:

```powershell
.\scripts\seed-demo.ps1 -SkipBuild
```

La siembra añade rubros, un presupuesto anual, un período anterior cerrado, el período actual, expensas, una cuota extraordinaria, pago parcial, anticipo, un acuerdo de pago y un comprobante pendiente. La siembra no modifica conjuntos reales ni sobreescribe presupuestos del conjunto demo ya existente.

### Reglas y alcance

- Un presupuesto aprobado por año con partidas de egreso, acta, porcentaje de reserva, día de vencimiento y mora porcentual única configurable (no se presume una tasa reglamentaria). Se distribuye el presupuesto anual en doce meses sin pérdida de centavos, por alícuotas positivas que sumen 100 %. La modificación de alícuotas no recalcula obligaciones históricas.
- La generación de expensas es idempotente y se ejecuta manualmente o diariamente a las 01:15 de Ecuador si el presupuesto habilita la generación automática. El primer período se elige explícitamente; para continuar, debe cerrar el anterior. Cuotas extraordinarias necesitan acta y período abierto.
- Pagos parciales/totales y anticipados se aplican a obligaciones por orden de vencimiento; excedentes quedan como saldo a favor. Los residentes envían transferencias con comprobante PDF, PNG o JPEG de máximo 2 MB. La administración valida o rechaza, con motivo; los pagos pendientes no disminuyen saldos. Los recibos numerados se generan por conjunto, y los certificados solo si la expensa actual existe y no hay obligaciones.
- Acuerdos mensuales con cronograma y seguimiento de cumplimiento. No suspenden el cálculo configurable de mora ni garantizan solvencia; las restricciones de asamblea/áreas comunes se integrarán con esos módulos.
- El cierre registra ingresos aplicados a obligaciones durante el mes y separa los fondos de reserva y común, con retiros respaldados por acta. No representa un cierre contable definitivo: HU-05 (egresos, proveedores, firmas y autorización multinivel) todavía no está implementado. Anticipos sin aplicar no se contabilizan como fondos.
- Notificaciones de vencimiento dentro del estado de cuenta; no se envía correo o WhatsApp. Los PDF son documentos internos, sin firma electrónica. Los comprobantes se descargan como adjuntos; no se incluyen escáner antimalware ni integración con bancos.
- Las transacciones usan bloqueo del conjunto y de la unidad; el residente accede solo a unidades con titularidad u ocupación vigente, y a comprobantes que él mismo cargó. Se preserva el historial de obligaciones y pagos. Los gestores conservan el acceso global existente hasta completar la segregación de conjuntos de HU-13.
- La anulación de pagos aprobados exige un flujo de reversión contable que no está incluido en esta versión. No se eliminan ni editan recibos aprobados.

### API (prefijo /api/v1/finanzas)

| Método | Ruta | Alcance |
| --- | --- | --- |
| GET | /conjuntos/{id} | Resumen administrativo |
| POST | /conjuntos/{id}/rubros | Catálogo |
| POST | /conjuntos/{id}/presupuestos | Presupuesto aprobado y partidas |
| PUT | /conjuntos/{id}/alicuotas | Asignar distribución completa |
| GET | /conjuntos/{id}/simulacion/{mes} | Simular expensas |
| POST | /conjuntos/{id}/periodos/{mes} | Generar expensas |
| POST | /conjuntos/{id}/periodos/{mes}/cierre | Cierre |
| POST | /conjuntos/{id}/extraordinarias | Cuota extraordinaria |
| POST | /conjuntos/{id}/fondos/retiros | Retiro con acta |
| GET | /conjuntos/{id}/morosidad | Reporte |
| GET | /unidades/{id}/cuenta | Estado de cuenta |
| POST | /unidades/{id}/pagos | Pago o solicitud de validación |
| POST | /pagos/{id}/revision | Validar/rechazar |
| GET | /pagos/{id}/comprobante | Descargar comprobante |
| GET | /pagos/{id}/recibo | Recibo PDF |
| POST | /unidades/{id}/acuerdos | Acuerdo de pago |
| GET | /unidades/{id}/certificado | Certificado PDF |
| GET | /unidades/{id}/solvencia | Validación administrativa |

El UUID de identidad se obtiene del token validado por seguridad y no del cuerpo enviado por el cliente. Fecha y período se calculan en America/Guayaquil.

## Documentos de viviendas

En Mi residencia y en la consulta administrativa de cartera se pueden cargar, previsualizar, descargar, renombrar y retirar documentos. Se admiten PDF, PNG, JPEG y WebP de hasta 5 MB. Los documentos cargados por administración se comparten con los residentes vigentes de la vivienda. Los cargados por residentes son visibles para su autor y administración. Los cambios conservan el registro y el retiro es lógico. La vista previa de comprobantes financieros está disponible en el historial de pagos.

Las rutas bajo /api/v1/documentos permiten listar y cargar por unidad, consultar el archivo, editar metadatos y retirar documentos. La autorización verifica la relación vigente con la vivienda. Los archivos se guardan en PostgreSQL. La validación comprueba tamaño y cabecera del formato. No se incluye análisis antimalware.
