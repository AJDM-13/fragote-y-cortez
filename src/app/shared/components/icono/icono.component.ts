import { Component, Input } from '@angular/core';

type NombreIcono =
  | 'panel'
  | 'lista'
  | 'alerta'
  | 'escudo'
  | 'salir'
  | 'buscar'
  | 'calendario'
  | 'cerrar'
  | 'chevron-izq'
  | 'chevron-der'
  | 'imagen'
  | 'tendencia'
  | 'actividad'
  | 'capas'
  | 'reloj'
  | 'usuario'
  | 'filtro'
  | 'refrescar'
  | 'zoom'
  | 'externo'
  | 'ojo'
  | 'check'
  | 'check-circulo'
  | 'x-circulo'
  | 'info'
  | 'descargar'
  | 'menu'
  | 'cpu'
  | 'grafico'
  | 'linea'
  | 'flecha-abajo'
  | 'rayo'
  | 'objetivo';

const TRAZOS: Record<NombreIcono, string[]> = {
  panel: [
    'M3 3h7v7H3z',
    'M14 3h7v4h-7z',
    'M14 11h7v10h-7z',
    'M3 14h7v7H3z',
  ],
  lista: ['M8 6h13', 'M8 12h13', 'M8 18h13', 'M3 6h.01', 'M3 12h.01', 'M3 18h.01'],
  alerta: [
    'M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z',
    'M12 9v4',
    'M12 17h.01',
  ],
  escudo: [
    'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1Z',
    'm9 12 2 2 4-4',
  ],
  salir: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'm16 17 5-5-5-5', 'M21 12H9'],
  buscar: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'm21 21-4.3-4.3'],
  calendario: ['M8 2v4', 'M16 2v4', 'M3 10h18', 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z'],
  cerrar: ['M18 6 6 18', 'm6 6 12 12'],
  'chevron-izq': ['m15 18-6-6 6-6'],
  'chevron-der': ['m9 18 6-6-6-6'],
  imagen: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z', 'M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z', 'm21 15-5-5L5 21'],
  tendencia: ['m3 17 6-6 4 4 8-8', 'M15 7h6v6'],
  actividad: ['M22 12h-4l-3 9L9 3l-3 9H2'],
  capas: ['m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.84Z', 'm22 12.18-9.17 4.16a2 2 0 0 1-1.66 0L2 12.18', 'm22 17.18-9.17 4.16a2 2 0 0 1-1.66 0L2 17.18'],
  reloj: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z', 'M12 6v6l4 2'],
  usuario: ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2', 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z'],
  filtro: ['M22 3H2l8 9.46V19l4 2v-8.54Z'],
  refrescar: ['M21 12a9 9 0 1 1-2.64-6.36', 'M21 3v6h-6'],
  zoom: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'm21 21-4.3-4.3', 'M11 8v6', 'M8 11h6'],
  externo: ['M15 3h6v6', 'M10 14 21 3', 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'],
  ojo: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'],
  check: ['m20 6-11 11-5-5'],
  'check-circulo': ['M22 11.08V12a10 10 0 1 1-5.93-9.14', 'm9 11 3 3L22 4'],
  'x-circulo': ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z', 'm15 9-6 6', 'm9 9 6 6'],
  info: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z', 'M12 16v-4', 'M12 8h.01'],
  descargar: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'm7 10 5 5 5-5', 'M12 15V3'],
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  cpu: ['M6 6h12v12H6z', 'M9 2v4', 'M15 2v4', 'M9 18v4', 'M15 18v4', 'M2 9h4', 'M2 15h4', 'M18 9h4', 'M18 15h4'],
  grafico: ['M3 3v18h18', 'M7 16v-4', 'M12 16V8', 'M17 16v-7'],
  linea: ['M3 3v18h18', 'm7 14 4-5 3 3 5-7'],
  'flecha-abajo': ['M12 5v14', 'm19 12-7 7-7-7'],
  rayo: ['M13 2 3 14h8l-1 8 10-12h-8l1-8Z'],
  objetivo: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z', 'M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z', 'M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z'],
};

@Component({
  selector: 'app-icono',
  standalone: false,
  template: `
    <svg
      [attr.width]="tamano"
      [attr.height]="tamano"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      [attr.stroke-width]="trazo"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path *ngFor="let d of trazos" [attr.d]="d"></path>
    </svg>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        line-height: 0;
      }
    `,
  ],
})
export class IconoComponent {
  @Input() nombre: NombreIcono = 'info';
  @Input() tamano: number | string = 18;
  @Input() trazo: number | string = 1.8;

  get trazos(): string[] {
    return TRAZOS[this.nombre] ?? TRAZOS.info;
  }
}
