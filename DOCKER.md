# Compilar y levantar los microservicios con Docker

Ejecuta los comandos desde la raíz del proyecto, donde está `docker-compose.yml`. Inicia Docker Desktop en modo de contenedores Linux y comprueba que esté disponible `docker compose version`.

## 1. Preparar el entorno

Si todavía no tienes `ms-users-nestjs/.env`, copia la plantilla y configura un `JWT_SECRET` propio de al menos 32 caracteres en el archivo nuevo.

```powershell
if (-not (Test-Path .\ms-users-nestjs\.env)) {
    Copy-Item .\ms-users-nestjs\example.env.dist .\ms-users-nestjs\.env
}
docker compose config --quiet
```

Compose carga el `.env` de usuarios al iniciar el contenedor y configura la conexión de ambos servicios a sus bases PostgreSQL.

## 2. Construir las imágenes

Compose usa el `Dockerfile` de cada microservicio y asigna las etiquetas que necesita para el arranque.

```powershell
docker compose build ms-users-nestjs ms-config-conjunto frontend-next
```

Para construir directamente con Docker, usa las mismas etiquetas del Compose de la raíz.

```powershell
docker build -t complexivo-isoj/ms-users-nestjs:local ./ms-users-nestjs
docker build -t complexivo-isoj-ms-config-conjunto:latest ./ms-config-conjunto
docker build -t complexivo-isoj-frontend-next:latest ./frontend-next
```

## 3. Levantar el Compose

Si ya construiste las imágenes, espera a que Docker confirme que el frontend, las APIs y sus bases están saludables.

```powershell
docker compose up -d --no-build --wait
docker compose ps
```

Para construir y levantar todo en un solo paso, usa `docker compose up -d --build --wait`.

Puedes comprobar los servicios en [Usuarios](http://localhost:3001/api/v1/health), [Swagger de Conjuntos](http://localhost:8080/swagger-ui/index.html) y el [frontend](http://localhost:3000). El [README](README.md) reúne los endpoints, los permisos y los cuerpos de ejemplo.

## 4. Cargar datos de prueba

Gestión de Conjuntos registra Los Arupos al iniciar. La siembra de usuarios reutiliza la imagen del servicio y se ejecuta bajo demanda. Puede actualizar las cuentas de ejemplo si ya existen.

```powershell
docker compose run --rm users-seed
```

Abre el frontend en [http://localhost:3000](http://localhost:3000). Inicia sesión con el administrador de prueba y selecciona **ADMIN** para entrar en **Administración**. La siembra configura los menús de usuarios, roles, módulos y sus relaciones. Puedes cambiar el puerto del frontend con `FRONTEND_HTTP_PORT`.

## 5. Consultar registros y detener los servicios

Consulta los registros con `docker compose logs --tail 100 ms-users-nestjs ms-config-conjunto frontend-next`. Ejecuta `docker compose down` para detener los contenedores y conservar los volúmenes de PostgreSQL.
