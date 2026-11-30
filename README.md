# VIGÍA QC — Frontend Web Dashboard

Dashboard Angular + TypeScript para el **Sistema Automatizado de Detección de Defectos en Producción** (Grupo 2 — IESTP Gilda Liliana Ballivián Rosado).

Implementa el entregable **3.3 Integrante 3: Frontend Web Dashboard (Angular + TypeScript)** del plan de trabajo: login con Google OAuth, panel de KPIs, gráficos estadísticos, tabla filtrable con paginación y modal de inspección visual con cambio de `estado_revision`.

---

## 1. Stack

| Componente | Tecnología |
| --- | --- |
| Framework | Angular 22 (NgModules, `standalone: false`) |
| Lenguaje | TypeScript |
| Gráficos | Chart.js 4 |
| Formularios | Reactive Forms |
| Estado | Signals + RxJS |
| Estilos | SCSS con sistema de diseño propio |
| Autenticación | Google Identity Services + JWT FastAPI |
| Build | Angular CLI / esbuild |

---

## 2. Arranque rápido

```bash
npm install
npm start
```

Abrir `http://localhost:4200`.

En la pantalla de login:

1. **Continuar con Google** → en modo demo simula la validación de un `id_token` de Google y crea la sesión.
2. **Explorar con usuario de demostración** → acceso directo sin OAuth.

> El modo demo está activo por defecto (`environment.useMocks = true`), por lo que **no necesitas backend ni el modelo YOLO** para navegar todo el dashboard.

### Scripts

| Comando | Descripción |
| --- | --- |
| `npm start` | Servidor de desarrollo en `http://localhost:4200` |
| `npm run build` | Build de producción en `dist/frontend-web` |
| `npm run watch` | Build incremental de desarrollo |
| `npm test` | Pruebas unitarias (Vitest) |
| `node scripts/generar-evidencia.mjs` | Regenera las evidencias SVG del modo demo |

---

## 3. Estructura del proyecto

```
src/
├── app/
│   ├── core/
│   │   ├── constants/catalogos.ts        # Tipos, severidades, estados, colores
│   │   ├── data/mock-detecciones.ts      # 172 detecciones simuladas deterministas
│   │   ├── guards/                       # authGuard y loginGuard
│   │   ├── interceptors/auth.interceptor.ts
│   │   ├── models/                       # Contrato Deteccion, Usuario, Resumen
│   │   ├── services/
│   │   │   ├── auth.service.ts           # Google OAuth + sesión JWT
│   │   │   ├── deteccion.service.ts      # Fachada mock ↔ HTTP real
│   │   │   ├── mock-deteccion.service.ts # MockDeteccionService (of/delay)
│   │   │   └── notificacion.service.ts   # Toasts
│   │   └── utils/                        # Fechas Lima, errores HTTP, Chart.js
│   ├── features/
│   │   ├── auth/login/                   # Pantalla de acceso
│   │   └── dashboard/
│   │       ├── shell/                    # Sidebar + topbar
│   │       ├── resumen/                  # KPIs, tendencia, dona, barras, alertas
│   │       ├── detecciones/              # Filtros + tabla + paginación + CSV
│   │       ├── deteccion-modal/          # Inspección visual y revisión
│   │       └── grafico/                  # Wrapper reutilizable de Chart.js
│   ├── shared/                           # Iconos, badges, KPI card, toasts, pipe
│   ├── app-routing.module.ts             # /login y /dashboard (lazy + guards)
│   └── app.module.ts
├── environments/
│   ├── environment.ts                    # Desarrollo (mocks ON)
│   └── environment.production.ts         # Producción (mocks OFF)
├── styles.scss                           # Design tokens y estilos globales
└── types/google.d.ts                     # Tipado de Google Identity Services
```

---

## 4. Modo mock vs. API real

Toda la interfaz consume una sola fachada, `DeteccionService`. Para conectar FastAPI no se modifica ningún componente:

```ts
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000/api/v1',
  googleClientId: '000000000000-xxxxxx.apps.googleusercontent.com',
  useMocks: true,   // ← false para consumir la API real
  timezone: 'America/Lima',
};
```

