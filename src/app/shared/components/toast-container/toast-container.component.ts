import { Component, inject } from '@angular/core';
import { NotificacionService, TipoNotificacion } from '../../../core/services/notificacion.service';

@Component({
  selector: 'app-toast-container',
  standalone: false,
  template: `
    <div class="toast-stack" aria-live="polite" aria-atomic="false">
      <article *ngFor="let n of notificaciones()" class="toast" [attr.data-tipo]="n.tipo" role="status">
        <span class="toast-icono">
          <app-icono [nombre]="icono(n.tipo)" [tamano]="18"></app-icono>
        </span>

        <div class="toast-texto">
          <strong>{{ n.titulo }}</strong>
          <p>{{ n.mensaje }}</p>
        </div>

        <button class="toast-cerrar" type="button" (click)="cerrar(n.id)" aria-label="Cerrar notificación">
          <app-icono nombre="cerrar" [tamano]="15"></app-icono>
        </button>

        <span class="toast-barra"></span>
      </article>
    </div>
  `,
  styles: [
    `
      .toast-stack {
        position: fixed;
        top: 18px;
        right: 18px;
        z-index: 3000;
        display: flex;
        flex-direction: column;
        gap: 10px;
        width: min(380px, calc(100vw - 32px));
        pointer-events: none;
      }

      .toast {
        position: relative;
        display: flex;
        align-items: flex-start;
        gap: 12px;
        overflow: hidden;
        padding: 14px 14px 16px;
        background: #fff;
        border: 1px solid var(--borde);
        border-radius: 13px;
        box-shadow: 0 18px 40px -16px rgba(13, 23, 40, 0.35);
        pointer-events: auto;
        animation: entrar 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      @keyframes entrar {
        from {
          opacity: 0;
          transform: translateX(24px) scale(0.98);
        }
        to {
          opacity: 1;
          transform: translateX(0) scale(1);
        }
      }

      .toast-icono {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        flex: 0 0 auto;
        border-radius: 10px;
      }

      .toast[data-tipo='exito'] .toast-icono {
        color: #0f9d76;
        background: #e6f8f1;
      }
      .toast[data-tipo='error'] .toast-icono {
        color: #d92d20;
        background: #fdecec;
      }
      .toast[data-tipo='aviso'] .toast-icono {
        color: #c47b00;
        background: #fdf3df;
      }
      .toast[data-tipo='info'] .toast-icono {
        color: #2563eb;
        background: #e8efff;
      }

      .toast-texto {
        min-width: 0;
        padding-top: 1px;
      }

      .toast-texto strong {
        display: block;
        font-size: 13px;
        font-weight: 700;
        color: var(--tinta);
      }

      .toast-texto p {
        margin-top: 2px;
        font-size: 12.5px;
        line-height: 1.45;
        color: var(--muted);
      }

      .toast-cerrar {
        margin-left: auto;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 26px;
        height: 26px;
        padding: 0;
        border: 0;
        border-radius: 7px;
        background: transparent;
        color: var(--muted-2);
        flex: 0 0 auto;
      }

      .toast-cerrar:hover {
        background: var(--superficie-3);
        color: var(--tinta);
      }

      .toast-barra {
        position: absolute;
        left: 0;
        bottom: 0;
        height: 2px;
        width: 100%;
        transform-origin: left;
        background: currentColor;
        animation: consumir 5.2s linear forwards;
      }

      .toast[data-tipo='exito'] .toast-barra {
        color: #0f9d76;
      }
      .toast[data-tipo='error'] .toast-barra {
        color: #d92d20;
      }
      .toast[data-tipo='aviso'] .toast-barra {
        color: #e08a00;
      }
      .toast[data-tipo='info'] .toast-barra {
        color: #2563eb;
      }

      @keyframes consumir {
        from {
          transform: scaleX(1);
        }
        to {
          transform: scaleX(0);
        }
      }

      @media (max-width: 520px) {
        .toast-stack {
          top: 12px;
          right: 12px;
          left: 12px;
          width: auto;
        }
      }
    `,
  ],
})
export class ToastContainerComponent {
  private readonly servicio = inject(NotificacionService);
  readonly notificaciones = this.servicio.notificaciones;

  icono(tipo: TipoNotificacion): 'check-circulo' | 'x-circulo' | 'alerta' | 'info' {
    switch (tipo) {
      case 'exito':
        return 'check-circulo';
      case 'error':
        return 'x-circulo';
      case 'aviso':
        return 'alerta';
      default:
        return 'info';
    }
  }

  cerrar(id: number): void {
    this.servicio.cerrar(id);
  }
}
