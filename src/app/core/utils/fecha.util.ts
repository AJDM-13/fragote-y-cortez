import { environment } from '../../../environments/environment';

const formateadorLima = new Intl.DateTimeFormat('en-CA', {
  timeZone: environment.timezone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Devuelve la fecha (YYYY-MM-DD) en la zona horaria America/Lima. */
export function fechaEnLima(fecha: Date | string): string {
  const valor = typeof fecha === 'string' ? new Date(fecha) : fecha;
  return formateadorLima.format(valor);
}

/** Rango inclusivo de los últimos N días, expresado en fechas de Lima. */
export function rangoUltimosDias(dias: number): { inicio: string; fin: string } {
  const fin = new Date();
  const inicio = new Date(fin.getTime() - (dias - 1) * 86_400_000);
  return { inicio: fechaEnLima(inicio), fin: fechaEnLima(fin) };
}

/** Cantidad de días calendario entre dos fechas YYYY-MM-DD (inclusive). */
export function diasEntre(inicio: string, fin: string): number {
  const [aI, mI, dI] = inicio.split('-').map(Number);
  const [aF, mF, dF] = fin.split('-').map(Number);
  const ms = Date.UTC(aF, mF - 1, dF) - Date.UTC(aI, mI - 1, dI);
  return Math.max(1, Math.round(ms / 86_400_000) + 1);
}

/** Etiqueta corta para ejes de gráficos: "29 nov". */
export function etiquetaFechaCorta(fecha: string): string {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const texto = new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(anio, mes - 1, dia)));
  return texto.replace('.', '');
}

/** Hora legible "hace 5 min" para paneles de alertas. */
export function tiempoRelativo(iso: string): string {
  const minutos = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (minutos < 1) return 'ahora';
  if (minutos < 60) return `hace ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `hace ${horas} h`;
  const dias = Math.floor(horas / 24);
  return `hace ${dias} d`;
}
