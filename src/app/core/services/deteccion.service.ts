import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import type {
  ActualizarEstadoPayload,
  Deteccion,
  FiltrosDeteccion,
  PaginaDetecciones,
  ResumenDeteccion,
} from '../models/deteccion.model';
import { MockDeteccionService } from './mock-deteccion.service';

/**
 * Fachada única de datos.
 *
 * useMocks = true  -> MockDeteccionService (RxJS of/delay).
 * useMocks = false -> endpoints reales de FastAPI (contrato 2.3).
 *
 * Cambiar de mock a real no requiere tocar ningún componente.
 */
@Injectable({ providedIn: 'root' })
export class DeteccionService {
  private readonly http = inject(HttpClient);
  private readonly mock = inject(MockDeteccionService);
  private readonly api = environment.apiUrl;

  getDetecciones(filtros: FiltrosDeteccion = {}): Observable<PaginaDetecciones> {
    if (environment.useMocks) {
      return this.mock.getDetecciones(filtros);
    }

    return this.http.get<PaginaDetecciones>(`${this.api}/detecciones`, {
      params: this.construirParams(filtros),
    });
  }

  getResumen(filtros: FiltrosDeteccion = {}): Observable<ResumenDeteccion> {
    if (environment.useMocks) {
      return this.mock.getResumen(filtros);
    }

    const params = this.construirParams({
      linea_id: filtros.linea_id,
      fecha_inicio: filtros.fecha_inicio,
      fecha_fin: filtros.fecha_fin,
    });

    return this.http.get<ResumenDeteccion>(`${this.api}/detecciones/resumen`, { params });
  }

  actualizarEstado(id: string, payload: ActualizarEstadoPayload): Observable<Deteccion> {
    if (environment.useMocks) {
      return this.mock.actualizarEstado(id, payload);
    }

    return this.http
      .patch<{ status: string; data: Deteccion }>(`${this.api}/detecciones/${id}/estado`, payload)
      .pipe(map((respuesta) => respuesta.data));
  }

  private construirParams(filtros: FiltrosDeteccion): HttpParams {
    let params = new HttpParams();
    for (const [clave, valor] of Object.entries(filtros)) {
      if (valor !== undefined && valor !== null && valor !== '') {
        params = params.set(clave, String(valor));
      }
    }
    return params;
  }
}
