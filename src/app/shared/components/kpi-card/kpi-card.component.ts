import { Component, Input } from '@angular/core';

export type TonoKpi = 'azul' | 'verde' | 'ambar' | 'rojo' | 'violeta';

@Component({
  selector: 'app-kpi-card',
  standalone: false,
  template: `
    <article class="kpi" [class.kpi-cargando]="cargando" [attr.data-tono]="tono">
      <div class="kpi-cabecera">
        <span class="kpi-etiqueta">{{ etiqueta }}</span>
        <span class="kpi-icono">
          <app-icono [nombre]="icono" [tamano]="19"></app-icono>
        </span>
      </div>

      <div class="kpi-valor">
        <ng-container *ngIf="!cargando; else esqueleto">{{ valor }}</ng-container>
        <ng-template #esqueleto><span class="skeleton kpi-esqueleto"></span></ng-template>
      </div>

      <div class="kpi-pie">
        <span class="kpi-punto"></span>
        <span>{{ detalle }}</span>
      </div>
    </article>
  `,
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
      }

      .kpi {
        position: relative;
        overflow: hidden;
        height: 100%;
        padding: 18px 20px 16px;
        background: var(--superficie);
        border: 1px solid var(--borde);
        border-radius: var(--radio);
        box-shadow: var(--sombra-sm);
        transition: transform 0.2s ease, box-shadow 0.2s ease;
      }

      .kpi::before {
        content: '';
        position: absolute;
        inset: 0 auto 0 0;
        width: 3px;
        background: var(--tono);
        opacity: 0.9;
      }

      .kpi::after {
        content: '';
        position: absolute;
        right: -40px;
        top: -50px;
        width: 140px;
        height: 140px;
        border-radius: 50%;
        background: var(--tono-suave);
        opacity: 0.55;
        pointer-events: none;
      }

      .kpi:hover {
        transform: translateY(-2px);
        box-shadow: var(--sombra);
      }

      .kpi[data-tono='azul'] {
        --tono: #2563eb;
        --tono-suave: #e8efff;
      }
      .kpi[data-tono='verde'] {
        --tono: #0f9d76;
        --tono-suave: #e6f8f1;
      }
      .kpi[data-tono='ambar'] {
        --tono: #d98200;
        --tono-suave: #fdf3df;
      }
      .kpi[data-tono='rojo'] {
        --tono: #d92d20;
        --tono-suave: #fdecec;
      }
      .kpi[data-tono='violeta'] {
        --tono: #7c3aed;
        --tono-suave: #f1eafe;
      }

      .kpi-cabecera {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }

      .kpi-etiqueta {
        font-size: 11.5px;
        font-weight: 700;
        letter-spacing: 0.07em;
        text-transform: uppercase;
        color: var(--muted);
      }

      .kpi-icono {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        border-radius: 10px;
        color: var(--tono);
        background: var(--tono-suave);
      }

      .kpi-valor {
        position: relative;
        margin-top: 14px;
        font-size: 31px;
        font-weight: 750;
        letter-spacing: -0.035em;
        line-height: 1.1;
        color: var(--tinta);
        font-variant-numeric: tabular-nums;
      }

      .kpi-esqueleto {
        display: inline-block;
        width: 120px;
        height: 30px;
      }

      .kpi-pie {
        position: relative;
        display: flex;
        align-items: center;
        gap: 7px;
        margin-top: 10px;
        font-size: 12px;
        color: var(--muted);
      }

      .kpi-punto {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--tono);
        flex: 0 0 auto;
      }
    `,
  ],
})
export class KpiCardComponent {
  @Input() etiqueta = '';
  @Input() valor = '—';
  @Input() detalle = '';
  @Input() icono: 'capas' | 'alerta' | 'escudo' | 'objetivo' | 'actividad' | 'tendencia' = 'capas';
  @Input() tono: TonoKpi = 'azul';
  @Input() cargando = false;
}
