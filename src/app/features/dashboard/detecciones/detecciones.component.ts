import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import {
  ESTADOS_REVISION,
  LINEAS_PRODUCCION,
  SEVERIDADES,
  TIPOS_DEFECTO,
  etiquetaLinea,
  opcionEstado,
} from '../../../core/constants/catalogos';
import type {
  Deteccion,
  EstadoRevision,
  FiltrosDeteccion,
  PaginaDetecciones,
  Severidad,
  TipoDefecto,
} from '../../../core/models/deteccion.model';
import { DeteccionService } from '../../../core/services/deteccion.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { fechaEnLima, rangoUltimosDias } from '../../../core/utils/fecha.util';
import { mensajeDeError } from '../../../core/utils/http.util';

@Component({
  selector: 'app-detecciones',
  standalone: false,
  templateUrl: './detecciones.component.html',
  styleUrl: './detecciones.component.scss',
})
export class DeteccionesComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly servicio = inject(DeteccionService);
  private readonly notificacion = inject(NotificacionService);
  private readonly route = inject(ActivatedRoute);
  private suscripcion?: Subscription;
  private readonly rangoInicial = rangoUltimosDias(14);

  readonly tipos = TIPOS_DEFECTO;
  readonly severidades = SEVERIDADES;
  readonly estados = ESTADOS_REVISION;
  readonly lineas = LINEAS_PRODUCCION;
  readonly tamanos = [10, 20, 50];

  readonly form: FormGroup = this.fb.nonNullable.group({
    busqueda: '',
    linea_id: '',
    tipo_defecto: '',
    severidad: '',
    estado_revision: '',
    fecha_inicio: this.rangoInicial.inicio,
    fecha_fin: this.rangoInicial.fin,
  });

  readonly pagina = signal<PaginaDetecciones | null>(null);
  readonly paginaActual = signal(1);
  readonly limite = signal(10);
  readonly cargando = signal(true);
  readonly exportando = signal(false);
  readonly error = signal<string | null>(null);
  readonly seleccionada = signal<Deteccion | null>(null);

  readonly detecciones = computed(() => this.pagina()?.data ?? []);
  readonly total = computed(() => this.pagina()?.total ?? 0);
  readonly totalPaginas = computed(() => Math.max(1, Math.ceil(this.total() / this.limite())));

  readonly desdeMostrado = computed(() =>
    this.total() === 0 ? 0 : (this.paginaActual() - 1) * this.limite() + 1,
  );

  readonly hastaMostrado = computed(() =>
    Math.min(this.paginaActual() * this.limite(), this.total()),
  );

  readonly paginas = computed<Array<number | '…'>>(() => {
    const total = this.totalPaginas();
    const actual = this.paginaActual();

    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const visibles = new Set<number>([1, total, actual - 1, actual, actual + 1]);
    if (actual <= 3) [2, 3, 4].forEach((n) => visibles.add(n));
    if (actual >= total - 2) [total - 1, total - 2, total - 3].forEach((n) => visibles.add(n));

    const ordenados = [...visibles].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
    const resultado: Array<number | '…'> = [];

    ordenados.forEach((numero, indice) => {
      const anterior = ordenados[indice - 1];
      if (indice > 0 && anterior !== undefined && numero - anterior > 1) {
        resultado.push('…');
      }
      resultado.push(numero);
    });

    return resultado;
  });

  ngOnInit(): void {
    const parametros = this.route.snapshot.queryParamMap;
    const estado = parametros.get('estado_revision');
    const severidad = parametros.get('severidad');
    const tipo = parametros.get('tipo_defecto');
    const linea = parametros.get('linea_id');

    const parches: Record<string, string> = {};
    if (estado && this.estados.some((e) => e.valor === estado)) parches['estado_revision'] = estado;
    if (severidad && this.severidades.some((s) => s.valor === severidad)) parches['severidad'] = severidad;
    if (tipo && this.tipos.some((t) => t.valor === tipo)) parches['tipo_defecto'] = tipo;
    if (linea && this.lineas.includes(linea as (typeof this.lineas)[number])) parches['linea_id'] = linea;

    if (Object.keys(parches).length) {
      this.form.patchValue(parches);
    }

    this.cargar();
  }

  ngOnDestroy(): void {
    this.suscripcion?.unsubscribe();
  }

  aplicarFiltros(): void {
    this.paginaActual.set(1);
    this.cargar();
  }

  limpiarFiltros(): void {
    this.form.reset({
      busqueda: '',
      linea_id: '',
      tipo_defecto: '',
      severidad: '',
      estado_revision: '',
      fecha_inicio: this.rangoInicial.inicio,
      fecha_fin: this.rangoInicial.fin,
    });
    this.paginaActual.set(1);
    this.cargar();
  }

  recargar(): void {
    this.cargar();
  }

  cambiarPagina(pagina: number | '…'): void {
    if (pagina === '…' || pagina === this.paginaActual() || pagina < 1 || pagina > this.totalPaginas()) {
      return;
    }
    this.paginaActual.set(pagina);
    this.cargar();
  }

  cambiarLimite(evento: Event): void {
    const valor = Number((evento.target as HTMLSelectElement).value);
    if (!Number.isFinite(valor)) return;
    this.limite.set(valor);
    this.paginaActual.set(1);
    this.cargar();
  }

  abrirDetalle(deteccion: Deteccion): void {
    this.seleccionada.set(deteccion);
  }

  cerrarDetalle(): void {
    this.seleccionada.set(null);
  }

  alActualizar(actualizada: Deteccion): void {
    this.seleccionada.set(null);
    const estadoFiltrado = String((this.form.getRawValue() as Record<string, unknown>)['estado_revision'] ?? '');

    if (estadoFiltrado && estadoFiltrado !== actualizada.estado_revision) {
      this.cargar();
    } else {
      this.pagina.update((pagina) =>
        pagina
          ? { ...pagina, data: pagina.data.map((d) => (d.id === actualizada.id ? actualizada : d)) }
          : pagina,
      );
    }

    const etiqueta = opcionEstado(actualizada.estado_revision)?.etiqueta ?? actualizada.estado_revision;
    this.notificacion.exito(`Estado actualizado a «${etiqueta}».`, 'Revisión registrada');
  }

  contarFiltros(): number {
    const valores = this.form.getRawValue() as Record<string, unknown>;
    const opcionales = ['busqueda', 'linea_id', 'tipo_defecto', 'severidad', 'estado_revision'];
    let total = opcionales.filter((clave) => Boolean(valores[clave])).length;

    if (
      valores['fecha_inicio'] !== this.rangoInicial.inicio ||
      valores['fecha_fin'] !== this.rangoInicial.fin
    ) {
      total += 1;
    }

    return total;
  }

  linea(id: string): string {
    return etiquetaLinea(id);
  }

  alFallarImagen(evento: Event): void {
    const imagen = evento.target as HTMLImageElement;
    imagen.style.visibility = 'hidden';
    imagen.parentElement?.classList.add('sin-imagen');
  }

  trackByDeteccion(_indice: number, deteccion: Deteccion): string {
    return deteccion.id;
  }

  exportarCsv(): void {
    this.exportando.set(true);
    this.servicio
      .getDetecciones({ ...this.filtros(), page: 1, limit: 500 })
      .pipe(finalize(() => this.exportando.set(false)))
      .subscribe({
        next: (pagina) => {
          if (!pagina.data.length) {
            this.notificacion.aviso('No hay registros para exportar con los filtros actuales.');
            return;
          }

          const cabeceras = [
            'id',
            'lote_produccion',
            'linea_id',
            'fecha_hora',
            'tipo_defecto',
            'confianza',
            'umbral_aplicado',
            'severidad',
            'estado_revision',
            'observaciones',
            'imagen_url',
          ];

          const escapar = (valor: unknown): string => {
            const texto = valor === null || valor === undefined ? '' : String(valor);
            return `"${texto.replace(/"/g, '""')}"`;
          };

          const filas = pagina.data.map((d) =>
            [
              d.id,
              d.lote_produccion,
              d.linea_id,
              d.fecha_hora,
              d.tipo_defecto,
              d.confianza,
              d.umbral_aplicado,
              d.severidad,
              d.estado_revision,
              d.observaciones,
              d.imagen_url,
            ]
              .map(escapar)
              .join(','),
          );

          const contenido = `\uFEFF${cabeceras.join(',')}\r\n${filas.join('\r\n')}`;
          const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const enlace = document.createElement('a');
          enlace.href = url;
          enlace.download = `detecciones-${fechaEnLima(new Date())}.csv`;
          enlace.click();
          URL.revokeObjectURL(url);

          this.notificacion.exito(
            `Se exportaron ${pagina.data.length} registros a CSV.`,
            'Exportación completada',
          );
        },
        error: (error: unknown) =>
          this.notificacion.error(mensajeDeError(error), 'No se pudo exportar'),
      });
  }

  private filtros(): FiltrosDeteccion {
    const valores = this.form.getRawValue() as Record<string, unknown>;
    return {
      busqueda: String(valores['busqueda'] ?? '').trim() || undefined,
      linea_id: String(valores['linea_id'] ?? '') || undefined,
      tipo_defecto: (String(valores['tipo_defecto'] ?? '') || '') as TipoDefecto | '',
      severidad: (String(valores['severidad'] ?? '') || '') as Severidad | '',
      estado_revision: (String(valores['estado_revision'] ?? '') || '') as EstadoRevision | '',
      fecha_inicio: String(valores['fecha_inicio'] ?? '') || undefined,
      fecha_fin: String(valores['fecha_fin'] ?? '') || undefined,
    };
  }

  private cargar(): void {
    this.suscripcion?.unsubscribe();
    this.cargando.set(true);
    this.error.set(null);

    this.suscripcion = this.servicio
      .getDetecciones({ ...this.filtros(), page: this.paginaActual(), limit: this.limite() })
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (pagina) => {
          this.pagina.set(pagina);
          this.paginaActual.set(pagina.page);
        },
        error: (error: unknown) => {
          const mensaje = mensajeDeError(error);
          this.error.set(mensaje);
          this.notificacion.error(mensaje, 'No se pudieron cargar las detecciones');
        },
      });
  }
}
