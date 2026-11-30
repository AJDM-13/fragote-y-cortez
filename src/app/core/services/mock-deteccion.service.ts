import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import type {
  ActualizarEstadoPayload,
  Deteccion,
  FiltrosDeteccion,
  PaginaDetecciones,
  ResumenDeteccion,
  Severidad,
  TipoDefecto,
} from '../models/deteccion.model';
import { MOCK_DETECCIONES } from '../data/mock-detecciones';
import { diasEntre, fechaEnLima, rangoUltimosDias } from '../utils/fecha.util';

const LATENCIA_MS = 340;
const INSPECCIONES_POR_DIA_LINEA = 480;

/**
 * Implementación simulada del contrato de detecciones.
 * Devuelve datos con la misma forma que FastAPI para que el dashboard sea
 * desarrollable sin backend (Contract-Driven Development).
 */
@Injectable({ providedIn: 'root' })
export class MockDeteccionService {
  private detecciones: Deteccion[] = [...MOCK_DETECCIONES];

  getDetecciones(filtros: FiltrosDeteccion = {}): Observable<PaginaDetecciones> {
    const filtradas = this.filtrar(filtros);
    const page = Math.max(1, filtros.page ?? 1);
    const limit = Math.min(500, Math.max(1, filtros.limit ?? 10));
    const inicio = (page - 1) * limit;

    const respuesta: PaginaDetecciones = {
      total: filtradas.length,
      page,
      limit,
      data: filtradas.slice(inicio, inicio + limit).map((d) => ({ ...d })),
    };

    return of(respuesta).pipe(delay(LATENCIA_MS));
  }

  getResumen(filtros: FiltrosDeteccion = {}): Observable<ResumenDeteccion> {
    const filtradas = this.filtrar(filtros);
    const { inicio, fin } = this.rango(filtros);
    const dias = diasEntre(inicio, fin);
    const lineas = filtros.linea_id ? 1 : 3;
    const inspeccionados = dias * lineas * INSPECCIONES_POR_DIA_LINEA;
    const defectos = filtradas.length;
    const tasa = inspeccionados > 0 ? (defectos / inspeccionados) * 100 : 0;

    const desgloseDefecto: Partial<Record<TipoDefecto, number>> = {};
    const desgloseSeveridad: Partial<Record<Severidad, number>> = {};
    const desgloseLinea: Record<string, number> = {};
    const porFecha = new Map<string, number>();

    for (const deteccion of filtradas) {
      desgloseDefecto[deteccion.tipo_defecto] = (desgloseDefecto[deteccion.tipo_defecto] ?? 0) + 1;
      desgloseSeveridad[deteccion.severidad] = (desgloseSeveridad[deteccion.severidad] ?? 0) + 1;
      desgloseLinea[deteccion.linea_id] = (desgloseLinea[deteccion.linea_id] ?? 0) + 1;
      const fecha = fechaEnLima(deteccion.fecha_hora);
      porFecha.set(fecha, (porFecha.get(fecha) ?? 0) + 1);
    }

    const tendencia: ResumenDeteccion['tendencia'] = [];
    const cursor = new Date(`${inicio}T12:00:00Z`);
    for (let i = 0; i < dias; i++) {
      const fecha = new Date(cursor.getTime() + i * 86_400_000).toISOString().slice(0, 10);
      tendencia.push({
        fecha,
        inspeccionados: lineas * INSPECCIONES_POR_DIA_LINEA,
        defectos: porFecha.get(fecha) ?? 0,
      });
    }

    const alertas = filtradas.filter(
      (d) => d.estado_revision === 'PENDIENTE' && (d.severidad === 'ALTA' || d.severidad === 'CRITICA'),
    ).length;

    const respuesta: ResumenDeteccion = {
      total_inspeccionados: inspeccionados,
      total_defectos: defectos,
      tasa_defecto_porcentaje: Number(tasa.toFixed(2)),
      desglose_por_defecto: desgloseDefecto,
      alertas_activas: alertas,
      eficiencia_porcentaje: Number((100 - tasa).toFixed(2)),
      desglose_por_severidad: desgloseSeveridad,
      desglose_por_linea: desgloseLinea,
      tendencia,
    };

    return of(respuesta).pipe(delay(LATENCIA_MS));
  }

  actualizarEstado(id: string, payload: ActualizarEstadoPayload): Observable<Deteccion> {
    const indice = this.detecciones.findIndex((d) => d.id === id);
    if (indice === -1) {
      return throwError(() => new Error(`No existe la detección ${id}`));
    }

    const observaciones = payload.observaciones?.trim();
    const actualizada: Deteccion = {
      ...this.detecciones[indice],
      estado_revision: payload.estado_revision,
      observaciones: observaciones ? observaciones : null,
    };

    this.detecciones = this.detecciones.map((d, i) => (i === indice ? actualizada : d));
    return of({ ...actualizada }).pipe(delay(520));
  }

  private rango(filtros: FiltrosDeteccion): { inicio: string; fin: string } {
    const porDefecto = rangoUltimosDias(14);
    return {
      inicio: filtros.fecha_inicio || porDefecto.inicio,
      fin: filtros.fecha_fin || porDefecto.fin,
    };
  }

  private filtrar(filtros: FiltrosDeteccion): Deteccion[] {
    const { inicio, fin } = this.rango(filtros);
    const busqueda = (filtros.busqueda ?? '').trim().toLowerCase();

    return this.detecciones
      .filter((d) => {
        const fecha = fechaEnLima(d.fecha_hora);
        if (fecha < inicio || fecha > fin) return false;
        if (filtros.linea_id && d.linea_id !== filtros.linea_id) return false;
        if (filtros.tipo_defecto && d.tipo_defecto !== filtros.tipo_defecto) return false;
        if (filtros.severidad && d.severidad !== filtros.severidad) return false;
        if (filtros.estado_revision && d.estado_revision !== filtros.estado_revision) return false;
        if (busqueda) {
          const texto = `${d.id} ${d.lote_produccion} ${d.linea_id} ${d.tipo_defecto}`.toLowerCase();
          if (!texto.includes(busqueda)) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.fecha_hora).getTime() - new Date(a.fecha_hora).getTime());
  }
}
