import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { forkJoin, Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import type { ChartConfiguration } from 'chart.js';
import { environment } from '../../../../environments/environment';
import type { Deteccion, ResumenDeteccion } from '../../../core/models/deteccion.model';
import { DeteccionService } from '../../../core/services/deteccion.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { mensajeDeError } from '../../../core/utils/http.util';
import { diasEntre, rangoUltimosDias, tiempoRelativo } from '../../../core/utils/fecha.util';
import { configDona, configPorLinea, configTendencia } from '../../../core/utils/graficos.util';
import { etiquetaLinea } from '../../../core/constants/catalogos';

type ClaveRango = 'hoy' | '7d' | '14d' | '30d';

@Component({
  selector: 'app-resumen',
  standalone: false,
  templateUrl: './resumen.component.html',
  styleUrl: './resumen.component.scss',
})
export class ResumenComponent implements OnInit, OnDestroy {
  private readonly deteccionService = inject(DeteccionService);
  private readonly notificacion = inject(NotificacionService);
  private suscripcion?: Subscription;

  readonly useMocks = environment.useMocks;
  readonly rangos: Array<{ clave: ClaveRango; etiqueta: string; dias: number }> = [
    { clave: 'hoy', etiqueta: 'Hoy', dias: 1 },
    { clave: '7d', etiqueta: '7 días', dias: 7 },
    { clave: '14d', etiqueta: '14 días', dias: 14 },
    { clave: '30d', etiqueta: '30 días', dias: 30 },
  ];

  readonly rangoActivo = signal<ClaveRango>('14d');
  readonly rango = signal(rangoUltimosDias(14));
  readonly resumen = signal<ResumenDeteccion | null>(null);
  readonly detecciones = signal<Deteccion[]>([]);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);
  readonly actualizado = signal('');

  readonly dias = computed(() => diasEntre(this.rango().inicio, this.rango().fin));

  readonly alertas = computed(() =>
    this.detecciones()
      .filter(
        (d) =>
          d.estado_revision === 'PENDIENTE' &&
          (d.severidad === 'ALTA' || d.severidad === 'CRITICA'),
      )
      .slice(0, 4),
  );

  readonly totalMuestra = computed(() => this.detecciones().length);

  readonly totalInspeccionados = computed(() => this.resumen()?.total_inspeccionados ?? 0);
  readonly totalDefectos = computed(() => this.resumen()?.total_defectos ?? 0);
  readonly tasaDefecto = computed(() => this.resumen()?.tasa_defecto_porcentaje ?? 0);
  readonly eficiencia = computed(
    () => this.resumen()?.eficiencia_porcentaje ?? Number((100 - this.tasaDefecto()).toFixed(2)),
  );
  readonly alertasActivas = computed(
    () =>
      this.resumen()?.alertas_activas ??
      this.detecciones().filter(
        (d) =>
          d.estado_revision === 'PENDIENTE' &&
          (d.severidad === 'ALTA' || d.severidad === 'CRITICA'),
      ).length,
  );

  readonly graficoTendencia = computed<ChartConfiguration<'line'>>(() =>
    configTendencia(this.detecciones(), this.dias()),
  );

  readonly graficoDona = computed<ChartConfiguration<'doughnut'>>(() => configDona(this.detecciones()));

  readonly graficoLineas = computed<ChartConfiguration<'bar'>>(() => configPorLinea(this.detecciones()));

  ngOnInit(): void {
    this.cargar();
  }

  ngOnDestroy(): void {
    this.suscripcion?.unsubscribe();
  }

  cambiarRango(clave: ClaveRango): void {
    const rango = this.rangos.find((r) => r.clave === clave);
    if (!rango) return;
    this.rangoActivo.set(clave);
    this.rango.set(rangoUltimosDias(rango.dias));
    this.cargar();
  }

  cargar(): void {
    this.suscripcion?.unsubscribe();
    this.cargando.set(true);
    this.error.set(null);

    const filtros = {
      fecha_inicio: this.rango().inicio,
      fecha_fin: this.rango().fin,
    };

    this.suscripcion = forkJoin({
      resumen: this.deteccionService.getResumen(filtros),
      pagina: this.deteccionService.getDetecciones({ ...filtros, page: 1, limit: 500 }),
    })
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: ({ resumen, pagina }) => {
          this.resumen.set(resumen);
          this.detecciones.set(pagina.data);
          this.actualizado.set(
            new Intl.DateTimeFormat('es-PE', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              timeZone: 'America/Lima',
            }).format(new Date()),
          );
        },
        error: (error: unknown) => {
          const mensaje = mensajeDeError(error);
          this.error.set(mensaje);
          this.notificacion.error(mensaje, 'No se pudieron cargar los indicadores');
        },
      });
  }

  tiempo(iso: string): string {
    return tiempoRelativo(iso);
  }

  linea(id: string): string {
    return etiquetaLinea(id);
  }
}
