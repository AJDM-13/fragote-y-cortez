/**
 * Contrato de datos canónico (Paso 2.2 del plan de trabajo).
 * Cualquier cambio aquí debe reflejarse en los esquemas Pydantic del backend.
 */

export type TipoDefecto =
  | 'fisura_superficial'
  | 'deformacion'
  | 'porosidad'
  | 'contaminacion'
  | 'dimension_incorrecta';

export type Severidad = 'BAJA' | 'MEDIA' | 'ALTA' | 'CRITICA';

export type EstadoRevision = 'PENDIENTE' | 'APROBADO' | 'RECHAZADO' | 'FALSO_POSITIVO';

/**
 * Caja delimitadora normalizada (porcentajes 0-100).
 * Extensión exclusiva del modo demo para dibujar el bounding box sobre la evidencia.
 * El contrato del backend no la requiere porque YOLO dibuja la caja sobre la imagen.
 */
export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Deteccion {
  id: string;
  lote_produccion: string;
  linea_id: string;
  /** ISO 8601 en UTC: YYYY-MM-DDTHH:mm:ss.sssZ */
  fecha_hora: string;
  tipo_defecto: TipoDefecto;
  confianza: number;
  umbral_aplicado: number;
  severidad: Severidad;
  imagen_url: string;
  estado_revision: EstadoRevision;
  observaciones: string | null;
  /** Solo demo/mock. */
  bounding_box?: BoundingBox;
}

export interface FiltrosDeteccion {
  linea_id?: string;
  tipo_defecto?: TipoDefecto | '';
  severidad?: Severidad | '';
  estado_revision?: EstadoRevision | '';
  fecha_inicio?: string;
  fecha_fin?: string;
  busqueda?: string;
  page?: number;
  limit?: number;
}

export interface PaginaDetecciones {
  total: number;
  page: number;
  limit: number;
  data: Deteccion[];
}

export interface ResumenDeteccion {
  total_inspeccionados: number;
  total_defectos: number;
  tasa_defecto_porcentaje: number;
  desglose_por_defecto: Partial<Record<TipoDefecto, number>>;
  /** Extensiones opcionales que el backend puede incluir. */
  alertas_activas?: number;
  eficiencia_porcentaje?: number;
  desglose_por_severidad?: Partial<Record<Severidad, number>>;
  desglose_por_linea?: Record<string, number>;
  tendencia?: PuntoTendencia[];
}

export interface PuntoTendencia {
  fecha: string;
  inspeccionados: number;
  defectos: number;
}

export interface ActualizarEstadoPayload {
  estado_revision: EstadoRevision;
  observaciones: string | null;
}

export interface RespuestaEstado {
  status: 'updated';
  data: Deteccion;
}
