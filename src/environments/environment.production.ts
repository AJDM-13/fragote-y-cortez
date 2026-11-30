/**
 * Entorno de producción.
 * Reemplaza apiUrl y googleClientId por los valores reales del despliegue
 * (Render / Railway / Cloud Run / Firebase Hosting).
 */
export const environment = {
  production: true,
  apiUrl: 'https://api.tu-dominio.com/api/v1',
  googleClientId: '000000000000-xxxxxx.apps.googleusercontent.com',
  useMocks: false,
  timezone: 'America/Lima',
};
