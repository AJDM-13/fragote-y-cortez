import { Injectable, signal } from '@angular/core';

export type TipoNotificacion = 'exito' | 'error' | 'info' | 'aviso';

export interface Notificacion {
  id: number;
  tipo: TipoNotificacion;
  titulo: string;
  mensaje: string;
}

@Injectable({ providedIn: 'root' })
export class NotificacionService {
  private contador = 0;
  private readonly _notificaciones = signal<Notificacion[]>([]);
  readonly notificaciones = this._notificaciones.asReadonly();

  exito(mensaje: string, titulo = 'Operación completada'): void {
    this.mostrar('exito', titulo, mensaje);
  }

  error(mensaje: string, titulo = 'No se pudo completar'): void {
    this.mostrar('error', titulo, mensaje);
  }

  aviso(mensaje: string, titulo = 'Atención'): void {
    this.mostrar('aviso', titulo, mensaje);
  }

  info(mensaje: string, titulo = 'Información'): void {
    this.mostrar('info', titulo, mensaje);
  }

  cerrar(id: number): void {
    this._notificaciones.update((lista) => lista.filter((n) => n.id !== id));
  }

  private mostrar(tipo: TipoNotificacion, titulo: string, mensaje: string): void {
    const id = ++this.contador;
    this._notificaciones.update((lista) => [...lista, { id, tipo, titulo, mensaje }]);
    window.setTimeout(() => this.cerrar(id), 5200);
  }
}
