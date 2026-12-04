# KGM Portal de Tutores

Frontend independiente de React, Vite y TypeScript para que las cuentas de tutor consulten estudiantes vinculados.

## Desarrollo local

1. Asegúrate de tener el API y PostgreSQL disponibles en `http://localhost:3000`.
2. Copia `.env.example` a `.env` y revisa `VITE_API_URL`.
3. Instala dependencias y levanta Vite:

```powershell
npm ci
npm run dev
```

El portal queda en `http://localhost:5174`, también cuando se ejecuta directamente, para coexistir con `kgm-app` en `5173`.

El login usa `POST /auth/login`; las sesiones se restauran con `POST /auth/refresh` y se cierran con `POST /auth/logout`. El access token solo vive en memoria y el refresh token se transporta en una cookie HttpOnly. La lista y el detalle se consultan desde `GET /tutores/me/alumnos` y `GET /tutores/me/alumnos/:alumnoId`; el API valida que cada estudiante esté vinculado al tutor autenticado. La consulta de calificaciones usa `GET /tutores/me/alumnos/:alumnoId/calificaciones/opciones` y `GET /tutores/me/alumnos/:alumnoId/calificaciones?cicloId=<id>&numeroPeriodo=<numero>`.

## Vercel

Despliega este repositorio como un proyecto Vercel independiente, con `npm run build` y directorio de salida `dist`. Configura `VITE_API_URL` en cada ambiente de Vercel con el origen HTTPS del API. Esa variable es pública y nunca debe contener secretos.

Asigna un dominio propio bajo el mismo dominio registrado que el API y el portal administrativo, por ejemplo `familias.<dominio>`, `api.<dominio>` y `admin.<dominio>`. El dominio real y el origen del API deben agregarse de forma exacta a `CORS_ORIGINS` en el API. Al configurar los previews de Vercel, autoriza solo los orígenes de preview que realmente se usarán; evita comodines amplios.

El archivo `vercel.json` envía rutas de la SPA a `index.html`, para que abrir o recargar una ruta del cliente no provoque un 404 del hosting.

## Docker local

El servicio `app-tutores` se define en `docker-compose.yml` del repositorio `kgm-api` y monta este repositorio como volumen de desarrollo. Comparte el API y la base de datos existentes; no necesita una instancia adicional de NestJS ni PostgreSQL.

.