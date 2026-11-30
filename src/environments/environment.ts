/**
 * Entorno de desarrollo.
 *
 * useMocks = true  -> el dashboard funciona sin backend usando MockDeteccionService.
 * useMocks = false -> consume los endpoints reales de FastAPI definidos en el contrato 2.3.
 */
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000/api/v1',
  googleClientId: '000000000000-xxxxxx.apps.googleusercontent.com',
  useMocks: true,
  timezone: 'America/Lima',
};
