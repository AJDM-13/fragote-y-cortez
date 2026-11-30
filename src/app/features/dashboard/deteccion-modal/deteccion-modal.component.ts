import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  inject,
  signal,
} from '@angular/core';
import { finalize } from 'rxjs/operators';
import { ESTADOS_REVISION, etiquetaLinea } from '../../../core/constants/catalogos';
import type { Deteccion, EstadoRevision } from '../../../core/models/deteccion.model';
import { DeteccionService } from '../../../core/services/deteccion.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { mensajeDeError } from '../../../core/utils/http.util';

@Component({
  selector: 'app-deteccion-modal',
  standalone: false,
  templateUrl: './deteccion-modal.component.html',
  styleUrl: './deteccion-modal.component.scss',
})
export class DeteccionModalComponent implements OnInit, OnChanges, OnDestroy {
  @Input() deteccion!: Deteccion;
  @Output() cerrar = new EventEmitter<void>();
  @Output() actualizado = new EventEmitter<Deteccion>();

  private readonly servicio = inject(DeteccionService);
  private readonly notificacion = inject(NotificacionService);
  private overflowAnterior = '';

  readonly estados = ESTADOS_REVISION;
  readonly estadoSeleccionado = signal<EstadoRevision>('PENDIENTE');
  readonly observaciones = signal('');
  readonly guardando = signal(false);
  readonly zoom = signal(false);
  readonly imagenError = signal(false);

  ngOnInit(): void {
    this.overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }

  ngOnChanges(cambios: SimpleChanges): void {
    if (cambios['deteccion'] && this.deteccion) {
      this.estadoSeleccionado.set(this.deteccion.estado_revision);
      this.observaciones.set(this.deteccion.observaciones ?? '');
      this.zoom.set(false);
      this.imagenError.set(false);
    }
  }

  ngOnDestroy(): void {
    document.body.style.overflow = this.overflowAnterior;
  }

  get hayCambios(): boolean {
    if (!this.deteccion) return false;
    const observaciones = this.observaciones().trim() || null;
    return (
      this.estadoSeleccionado() !== this.deteccion.estado_revision ||
      observaciones !== (this.deteccion.observaciones ?? null)
    );
  }

  get caracteresRestantes(): number {
    return 500 - this.observaciones().length;
  }

  get caja(): { left: string; top: string; width: string; height: string } | null {
    const bb = this.deteccion?.bounding_box;
    if (!bb) return null;
    return {
      left: `${bb.x}%`,
      top: `${bb.y}%`,
      width: `${bb.width}%`,
      height: `${bb.height}%`,
    };
  }

  linea(id: string): string {
    return etiquetaLinea(id);
  }

  seleccionarEstado(estado: EstadoRevision): void {
    this.estadoSeleccionado.set(estado);
  }

  guardar(): void {
    if (!this.deteccion || this.guardando() || !this.hayCambios) return;

    this.guardando.set(true);
    this.servicio
      .actualizarEstado(this.deteccion.id, {
        estado_revision: this.estadoSeleccionado(),
        observaciones: this.observaciones().trim() || null,
      })
      .pipe(finalize(() => this.guardando.set(false)))
      .subscribe({
        next: (deteccion) => this.actualizado.emit(deteccion),
        error: (error: unknown) =>
          this.notificacion.error(mensajeDeError(error), 'No se pudo guardar la revisión'),
      });
  }

  cerrarModal(): void {
    if (this.guardando()) return;
    this.cerrar.emit();
  }

  @HostListener('document:keydown.escape')
  alPresionarEscape(): void {
    this.cerrarModal();
  }
}
