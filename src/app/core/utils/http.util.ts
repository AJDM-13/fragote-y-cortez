import { HttpErrorResponse } from '@angular/common/http';

/** Traduce errores HTTP/FastAPI a mensajes legibles para el supervisor. */
export function mensajeDeError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'No se pudo conectar con el servidor. Verifica tu conexión o que la API esté disponible.';
    }
    const detalle = error.error?.detail;
    if (typeof detalle === 'string') return detalle;
    if (Array.isArray(detalle)) {
      return detalle.map((d: { msg?: string }) => d.msg ?? 'Dato inválido').join(' · ');
    }
    if (error.status === 401) return 'Tu sesión expiró. Inicia sesión nuevamente.';
    if (error.status === 403) return 'No tienes permisos para realizar esta acción.';
    if (error.status === 404) return 'El registro solicitado no existe.';
    return `Error ${error.status}: ${error.statusText || 'fallo en la solicitud'}`;
  }

  if (error instanceof Error) return error.message;
  return 'Ocurrió un error inesperado. Intenta nuevamente.';
}
