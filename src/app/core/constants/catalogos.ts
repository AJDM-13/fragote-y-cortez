import type { EstadoRevision, Severidad, TipoDefecto } from '../models/deteccion.model';

export interface OpcionCatalogo<T extends string> {
  valor: T;
  etiqueta: string;
  color: string;
  fondo: string;
}

export const TIPOS_DEFECTO: ReadonlyArray<OpcionCatalogo<TipoDefecto>> = [
  { valor: 'fisura_superficial', etiqueta: 'Fisura superficial', color: '#2563eb', fondo: '#e8efff' },
  { valor: 'deformacion', etiqueta: 'Deformación', color: '#7c3aed', fondo: '#f1eafe' },
  { valor: 'porosidad', etiqueta: 'Porosidad', color: '#0e9f8a', fondo: '#e2f7f2' },
  { valor: 'contaminacion', etiqueta: 'Contaminación', color: '#d97706', fondo: '#fdf1dc' },
  { valor: 'dimension_incorrecta', etiqueta: 'Dimensión incorrecta', color: '#dc2626', fondo: '#fdeaea' },
];

export const SEVERIDADES: ReadonlyArray<OpcionCatalogo<Severidad>> = [
  { valor: 'BAJA', etiqueta: 'Baja', color: '#0f9d76', fondo: '#e6f8f1' },
  { valor: 'MEDIA', etiqueta: 'Media', color: '#c47b00', fondo: '#fdf3df' },
  { valor: 'ALTA', etiqueta: 'Alta', color: '#e2621b', fondo: '#fdeee3' },
  { valor: 'CRITICA', etiqueta: 'Crítica', color: '#c0271f', fondo: '#fce9e7' },
];

export const ESTADOS_REVISION: ReadonlyArray<OpcionCatalogo<EstadoRevision>> = [
  { valor: 'PENDIENTE', etiqueta: 'Pendiente', color: '#b7791f', fondo: '#fdf3df' },
  { valor: 'APROBADO', etiqueta: 'Aprobado', color: '#0f9d76', fondo: '#e6f8f1' },
  { valor: 'RECHAZADO', etiqueta: 'Rechazado', color: '#c0271f', fondo: '#fce9e7' },
  { valor: 'FALSO_POSITIVO', etiqueta: 'Falso positivo', color: '#64748b', fondo: '#eef2f7' },
];

export const LINEAS_PRODUCCION = ['LINEA_01', 'LINEA_02', 'LINEA_03'] as const;

export const COLORES_GRAFICO = ['#2563eb', '#7c3aed', '#0e9f8a', '#e08a00', '#dc2626'];

export function opcionTipo(valor: string): OpcionCatalogo<TipoDefecto> | undefined {
  return TIPOS_DEFECTO.find((o) => o.valor === valor);
}

export function opcionSeveridad(valor: string): OpcionCatalogo<Severidad> | undefined {
  return SEVERIDADES.find((o) => o.valor === valor);
}

export function opcionEstado(valor: string): OpcionCatalogo<EstadoRevision> | undefined {
  return ESTADOS_REVISION.find((o) => o.valor === valor);
}

export function etiquetaTipo(valor: string): string {
  return opcionTipo(valor)?.etiqueta ?? valor;
}

export function etiquetaLinea(valor: string): string {
  return valor.replace(/^LINEA_?/i, 'Línea ');
}

export function porcentaje(valor: number, decimales = 1): string {
  return `${(valor * 100).toFixed(decimales)}%`;
}
