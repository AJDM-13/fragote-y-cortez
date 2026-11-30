import { Component, Input } from '@angular/core';
import { opcionSeveridad } from '../../../core/constants/catalogos';
import type { Severidad } from '../../../core/models/deteccion.model';

@Component({
  selector: 'app-severidad-badge',
  standalone: false,
  template: `
    <span class="badge" [style.color]="opcion?.color" [style.background]="opcion?.fondo">
      {{ opcion?.etiqueta ?? severidad }}
    </span>
  `,
})
export class SeveridadBadgeComponent {
  @Input() severidad: Severidad = 'BAJA';

  get opcion() {
    return opcionSeveridad(this.severidad);
  }
}
