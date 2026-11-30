import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconoComponent } from './components/icono/icono.component';
import { SeveridadBadgeComponent } from './components/severidad-badge/severidad-badge.component';
import { EstadoBadgeComponent } from './components/estado-badge/estado-badge.component';
import { KpiCardComponent } from './components/kpi-card/kpi-card.component';
import { ToastContainerComponent } from './components/toast-container/toast-container.component';
import { EtiquetaTipoPipe } from './pipes/etiqueta-tipo.pipe';

const COMPONENTES = [
  IconoComponent,
  SeveridadBadgeComponent,
  EstadoBadgeComponent,
  KpiCardComponent,
  ToastContainerComponent,
  EtiquetaTipoPipe,
];

@NgModule({
  declarations: [...COMPONENTES],
  imports: [CommonModule],
  exports: [...COMPONENTES],
})
export class SharedModule {}
