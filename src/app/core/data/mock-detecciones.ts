import type { Deteccion, EstadoRevision, Severidad, TipoDefecto } from '../models/deteccion.model';
import { fechaEnLima } from '../utils/fecha.util';

/**
 * Generador determinista de evidencias para el modo demo.
 * Permite diseñar y validar toda la interfaz sin depender del backend ni del modelo YOLO.
 */

function mulberry32(semilla: number): () => number {
  let a = semilla;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

const rng = mulberry32(20261129);

function elegir<T>(valores: readonly T[]): T {
  return valores[Math.floor(rng() * valores.length)];
}

function elegirPonderado<T>(opciones: ReadonlyArray<{ valor: T; peso: number }>): T {
  const total = opciones.reduce((acc, o) => acc + o.peso, 0);
  let umbral = rng() * total;
  for (const opcion of opciones) {
    umbral -= opcion.peso;
    if (umbral <= 0) return opcion.valor;
  }
  return opciones[opciones.length - 1].valor;
}

function hex(n: number): string {
  return Math.floor(rng() * 16 ** n)
    .toString(16)
    .padStart(n, '0');
}

function uuid(): string {
  return `${hex(8)}-${hex(4)}-4${hex(3)}-${elegir(['8', '9', 'a', 'b'])}${hex(3)}-${hex(12)}`;
}

const EVIDENCIAS: Record<TipoDefecto, string[]> = {
  fisura_superficial: ['01', '02'],
  deformacion: ['03', '04'],
  porosidad: ['05', '06'],
  contaminacion: ['07', '08'],
  dimension_incorrecta: ['09', '10'],
};

const TIPOS: TipoDefecto[] = [
  'fisura_superficial',
  'deformacion',
  'porosidad',
  'contaminacion',
  'dimension_incorrecta',
];

const SEVERIDAD_POR_TIPO: Record<TipoDefecto, Array<{ valor: Severidad; peso: number }>> = {
  fisura_superficial: [
    { valor: 'MEDIA', peso: 3 },
    { valor: 'ALTA', peso: 6 },
    { valor: 'CRITICA', peso: 1 },
  ],
  deformacion: [
    { valor: 'MEDIA', peso: 3 },
    { valor: 'ALTA', peso: 5 },
    { valor: 'CRITICA', peso: 2 },
  ],
  porosidad: [
    { valor: 'BAJA', peso: 3 },
    { valor: 'MEDIA', peso: 6 },
    { valor: 'ALTA', peso: 1 },
  ],
  contaminacion: [
    { valor: 'BAJA', peso: 5 },
    { valor: 'MEDIA', peso: 4 },
    { valor: 'ALTA', peso: 1 },
  ],
  dimension_incorrecta: [
    { valor: 'ALTA', peso: 3 },
    { valor: 'CRITICA', peso: 6 },
    { valor: 'MEDIA', peso: 1 },
  ],
};

const OBSERVACIONES: Record<Exclude<EstadoRevision, 'PENDIENTE'>, string[]> = {
  APROBADO: [
    'Verificado físicamente en la estación de retrabajo; la pieza cumple tolerancia.',
    'Defecto superficial menor, no compromete la funcionalidad del componente.',
    'Revisado por el supervisor de turno. Se libera el lote con seguimiento.',
  ],
  RECHAZADO: [
    'Pieza separada del lote y enviada a cuarentena para análisis metalúrgico.',
    'El defecto compromete la integridad estructural; se rechaza el lote completo.',
    'Se detuvo la línea y se notificó a mantenimiento para calibrar el molde.',
  ],
  FALSO_POSITIVO: [
    'Reflejo de iluminación sobre la superficie; la pieza no presenta defecto real.',
    'Partícula de polvo sobre el lente de la cámara. Se solicitó limpieza óptica.',
    'Clasificación errónea del modelo; se agrega la muestra al dataset de reentrenamiento.',
  ],
};

function construirDeteccion(): Deteccion {
  const tipo = elegirPonderado<TipoDefecto>([
    { valor: 'fisura_superficial', peso: 28 },
    { valor: 'deformacion', peso: 22 },
    { valor: 'porosidad', peso: 21 },
    { valor: 'contaminacion', peso: 17 },
    { valor: 'dimension_incorrecta', peso: 12 },
  ]);

  const severidad = elegirPonderado(SEVERIDAD_POR_TIPO[tipo]);

  const estado = elegirPonderado<EstadoRevision>([
    { valor: 'PENDIENTE', peso: 54 },
    { valor: 'APROBADO', peso: 21 },
    { valor: 'RECHAZADO', peso: 15 },
    { valor: 'FALSO_POSITIVO', peso: 10 },
  ]);

  const horasAtras = rng() * 13.6 * 24;
  const fecha = new Date(Date.now() - horasAtras * 3_600_000 - rng() * 3_600_000);
  const linea = elegirPonderado<string>([
    { valor: 'LINEA_01', peso: 4 },
    { valor: 'LINEA_02', peso: 4 },
    { valor: 'LINEA_03', peso: 3 },
  ]);

  const x = 22 + rng() * 26;
  const y = 24 + rng() * 24;
  const ancho = 19 + rng() * 15;
  const alto = 17 + rng() * 14;

  return {
    id: `det_${uuid()}`,
    lote_produccion: `LOT-${fechaEnLima(fecha).replace(/-/g, '')}-0${1 + Math.floor(rng() * 3)}`,
    linea_id: linea,
    fecha_hora: fecha.toISOString(),
    tipo_defecto: tipo,
    confianza: Number((0.752 + rng() * 0.242).toFixed(4)),
    umbral_aplicado: 0.75,
    severidad,
    imagen_url: `/evidencias/evidencia-${elegir(EVIDENCIAS[tipo])}.svg`,
    estado_revision: estado,
    observaciones: estado === 'PENDIENTE' ? null : elegir(OBSERVACIONES[estado]),
    bounding_box: {
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
      width: Number(ancho.toFixed(1)),
      height: Number(alto.toFixed(1)),
    },
  };
}

export const MOCK_DETECCIONES: Deteccion[] = Array.from({ length: 172 }, () => construirDeteccion()).sort(
  (a, b) => new Date(b.fecha_hora).getTime() - new Date(a.fecha_hora).getTime(),
);
