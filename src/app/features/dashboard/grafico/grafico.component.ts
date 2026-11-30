import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

export type ConfiguracionGrafico =
  | ChartConfiguration<'line'>
  | ChartConfiguration<'bar'>
  | ChartConfiguration<'doughnut'>;

@Component({
  selector: 'app-grafico',
  standalone: false,
  template: `
    <div class="grafico">
      <canvas #lienzo role="img" [attr.aria-label]="ariaLabel"></canvas>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        position: relative;
        width: 100%;
        height: 100%;
      }

      .grafico {
        position: relative;
        width: 100%;
        height: 100%;
        min-height: 220px;
      }

      canvas {
        max-width: 100%;
      }
    `,
  ],
})
export class GraficoComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('lienzo', { static: true }) private lienzo!: ElementRef<HTMLCanvasElement>;

  @Input() tipo: 'line' | 'bar' | 'doughnut' = 'line';
  @Input() config: ConfiguracionGrafico | null = null;
  @Input() ariaLabel = 'Gráfico estadístico';

  private chart?: Chart;

  ngAfterViewInit(): void {
    this.crear();
  }

  ngOnChanges(_cambios: SimpleChanges): void {
    if (this.chart) {
      this.actualizar();
    }
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private crear(): void {
    const lienzo = this.lienzo?.nativeElement;
    if (!lienzo || !this.config) return;

    this.chart?.destroy();
    this.chart = new Chart(lienzo, this.config as unknown as ChartConfiguration);
  }

  private actualizar(): void {
    if (!this.config || !this.chart) return;

    const chart = this.chart as Chart<any, any, any>;
    chart.data = this.config.data;
    chart.options = this.config.options ?? {};
    chart.update();
  }
}
