import { Component, Input } from '@angular/core';
import { opcionEstado } from '../../../core/constants/catalogos';
import type { EstadoRevision } from '../../../core/models/deteccion.model';

@Component({
  selector: 'app-estado-badge',
  standalone: false,
  template: `
    <span class="badge" [style.color]="opcion?.color" [style.background]="opcion?.fondo">
      {{ opcion?.etiqueta ?? estado }}
    </span>
  `,
})
export class EstadoBadgeComponent {
  @Input() estado: EstadoRevision = 'PENDIENTE';

  get opcion() {
    return opcionEstado(this.estado);
  }
}