Con `useMocks: false` se consumen exactamente los endpoints del contrato 2.3:

| Método | Endpoint | Uso en el dashboard |
| --- | --- | --- |
| `GET` | `/detecciones?linea_id&tipo_defecto&severidad&estado_revision&fecha_inicio&fecha_fin&busqueda&page&limit` | Tabla filtrable y paginada |
| `GET` | `/detecciones/resumen?linea_id&fecha_inicio&fecha_fin` | KPIs del panel |
| `PATCH` | `/detecciones/{id}/estado` | Modal de revisión |
| `POST` | `/auth/google` | Login con `id_token` de Google |

El build de producción reemplaza automáticamente `environment.ts` por `environment.production.ts` (`fileReplacements` en `angular.json`).

---

## 5. Google OAuth

1. Crear credenciales OAuth 2.0 (tipo *Web application*) en Google Cloud Console.
2. Agregar `http://localhost:4200` y el dominio de despliegue en **Authorized JavaScript origins**.
3. Copiar el **Client ID** en `environment.googleClientId`.
4. El login carga Google Identity Services, renderiza el botón oficial y envía el `credential` (id_token) a `POST /api/v1/auth/google`.
5. FastAPI valida la firma, devuelve `access_token` + `user`; el interceptor adjunta `Authorization: Bearer <token>` a las llamadas posteriores.

Si el Client ID conserva el placeholder `000000000000-...`, el botón usa el flujo demo y decodifica un JWT de ejemplo para ejercitar el mismo camino de sesión.

---

## 6. Funcionalidades implementadas (3.3)

- **Rutas protegidas** `/login` y `/dashboard` con `authGuard`, `loginGuard` y lazy loading.
- **Interfaces TypeScript** que replican el esquema JSON canónico (`Deteccion`, `FiltrosDeteccion`, `ResumenDeteccion`).
- **`MockDeteccionService`** con 172 registros, filtros, paginación, resumen y actualización de estado mediante `of()` + `delay()`.
- **Panel de KPIs**: piezas inspeccionadas, defectos, tasa de defecto, eficiencia y alertas activas.
- **Gráficos Chart.js**: tendencia diaria, distribución por tipo (dona) y barras apiladas por línea/severidad.
- **Tabla filtrable** por texto, línea, tipo, severidad, estado y rango de fechas, con paginación y exportación CSV.
- **Modal de inspección** con imagen de evidencia, caja delimitadora, zoom, metadatos, cambio de `estado_revision` y observaciones (máx. 500).
- **Google OAuth** con captura de `id_token` y sesión persistida en `localStorage`.
- **Zona horaria**: timestamps UTC transformados a `America/Lima` con `DatePipe`.
- **Manejo de errores** con toasts, skeletons y estados vacíos.
- **Responsive** para escritorio, tablet y móvil.

---

## 7. Checklist de aceptación (3.3)

- [x] Proyecto Angular compilando sin errores TypeScript (`ng build`).
- [x] Login funcional capturando credenciales de Google OAuth (o flujo demo).
- [x] Dashboard visualizando datos simulados (KPIs, gráficas y tabla).
- [x] Modal de detalle desplegando la imagen de la falla y metadatos de la pieza.
- [x] Estructura preparada para cambiar `environment.apiUrl` y `useMocks` al backend real.

---

## 8. Integración (Día 5)

1. Desplegar FastAPI y confirmar CORS para `http://localhost:4200`.
2. En `environment.ts`, colocar `apiUrl` real y `useMocks: false`.
3. Configurar `googleClientId` y el origen autorizado.
4. Insertar detecciones de prueba con Postman y verificar KPIs, tabla y modal.
5. Validar el `PATCH` de estado y la visualización de la URL de evidencia del bucket.

---

## 9. Convenciones Git

Rama del integrante: `feat/frontend`.

```bash
git checkout -b feat/frontend develop
git add .
git commit -m "feat(frontend): implementar dashboard, tabla filtrable y modal de revision"
git push -u origin feat/frontend
```

Commits atómicos con Conventional Commits; Pull Request revisado por otro integrante antes de fusionar a `develop`.
