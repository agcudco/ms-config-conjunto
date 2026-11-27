# Frontend Next.js

Proyecto independiente con App Router, TypeScript, Axios y los componentes Dialog y Toast de PrimeReact.

```powershell
npm ci
npm run dev
```

Abre `http://localhost:3000` e inicia sesión con una cuenta de `ms-users-nestjs`. En **Mis roles** hay un panel por cada rol asignado. Selecciona uno para abrir sus módulos y el menú lateral, cuya raíz lleva el nombre del rol. El Breadcrumb superior permite cambiar de rol, ver el perfil y cerrar sesión. Después de la siembra, **ADMIN** abre el módulo **Administración** y permite consultar las entidades del servicio.

El frontend también se levanta desde la raíz con `docker compose up -d --build --wait`. En una base nueva, ejecuta `docker compose run --rm users-seed` para cargar las cuentas y menús de prueba.

El proxy de Next.js apunta a `http://127.0.0.1:3001/api/v1`. Para cambiar el destino, define `USERS_API_URL` en `.env.local`. Los servicios se levantan desde la raíz siguiendo la [guía de Docker](../DOCKER.md).

Para generar la compilación de producción, usa `npm run build`. Para servirla, ejecuta `npm start`.
